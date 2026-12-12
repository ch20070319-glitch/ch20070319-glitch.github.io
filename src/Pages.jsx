import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { bookData } from '../books.js';
import { games, photos } from './archive.js';
import { Icon, IconButton } from './Icon.jsx';
import { media } from './media.js';

const twoDigits = value => String(value).padStart(2, '0');
const sections = {
  collection: '01 / Collection', fragments: '02 / Gallery', games: '03 / Games',
  music: '04 / Music', future: '05 / Explore', contact: '06 / Contact',
};

export function PageTitle({ id, title, description, children }) {
  return (
    <div className={'page-title ' + id}>
      <div className="page-heading">
        <div>
          <div className="eyebrow" lang="en">{sections[id]}</div>
          <h1 tabIndex={-1}>{title}</h1>
          {description && <p>{description}</p>}
        </div>
      </div>
      {children}
    </div>
  );
}

function Viewer({ label, close, step, children, type }) {
  const dialog = useRef(null);
  const touch = useRef(null);
  useLayoutEffect(() => {
    const node = dialog.current;
    node.showModal();
    return () => node.close();
  }, []);
  function onKeyDown(event) {
    if (!step || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowLeft' ? -1 : 1);
  }
  function swipe(event) {
    if (!step || !touch.current) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - touch.current.clientX;
    const dy = clientY - touch.current.clientY;
    if (Math.abs(dx) > 55 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx < 0 ? 1 : -1);
  }
  return (
    <dialog ref={dialog} aria-label={label} className={'viewer ' + type}
      onKeyDown={onKeyDown} onCancel={close}
      onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={swipe} onClick={event => { if (event.target === dialog.current) close(); }}>
      <div className="viewer-inner">
        <IconButton className="close" icon="close" label="关闭" onClick={close} />
        {children}
      </div>
    </dialog>
  );
}

export function Collection({ kind, setKind }) {
  const [book, setBook] = useState(null);
  const books = bookData.filter(item => item.kind === kind);
  return (
    <section className="wrap page">
      <PageTitle id="collection" title="故事收藏室" description="点开封面，读读我给每本书留的几句话。">
        <div className="switches" role="group" aria-label="收藏分类">
          {[['comic', '漫画'], ['lightnovel', '轻小说']].map(([key, name]) => (
            <button key={key} aria-pressed={kind === key} onClick={() => setKind(key)}>
              {name} <small>{bookData.filter(b => b.kind === key).length}</small>
            </button>
          ))}
        </div>
      </PageTitle>
      <div className="books" key={kind}>
        {books.map(item =>
          <button className="book" key={item.cover} onClick={() => setBook(item)} aria-label={'阅读《' + item.title + '》的感想'}>
            <span className="cover"><img src={media(item.cover)} alt="" loading="lazy" /></span>
            <span className="book-title">{item.title}</span>
          </button>
        )}
      </div>
      {book && (
        <Viewer label={book.title + ' · 阅读感想'} type="book-viewer" close={() => setBook(null)}>
          <img src={media(book.cover)} alt={book.title + '的封面'} />
          <div>
            <span className="tag">{kind === 'comic' ? '漫画' : '轻小说'} · 阅读手记</span>
            <h2>{book.title}</h2>
            <p>{book.review}</p>
          </div>
        </Viewer>
      )}
    </section>
  );
}

export function Gallery() {
  const [index, setIndex] = useState(null);
  const current = photos[index];
  const step = direction => setIndex(n => (n + direction + photos.length) % photos.length);
  return (
    <section className="wrap page">
      <PageTitle id="fragments" title="生活切片" description="生活碎片，喜欢的插画，还有不想忘记的瞬间。">
        <span className="count">{photos.length} 张照片</span>
      </PageTitle>
      <div className="photos">
        {photos.map((photo, i) =>
          <button className="photo" key={photo.file} onClick={() => setIndex(i)} aria-label={'放大查看' + photo.alt}>
            <span className="photo-image">
              <img src={media('assets/' + photo.file)} alt="" loading="lazy" />
              <Icon name="expand" size={19} />
            </span>
            <span className="photo-caption">{photo.caption}<small>{twoDigits(i + 1)}</small></span>
          </button>
        )}
      </div>
      {current && (
        <Viewer label="照片预览" type="photo-viewer" step={step} close={() => setIndex(null)}>
          <img key={current.file} src={media('assets/' + current.file)} alt={current.alt} />
          <div className="viewer-controls">
            <IconButton icon="left" label="上一张照片" onClick={() => step(-1)} />
            <span aria-live="polite">{current.caption}<small>{index + 1} / {photos.length}</small></span>
            <IconButton icon="right" label="下一张照片" onClick={() => step(1)} />
          </div>
        </Viewer>
      )}
    </section>
  );
}

export function Games() {
  return (
    <section className="wrap page">
      <PageTitle id="games" title="游戏角落" description="我玩过，并且想安利给你的游戏。">
        <a className="btn secondary" href="https://steamcommunity.com/id/ch20070319/" target="_blank" rel="noopener noreferrer">
          <Icon name="steam" /> 我的 Steam <Icon name="external" size={16} />
        </a>
      </PageTitle>
      <div className="games-grid">
        {games.map(game => (
          <article key={game.file} className="game">
            <img src={media('assets/games/' + game.file)} alt={game.title + '封面'} loading="lazy" />
            <div className="game-body">
              <div className="game-title">
                <h2>{game.title}</h2>
                <span aria-label={'个人评分 ' + game.rating + ' 分，满分 5 分'}>
                  <Icon name="star" size={16} /> {game.rating}<small>/ 5</small>
                </span>
              </div>
              <div className="game-tags">{game.tags.map(tag => <span className="tag" key={tag}>{tag}</span>)}</div>
              <details>
                <summary>阅读我的感想 <Icon name="down" size={16} /></summary>
                <p>{game.review}</p>
              </details>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const characterArt = [
  { file: 'asker-landscape.jpg', caption: '交互', alt: 'Asker 抬手操作悬浮在身旁的屏幕', width: 1280, height: 720 },
  { file: 'asker-portrait.jpg', caption: '肖像', alt: 'Asker 正面肖像，黑发、方框眼镜和有线耳机', width: 1280, height: 1709 },
];

export function Explore() {
  const [index, setIndex] = useState(null);
  const current = characterArt[index];
  const step = direction => setIndex(n => (n + direction + characterArt.length) % characterArt.length);
  return (
    <section className="wrap page explore-page">
      <PageTitle id="future" title="探索计划" />
      <h2 className="section-heading">Asker 的角色设定</h2>
      <div className="character-art">
        {characterArt.map(({ file, caption, alt, width, height }, i) => (
          <button key={file} className="oc" aria-label={'放大查看人设图 · ' + caption} onClick={() => setIndex(i)}>
            <img src={media('assets/oc/' + file)} alt={alt} width={width} height={height} />
            <span><b>0{i + 1}</b> {caption} <Icon name="expand" size={17} /></span>
          </button>
        ))}
      </div>
      {current && (
        <Viewer label="Asker 人设图" type="photo-viewer oc-viewer" step={step} close={() => setIndex(null)}>
          <img key={current.file} src={media('assets/oc/' + current.file)} alt={current.alt} />
          <div className="viewer-controls">
            <IconButton icon="left" label="上一张人设图" onClick={() => step(-1)} />
            <span aria-live="polite">{current.caption} · {index + 1} / {characterArt.length}</span>
            <a href={media('assets/oc/' + current.file)} target="_blank" rel="noopener">原图 <Icon name="external" size={15} /></a>
            <IconButton icon="right" label="下一张人设图" onClick={() => step(1)} />
          </div>
        </Viewer>
      )}
      <h2 className="section-heading">我的小项目</h2>
      <div className="projects">
          {[
            ['noter', '日常账本', 'noter-logo'],
            ['MOYUKER', 'TRAE 1024 活动制作的摸鱼小测试', 'moyuker-original'],
          ].map(([name, body, art]) => (
            <article className="project" key={name}>
              <img src={media('assets/projects/' + art + '.webp')} alt={name + ' 项目形象'} />
              <div>
                <h3>{name} <span className="tag">完善中</span></h3>
                <p>{body}</p>
              </div>
            </article>
          ))}
      </div>
    </section>
  );
}

const qq = '646467654';
const email = 'chenghao@mails.neu.edu.cn';

export function Contact() {
  const [state, setState] = useState('');
  const fallback = useRef(null);
  useEffect(() => {
    if (state === 'manual') fallback.current?.select();
    if (state !== 'copied') return;
    const timeout = setTimeout(() => setState(''), 2500);
    return () => clearTimeout(timeout);
  }, [state]);
  async function copy() {
    try {
      await navigator.clipboard.writeText(qq);
      setState('copied');
    } catch {
      setState('manual');
    }
  }
  return (
    <section className="wrap page">
      <PageTitle id="contact" title="联系我" description="从一个共同的喜好，开始一段对话。" />
      <div className="contact-body">
        <div className="postcard">
          <img src={media('assets/oc/asker-landscape.jpg')} alt="Asker 与悬浮屏幕" />
          <p>Search, ask, and get the answer you want.</p>
        </div>
        <div className="contacts">
          <a href={'mailto:' + email}>
            <Icon name="mail" /><span><strong>Email</strong>{email}</span><Icon name="external" />
          </a>
          <a href="https://github.com/ch20070319-glitch" target="_blank" rel="noopener noreferrer">
            <Icon name="github" /><span><strong>GitHub</strong>ch20070319-glitch</span><Icon name="external" />
          </a>
          <button onClick={copy} aria-label={'复制 QQ 号 ' + qq}>
            <Icon name="qq" /><span><strong>QQ</strong>{qq}</span><Icon name={state === 'copied' ? 'check' : 'copy'} />
          </button>
          <div role="status">
            {state === 'copied' && '已复制 QQ 号'}
            {state === 'manual' && <label>请手动复制 QQ 号 <input readOnly ref={fallback} value={qq} /></label>}
          </div>
        </div>
      </div>
    </section>
  );
}
