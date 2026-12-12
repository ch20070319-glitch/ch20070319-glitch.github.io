import { useEffect, useRef, useState } from 'react';
import { Icon, IconButton } from './Icon.jsx';
import { readWeather } from './weather.js';
import { media } from './media.js';

export const pages = {
  home: '首页', collection: '收藏', fragments: '相册', games: '游戏',
  music: '音乐', future: '探索', contact: '联系',
};

const timeFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Shanghai', hour: '2-digit', minute: '2-digit', second: '2-digit',
});
const dateFormat = new Intl.DateTimeFormat('zh-CN', {
  timeZone: 'Asia/Shanghai', month: 'long', day: 'numeric', weekday: 'short',
});

function Clock() {
  const [now, setNow] = useState(() => new Date());
  const [weather, setWeather] = useState(null);
  useEffect(() => {
    let controller;
    async function refresh() {
      controller?.abort();
      controller = new AbortController();
      const request = controller;
      const timeout = setTimeout(() => request.abort(), 10000);
      try {
        setWeather(await readWeather(request.signal));
      } catch {
        if (request === controller) setWeather(null);
      } finally {
        clearTimeout(timeout);
      }
    }
    refresh();
    const tick = setInterval(() => setNow(new Date()), 1000);
    const timer = setInterval(refresh, 30 * 60 * 1000);
    window.addEventListener('online', refresh);
    return () => {
      clearInterval(tick);
      clearInterval(timer);
      window.removeEventListener('online', refresh);
      controller.abort();
    };
  }, []);
  return (
    <div className="clock">
      <span className="location" title={weather ? weather.description + ' · Open-Meteo' : '沈阳 · 北京时间'}>
        <Icon name={weather?.icon || 'pin'} size={17} />沈阳{weather && ' ' + weather.temperature + '°C'}
      </span>
      <time dateTime={now.toISOString()} title={dateFormat.format(now) + ' · UTC+8'}>
        {timeFormat.format(now)}
      </time>
    </div>
  );
}

