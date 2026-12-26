import { useEffect, useRef, useState } from 'react';
import { Icon, IconButton } from './Icon.jsx';
import { playlistGroups } from '../playlist-groups.js';
import { background, formatTime, library, loadTracks, local, yearOf, years } from './library.js';
import { PageTitle } from './PageTitle.jsx';
import { Copy } from './Viewer.jsx';
import { navigate } from './navigation.js';

function Artwork({ item, eager = false }) {
  const [missing, setMissing] = useState(false);
  if (missing || !item.cover || (item.id && playlistGroups.group(item)?.month)) {
    const chapter = item.id && playlistGroups.group(item);
    if (chapter?.month) {
      return (
        <span className="chapter-art" aria-hidden="true" data-tone={chapter.month % 6}>
          <span>{chapter.year}</span>
          <b>{String(chapter.month).padStart(2, '0')}</b>
        </span>
      );
    }
    return <span className="cover-fallback" aria-hidden="true"><Icon name="note" /></span>;
  }
  return (
    <img src={item.cover} loading={eager ? 'eager' : 'lazy'} alt="" referrerPolicy="no-referrer"
      onError={() => setMissing(true)} />
  );
}

// 全站共用一个播放队列。浏览歌单和筛选歌曲不改动它。
export function usePlayback() {
  const audio = useRef(null);
  const [queue, setQueue] = useState(local);
  const [track, setTrack] = useState(background);
  const [playing, setPlaying] = useState(false);
  const [repeatOne, setRepeatOne] = useState(false);
  const [notice, setNotice] = useState('');
  useEffect(() => {
    audio.current.volume = 0.2;
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 5200);
    return () => clearTimeout(timer);
  }, [notice]);

  function unavailable() {
    setPlaying(false);
    setNotice('这首歌暂时无法播放，试试切歌或去网易云收听。');
  }
  function play() {
    setNotice('');
    // 网络恢复后重新请求失败的音源，不用先切走再切回来。
    if (audio.current.error) audio.current.load();
    audio.current.play().catch(error => {
      if (error.name !== 'AbortError') unavailable();
    });
  }
  function toggle() {
    if (audio.current.paused || audio.current.error) play();
    else audio.current.pause();
  }
  function select(next, list = queue) {
    setQueue(list);
    setTrack(next);
    if (next.url !== track.url || audio.current.error) audio.current.src = next.url;
    else audio.current.currentTime = 0;
    play();
  }
  function step(direction) {
    const { tracks } = queue;
    select(tracks[(tracks.indexOf(track) + direction + tracks.length) % tracks.length]);
  }
  return {
    audio, queue, track, playing, setPlaying, notice, repeatOne, setRepeatOne,
    select, step, toggle, unavailable,
  };
}

function Progress({ audio }) {
  const [elapsed, setElapsed] = useState(0);
  const [duration, setDuration] = useState(NaN);
  useEffect(() => {
    const node = audio.current;
    const sync = () => {
      setDuration(node.duration);
      setElapsed(node.currentTime);
    };
    sync();
    const events = ['timeupdate', 'durationchange', 'emptied', 'loadedmetadata'];
    events.forEach(name => node.addEventListener(name, sync));
    return () => events.forEach(name => node.removeEventListener(name, sync));
  }, [audio]);
  const ready = Number.isFinite(duration) && duration > 0;
  const position = ready ? Math.min(100, 100 * elapsed / duration) : 0;
  return (
    <div className="progress" style={{ '--played': position + '%' }}>
      <span>{formatTime(elapsed)}</span>
      <input aria-label="播放进度" aria-valuetext={formatTime(elapsed)} type="range" min="0" max="100" step="0.01"
        style={{ '--value': position + '%' }} disabled={!ready} value={position}
        onChange={event => { audio.current.currentTime = Number(event.target.value) * duration / 100; }} />
      <span>{formatTime(duration)}</span>
    </div>
  );
}

