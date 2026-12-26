import { useEffect } from 'react';
import { bookData } from '../books.js';
import { games, photos, characters } from './archive.js';
import { Icon } from './Icon.jsx';
import { media } from './media.js';
import { navigate, closeLayer } from './navigation.js';
import { Copy, Viewer, ImageViewer } from './Viewer.jsx';
import { PageTitle } from './PageTitle.jsx';
export { Explore } from './Projects.jsx';

const twoDigits = value => String(value).padStart(2, '0');
const bookKey = book => book.cover.split('/').pop().split('.')[0];

export function Collection({ kind = 'comic', setKind, item }) {
  const book = bookData.find(b => bookKey(b) === item);
  const category = book?.kind || kind;
  const books = bookData.filter(b => b.kind === category);
  useEffect(() => {
    if (book && kind !== category) setKind(category);
  }, [book, kind, category, setKind]);
  return (
    <section className="wrap page book-page">
      <PageTitle id="collection" title="我的书架" description="点开封面，读读我给每本书留的几句话。">
        <div className="switches" role="group" aria-label="收藏分类">
          {[['comic', '漫画'], ['lightnovel', '轻小说']].map(([key, name]) => (
            <button key={key} aria-pressed={category === key} onClick={() => setKind(key)}>
              {name} <small>{bookData.filter(b => b.kind === key).length}</small>
            </button>
          ))}
        </div>
      </PageTitle>
      <div className="books" key={category}>
        {books.map((b, i) => {
          const key = bookKey(b);
          const snippet = key === 'comic2' ? '印象最深的是男主，超人般的行动力和情商。'
            : key === 'lightnovel1' ? b.review.split('。').slice(0, 2).join('。') + '。' : '';
          return (
            <button className="book" key={key} aria-label={'阅读《' + b.title + '》的感想'}
              onClick={() => navigate('collection/' + key, { layer: true })}>
              <span className="cover">
                <img src={media(b.cover)} alt="" loading="lazy" />
                <span className="entry-badge">NO. {twoDigits(i + 1)}</span>
                <span className="image-action"><Icon name="external" /></span>
              </span>
              <span className="book-title">{b.title}</span>
              {snippet && <span className="snippet">{snippet}</span>}
            </button>
          );
        })}
      </div>
      {book && (
        <Viewer label={book.title + ' · 阅读感想'} type="book-viewer" close={() => closeLayer('collection')}>
          <img src={media(book.cover)} alt={book.title + '的封面'} />
          <div>
            <span className="label">{category === 'comic' ? '漫画' : '轻小说'} · 阅读手记</span>
            <h2>{book.title}</h2>
            <p>{book.review}</p>
            <Copy label="复制书评链接" route={'collection/' + item} />
          </div>
        </Viewer>
      )}
    </section>
  );
}

export function Gallery({ item }) {
  return (
    <section className="wrap page gallery-page">
      <PageTitle id="fragments" title="生活切片" description="日常随拍、喜欢的插画，和游戏里的小瞬间。">
        <span className="count">{twoDigits(photos.length)} 张图</span>
      </PageTitle>
      <div className="photos">
        {photos.map((photo, i) =>
          <button className="photo" key={photo.file} aria-label={'放大查看' + photo.alt}
            onClick={() => navigate('fragments/' + photo.id, { layer: true })}>
            <span className="photo-image">
              <img src={media('assets/' + photo.file)} alt="" loading="lazy" />
              <span className="image-action"><Icon name="expand" size={17} /></span>
            </span>
            <span className="photo-caption">{photo.caption}<small>FRAME / {twoDigits(i + 1)}</small></span>
          </button>
        )}
      </div>
      <ImageViewer images={photos} item={item} page="fragments" />
    </section>
  );
}