export function Header({ page }) {
  const [night, setNight] = useState(() => document.documentElement.dataset.theme === 'dark');
  const [open, setOpen] = useState(false);
  const menu = useRef(null);
  const bar = useRef(null);
  useEffect(() => setOpen(false), [page]);
  useEffect(() => {
    if (!open) return;
    function outside(event) {
      if (!bar.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') { setOpen(false); menu.current?.focus(); }
    }
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  function toggleTheme() {
    const theme = night ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    setNight(!night);
    try { localStorage.setItem('asker-theme', theme); } catch { /* 私密浏览仍可切换 */ }
  }

  function follow(id) {
    setOpen(false);
    if (id === page) window.scrollTo(0, 0);
  }
  return (
    <header className="site-header" ref={bar}>
      <div className="wrap header-content">
        <a className="brand" href="#home" aria-label="Asker 首页" onClick={() => follow('home')}>
          <svg viewBox="0 0 50 44" aria-hidden="true" className="monogram">
            <path fill="currentColor" d="M0 42 21 2h10L10 42zm28-21 5-10 16 31H16l5-9h13z"/>
            <path fill="var(--yellow)" d="m19 27 5-9 5 9z"/>
          </svg>
          <span>ASKER</span>
        </a>
        <nav className={'nav-links' + (open ? ' expanded' : '')} aria-label="主导航" id="navigation">
          {Object.entries(pages).map(([id, name]) => (
            <a key={id} href={'#' + id} onClick={() => follow(id)} aria-current={id === page ? 'page' : undefined}>
              {name}
            </a>
          ))}
        </nav>
        <div className="tools">
          <Clock />
          <IconButton className="theme" icon={night ? 'sun' : 'moon'} size={19}
            label={night ? '切换到浅色模式' : '切换到深色模式'} onClick={toggleTheme} />
          <button className="icon-button menu-trigger" ref={menu} aria-expanded={open} aria-controls="navigation"
            aria-label={open ? '收起导航' : '打开导航'} onClick={() => setOpen(!open)}>
            <Icon name={open ? 'close' : 'menu'} size={23} />
          </button>
        </div>
      </div>
    </header>
  );
}

const illustrations = [
  ['oc/asker-cover.jpg', 'Asker 戴着眼镜和耳机，站在铁丝网前'],
  ['pic1.webp', '收藏插画 · 红线与白发少女'],
  ['background.webp', '收藏插画 · 少女与猫'],
];

const portals = [
  ['collection', '故事收藏室', 'Collection'],
  ['fragments', '生活切片', 'Gallery'],
  ['games', '游戏角落', 'Games'],
  ['music', '音乐歌单', 'Music'],
];

// A geometric wordmark with a matching cut in the K and R.
function Wordmark() {
  return (
    <svg viewBox="0 0 464 96" fill="currentColor" fillRule="evenodd" aria-hidden="true">
      <path d="M0 95 33 1h32l33 94H71l-5-17H31l-5 17zm37-37h23L48.5 21z"/>
      <path d="M179 30h-25v-5l-4-4h-21l-4 4v9l5 3 36 6 14 12v26l-14 14h-53L99 81V66h25v5l4 4h23l4-4v-9l-5-3-37-6-13-12V15l14-14h51l14 14z"/>
      <path d="M189 1h25v39l29-39h29l-34 43 36 51h-31l-29-44v44h-25z"/>
      <path d="M278 1h71v21h-46v15h40v20h-40v17h46v21h-71z"/>
      <path d="M358 1h64l15 15v31l-14 13 19 35h-28l-17-32h-14v32h-25zm25 21v21h24l5-5V27l-5-5z"/>
      <path d="M446 77h18v18h-18z" fill="var(--yellow)"/>
    </svg>
  );
}

function SectionMark({ id }) {
  const designs = {
    collection: <>
      <path d="M8 13h15l7 4v35l-8-4H8zm48 0H41l-7 4v35l8-4h14z" />
      <path d="M3 18v35h18l9 4h4l9-4h18V18M32 18v36" fill="none" stroke="currentColor" strokeWidth="3" />
      <path fill="var(--yellow)" d="M42 13h8v17l-4-3-4 3z"/>
    </>,
    fragments: <>
      <path d="M4 19h12l5-8h22l5 8h12v33H4z"/>
      <path d="M7 13h8v4H7z" />
      <circle cx="32" cy="34" r="13" fill="none" stroke="var(--surface)" strokeWidth="3.5"/>
      <path d="M24 34a8 8 0 0 1 8-8" fill="none" stroke="var(--yellow)" strokeWidth="3"/>
      <path d="M48 23h8v4h-8z" fill="var(--yellow)"/>
    </>,
    games: <>
      <path d="M17 15h30q8 0 10 10l5 20q1 8-8 8-5 0-14-11H24Q15 53 10 53q-9 0-8-8l5-20q2-10 10-10z"/>
      <path fill="var(--surface)" d="M17 22h5v6h6v5h-6v6h-5v-6h-6v-5h6z"/>
      <circle cx="41" cy="34" r="3.6" fill="var(--surface)" />
      <circle cx="49" cy="26" r="3.6" fill="var(--yellow)" />
    </>,
    music: <>
      <path d="M8 37V30a24 24 0 1 1 48 0v7" fill="none" stroke="currentColor" strokeWidth="6"/>
      <path d="M8 30h12v25H10l-6-6V34zm48 0H44v25h10l6-6V34zM23 31h4v22h-4zm14 0h4v22h-4z"/>
      <path d="M18 13q14-10 28 0" fill="none" stroke="var(--yellow)" strokeWidth="4"/>
    </>,
  };
  return <svg className="section-mark" viewBox="0 0 64 64" aria-hidden="true" fill="currentColor">{designs[id]}</svg>;
}

export function Home({ cover, setCover }) {
  const [file, alt] = illustrations[cover];
  const move = step => setCover((cover + step + illustrations.length) % illustrations.length);
  return (
    <div className="landing">
      <section className={'hero slide-' + cover} aria-labelledby="welcome">
        <div className="blueprint" aria-hidden="true"><i /><i /></div>
        <div className="hero-art">
          <img key={file} src={media('assets/' + file)} alt={alt} fetchPriority="high" />
          <div className="art-edge" aria-hidden="true"><i /></div>
          <span className="art-index" aria-hidden="true">ILLUST. &nbsp; / &nbsp; 0{cover + 1}</span>
        </div>
        <div className="wrap hero-body">
          <div className="intro">
            <div className="eyebrow" lang="en">Personal Archive</div>
            <h1 id="welcome" tabIndex={-1}><span className="sr-only">Asker</span><Wordmark /></h1>
            <h2>收集喜欢，也制造一点有趣。</h2>
            <p>我给漫画写短评，也把喜欢的歌按月存成歌单。<br />这里还有日常随拍和我做的小项目。</p>
            <div className="hero-actions">
              <a className="btn primary" href="#collection">逛逛我的收藏 <Icon name="arrow" size={19} /></a>
              <a className="btn github" href="https://github.com/ch20070319-glitch" rel="noopener noreferrer" target="_blank">
                <Icon name="github" size={19} /> GitHub <Icon name="external" size={15} />
              </a>
            </div>
          </div>
          <div className="slide-controls" role="group" aria-label="切换首页插画">
            <IconButton label="上一张插画" icon="left" size={17} onClick={() => move(-1)} />
            {illustrations.map(([key, caption], i) =>
              <button key={key} aria-label={'第 ' + (i + 1) + ' 张插画'} title={caption}
                aria-pressed={i === cover} className="dot" onClick={() => setCover(i)}>0{i + 1}</button>
            )}
            <IconButton label="下一张插画" icon="right" size={17} onClick={() => move(1)} />
          </div>
        </div>
      </section>
      <nav className="wrap portals" aria-label="兴趣导航">
        {portals.map(([id, title, sub], i) => (
          <a className={'portal ' + id} href={'#' + id} key={id}>
            <div>
              <p lang="en"><b>0{i + 1}</b> / {sub}</p>
              <h2>{title}</h2>
            </div>
            <Icon name="arrow" size={22} />
            <SectionMark id={id} />
          </a>
        ))}
      </nav>
    </div>
  );
}