function Volume({ audio }) {
  const [level, setLevel] = useState(0.2);
  const beforeMute = useRef(0.2);
  function adjust(value) {
    if (level) beforeMute.current = level;
    setLevel(value);
    audio.current.volume = value;
  }
  return (
    <div className="volume">
      <IconButton label={level ? '静音' : '取消静音'} icon={level ? 'volume' : 'muted'}
        onClick={() => adjust(level ? 0 : beforeMute.current)} />
      <input aria-label="音量" type="range" min="0" max="1" step="0.01" value={level}
        style={{ '--value': (level * 100) + '%' }} onChange={event => adjust(Number(event.target.value))} />
    </div>
  );
}

export function Player({ player, page }) {
  const { track, audio, playing, repeatOne, step, setPlaying } = player;
  const [expanded, setExpanded] = useState(false);
  const bar = useRef(null);
  const toggle = useRef(null);
  useEffect(() => setExpanded(false), [page]);
  useEffect(() => {
    if (!expanded) return;
    function outside(event) {
      if (!bar.current?.contains(event.target)) setExpanded(false);
    }
    function escape(event) {
      if (event.key === 'Escape') { setExpanded(false); toggle.current?.focus(); }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [expanded]);
  const queueHash = '#music/' + player.queue.id;
  function revealQueue() {
    setExpanded(false);
    if (location.hash === queueHash) document.querySelector('.music-details')?.scrollIntoView({ block: 'start' });
  }
  return (
    <aside className={'player' + (expanded ? ' expanded' : '')} aria-label="全站音乐播放器" ref={bar}>
      <audio ref={audio} src={background.url} preload="metadata"
        onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}
        onEnded={() => step(repeatOne ? 0 : 1)} onError={player.unavailable} />
      <div className="wrap player-inner">
        <a className="song" href={queueHash} aria-label={'查看歌单，当前歌曲 ' + track.name}
          title={track.name + ' — ' + track.artist} onClick={revealQueue}>
          <Artwork key={track.cover} item={track} eager />
          <span className="metadata"><strong>{track.name}</strong><small>{track.artist}</small></span>
        </a>
        <div className="transport">
          <IconButton icon="prev" label="上一首" size={17} onClick={() => step(-1)} />
          <IconButton className="play-toggle" size={18} icon={playing ? 'pause' : 'play'}
            label={playing ? '暂停' : '播放'} onClick={player.toggle} />
          <IconButton icon="next" label="下一首" size={17} onClick={() => step(1)} />
        </div>
        <button className="icon-button more-player" ref={toggle} aria-expanded={expanded}
          aria-label={expanded ? '收起播放器' : '展开播放器'} aria-controls="play-options"
          onClick={() => setExpanded(!expanded)}>
          <Icon name={expanded ? 'down' : 'list'} />
        </button>
        <Progress audio={audio} />
        <div className="options" id="play-options">
          <IconButton label={repeatOne ? '单曲循环，切换为列表循环' : '列表循环，切换为单曲循环'}
            icon={repeatOne ? 'repeatOne' : 'repeat'} aria-pressed={repeatOne} size={18}
            onClick={() => player.setRepeatOne(!repeatOne)} />
          <Volume audio={audio} />
          <a className="action-link" href={queueHash} aria-label="打开歌单" title="打开歌单" onClick={revealQueue}>
            歌单 <Icon name="external" size={16} />
          </a>
        </div>
      </div>
      <div className="notice" role="status">{player.notice}</div>
    </aside>
  );
}

function Pager({ title, page, total, perPage, change }) {
  const last = Math.ceil(total / perPage);
  if (last < 2) return null;
  const numbers = [...new Set([1, page - 1, page, page + 1, last])].filter(n => n >= 1 && n <= last);
  return (
    <nav className="pager" aria-label={title + '分页'}>
      <IconButton icon="left" label="上一页" disabled={page === 1} onClick={() => change(page - 1)} size={15} />
      {numbers.map((n, i) => (
        <span key={n}>
          {n > numbers[i - 1] + 1 && <small>…</small>}
          <button onClick={() => change(n)} aria-label={'第 ' + n + ' 页'} aria-current={page === n ? 'page' : undefined}>{n}</button>
        </span>
      ))}
      <IconButton icon="right" label="下一页" disabled={page === last} onClick={() => change(page + 1)} size={15} />
    </nav>
  );
}

const shelfSize = 8;
const trackSize = 30;

function Library({ viewed, choose, queueId }) {
  const [filter, setFilter] = useState('all');
  const [page, setPage] = useState(() => Math.floor(library.indexOf(viewed) / shelfSize) + 1);
  const top = useRef(null);
  const filtered = library.filter(list => filter === 'all' || yearOf(list) === filter);
  const groups = [['all', '全部'], ...years.map(year => [year, year]), ['other', '其他']];
  return (
    <>
      <div className="filters" ref={top} tabIndex={-1} role="group" aria-label="按年份筛选歌单">
        {groups.map(([key, name]) =>
          <button key={key} aria-pressed={filter === key} onClick={() => { setFilter(key); setPage(1); }}>{name}</button>
        )}
      </div>
      <div className="playlists">
        {filtered.slice((page - 1) * shelfSize, page * shelfSize).map(list => (
          <button className="playlist" key={list.id} onClick={() => choose(list)} title={list.name}
            aria-pressed={list === viewed}>
            <Artwork item={list} />
            {list.id === queueId && (
              <span className="queue-badge" aria-label="当前播放队列" role="img" title="当前播放队列">
                <Icon name="volume" size={15} />
              </span>
            )}
            <strong>{list.name}</strong>
            <small>{list.trackCount} 首</small>
          </button>
        ))}
      </div>
      <Pager title="歌单" page={page} total={filtered.length} perPage={shelfSize} change={n => {
        setPage(n);
        top.current?.focus({ preventScroll: true });
        top.current?.scrollIntoView({ block: 'start' });
      }} />
    </>
  );
}

function Tracks({ list, player }) {
  const [tracks, setTracks] = useState(list.tracks);
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState(false);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const pageBeforeSearch = useRef(1);
  const section = useRef(null);
  useEffect(() => {
    let live = true;
    loadTracks(list).then(items => { if (live) setTracks(items); })
      .catch(() => { if (live) setError(true); });
    return () => { live = false; };
  }, [list, attempt]);
  const term = query.trim().toLowerCase();
  const results = term ? tracks?.filter(track =>
    (track.name + ' ' + track.artist).toLowerCase().includes(term)
  ) : tracks;
  function play(track) {
    // Freeze the current results as the queue only when playback is requested.
    player.select(track, { ...list, tracks: results, query: term });
  }
  function search(value) {
    if (!term && value.trim()) pageBeforeSearch.current = page;
    setQuery(value);
    setPage(value.trim() ? 1 : pageBeforeSearch.current);
  }
  const start = (page - 1) * trackSize;
  return (
    <div className="track-panel" tabIndex={-1} ref={section}>
      <div className="track-heading">
        <h2><span className="edition">正在浏览</span>{list.name}<small>{results?.length ?? list.trackCount} 首</small></h2>
        <div className="track-links">
        <Copy label="复制歌单链接" route={'music/' + list.id} />
        {!list.local && <a href={'https://music.163.com/#/playlist?id=' + list.id} target="_blank" rel="noopener noreferrer">
          网易云音乐 <Icon name="external" size={15} />
        </a>}
        </div>
      </div>
      <div className="track-actions">
        <button className="btn primary" disabled={!results?.length} onClick={() => play(results[0])}>
          <Icon name="play" size={16} /> {term ? '播放匹配结果（' + (results?.length ?? 0) + '）' : '播放歌单'}
        </button>
        <label className="search"><Icon name="search" size={18} />
          <input type="search" placeholder="搜索歌名或歌手" aria-label="搜索歌名或歌手"
            value={query} onChange={event => search(event.target.value)} />
        </label>
      </div>
      {error ? (
        <p role="alert" className="empty">歌单读取失败。<button onClick={() => { setError(false); setAttempt(n => n + 1); }}>重新加载</button></p>
      ) : !results ? <p className="empty" role="status">正在读取歌单…</p> : (
        <>
          {!results.length && <p className="empty" role="status">{term ? '没有匹配的歌曲，换个关键词试试。' : '这张歌单里还没有歌曲。'}</p>}
          {results.slice(start, start + trackSize).map((track, i) => {
            const current = player.track === track;
            const playing = current && player.playing;
            return (
              <button key={start + i} className="track" aria-current={current ? 'true' : undefined}
                onClick={() => current ? player.toggle() : play(track)}
                aria-label={(playing ? '暂停 ' : '播放 ') + track.name + ' — ' + track.artist}>
                <span>{String(start + i + 1).padStart(2, '0')}</span>
                <Artwork key={track.cover} item={track} />
                <span className="metadata"><strong>{track.name}</strong><small>{track.artist}</small></span>
                <Icon name={playing ? 'pause' : 'play'} size={16} />
              </button>
            );
          })}
          <Pager title="歌曲" page={page} total={results.length} perPage={trackSize}
            change={n => { setPage(n); section.current.focus({ preventScroll: true }); section.current.scrollIntoView({ block: 'start' }); }} />
        </>
      )}
    </div>
  );
}

export function MusicPage({ player, item }) {
  const [last, setLast] = useState(player.queue.id);
  const details = useRef(null);
  const linked = library.find(list => list.id === item);
  const viewed = linked || library.find(list => list.id === last) || local;
  useEffect(() => {
    if (linked) setLast(linked.id);
  }, [linked]);
  function choose(list) {
    if (item === list.id) {
      details.current?.scrollIntoView({ block: 'start' });
      details.current?.focus({ preventScroll: true });
    } else {
      navigate('music/' + list.id, { replace: !!item });
    }
  }
  const queueLabel = player.queue.name + (player.queue.query ? ' · 匹配 ' + player.queue.tracks.length + ' 首' : '');
  return (
    <section className="wrap page music-page">
      <PageTitle id="music" title="音乐歌单" description="把喜欢的歌按月存下来，听见那时候的自己。">
        <span className="count">{library.length} 张歌单</span>
      </PageTitle>
      <Library viewed={viewed} choose={choose} queueId={player.queue.id} />
      <div className="music-details" tabIndex={-1} ref={details} data-current-entry={linked ? true : undefined}>
        <button className="queue-link" onClick={() => choose(library.find(list => list.id === player.queue.id))}
          disabled={viewed.id === player.queue.id}>
          <Icon name="list" size={16} />
          <span>播放队列 · {queueLabel}</span>
          {viewed.id !== player.queue.id && <Icon name="right" size={15} />}
        </button>
        <aside className="now">
          <Artwork item={player.track} key={player.track.cover} />
          <p>{player.playing ? '正在播放' : '当前歌曲'} · {queueLabel}</p>
          <h2>{player.track.name}</h2>
          <p>{player.track.artist}</p>
          <button className="btn secondary" onClick={player.toggle}>
            <Icon name={player.playing ? 'pause' : 'play'} size={16} />
            {player.playing ? '暂停播放' : '播放这首歌'}
          </button>
          {viewed.id !== player.queue.id &&
            <button className="action-link" onClick={() => choose(library.find(list => list.id === player.queue.id))}>
              回到播放歌单 <Icon name="external" size={16} />
            </button>}
        </aside>
        <Tracks list={viewed} key={viewed.id} player={player} />
      </div>
    </section>
  );
}