export function Games({ item, opened = [], setOpened }) {
  // Current item can be a shared link. Other expanded reviews survive tab changes.
  function toggle(game) {
    const current = game.id === item;
    if (current || opened.includes(game.id)) {
      setOpened(old => old.filter(id => id !== game.id));
      if (current) navigate('games', { replace: true });
    } else setOpened(old => [...old, game.id]);
  }
  return (
    <section className="wrap page games-page">
      <PageTitle id="games" title="游戏角落" description="我玩过，并且想安利给你的游戏。">
        <a className="btn secondary" href="https://steamcommunity.com/id/ch20070319/" target="_blank" rel="noopener noreferrer">
          <Icon name="steam" /> 我的 Steam <Icon name="external" size={16} />
        </a>
      </PageTitle>
      <div className="games-grid">
        {games.map((game, i) => {
          const active = item === game.id;
          const expanded = active || opened.includes(game.id);
          const more = game.review !== game.excerpt;
          return (
            <article key={game.id} className={'game ' + (game.portrait ? 'portrait' : 'landscape')}
              data-current-entry={active || undefined} tabIndex={-1}>
              <div className="game-index">
                <span className="eyebrow">Game / {twoDigits(i + 1)}</span>
                <span className="rating" aria-label={'个人评分 ' + game.rating + ' 分，满分 5 分'}>
                  <Icon name="star" size={16} /> {game.rating}<small>/ 5</small>
                </span>
              </div>
              <div className="game-main">
                <div className="game-cover">
                  <img src={media('assets/games/' + game.file)} alt={game.title + '封面'} loading="lazy" />
                </div>
                <div className="game-body">
                  <h2>{game.title}</h2>
                  <div className="game-tags">{game.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
                  <p id={'review-' + game.id}>{expanded ? game.review : game.excerpt}</p>
                </div>
              </div>
              <div className="game-bottom">
                {more && <button className="action-link expand-review" aria-expanded={expanded}
                  aria-controls={'review-' + game.id} onClick={() => toggle(game)}>
                  {expanded ? '收起短评' : '阅读完整短评'} <Icon name="down" size={16} />
                </button>}
                {game.id === 'palworld' && <a className="action-link related" href="#fragments/palworld">
                  去相册看「和暗巫猫」<Icon name="external" size={15} />
                </a>}
                <Copy label="复制短评链接" route={'games/' + game.id} />
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

const qq = '646467654';
const email = 'chenghao@mails.neu.edu.cn';


function Character({ art, index }) {
  return (
    <button className="oc" data-art={art.id} aria-label={'放大查看人设图 · ' + art.caption}
      onClick={() => navigate('contact/' + art.id, { layer: true })}>
      <img src={media('assets/oc/' + art.file)} alt={art.alt} loading={index === 0 ? 'eager' : 'lazy'} />
      <span className="photo-caption">{art.caption}<small>FIG. 0{index + 1}</small><Icon name="expand" size={16} /></span>
    </button>
  );
}

export function Contact({ item }) {
  return (
    <section className="wrap page about">
      <PageTitle id="contact" title="关于 Asker" />
      <div className="contact-body">
        <Character art={characters[0]} index={0} />
        <div className="bio">
          <span className="eyebrow" lang="en">A small world by Asker</span>
          <h2>你好，我是 Asker。</h2>
          <p>喜欢漫画、轻小说和游戏，也习惯把喜欢的歌按月收进歌单。偶尔写点代码，把日常里的小念头做成<a href="#future">小项目</a>。</p>
          <blockquote lang="en">Search, ask, and get the answer you want.</blockquote>
          <div className="contacts">
            <div>
              <a href={'mailto:' + email}><Icon name="mail" /><span><strong>Email</strong>{email}</span></a>
              <Copy label="复制邮箱" value={email} />
            </div>
            <div>
              <a href="https://github.com/ch20070319-glitch" target="_blank" rel="noopener noreferrer">
                <Icon name="github" /><span><strong>GitHub</strong>ch20070319-glitch</span><Icon name="external" />
              </a>
            </div>
            <div>
              <span><Icon name="qq" /><span><strong>QQ</strong>{qq}</span></span>
              <Copy label="复制 QQ" value={qq} />
            </div>
          </div>
        </div>
      </div>
      <h2 className="section-heading">角色设定 <small lang="en">Character archive</small></h2>
      <div className="character-art">
        {characters.slice(1).map((art, i) => <Character key={art.id} art={art} index={i + 1} />)}
      </div>
      <ImageViewer images={characters} item={item} page="contact" />
    </section>
  );
}
