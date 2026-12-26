import { useEffect, useRef, useState } from 'react';
import { Icon, IconButton } from './Icon.jsx';
import { readWeather } from './weather.js';
import { media } from './media.js';

import { pages } from './navigation.js';
export { pages };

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
    bar.current.querySelector('nav a')?.focus({ preventScroll: true });
    const wide = window.matchMedia('(min-width: 861px)');
    const reset = () => setOpen(false);
    wide.addEventListener('change', reset);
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
      wide.removeEventListener('change', reset);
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
    if (id === page) {
      window.scrollTo(0, 0);
      if (open) menu.current?.focus();
    }
  }
  return (
    <header className="site-header" ref={bar}>
      <div className="wrap header-content">
        <a className="brand" href="#home" aria-label="Asker 首页" onClick={() => follow('home')}>
          <img src={media('assets/avatar.webp')} alt="" width="38" height="38" />
          <span>Asker</span>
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
  ['pic1.webp', '红线与白发少女', 'Illustration', '去相册看原图', '#fragments/red-thread'],
  ['oc/asker-cover.jpg', 'Asker 站在铁丝网前', 'Character', '认识 Asker', '#contact'],
  ['background.webp', '少女与猫', 'Illustration', '看看少女与猫', '#fragments/girl-cat'],
];

function Cover({ cover, setCover }) {
  const [file, alt, type, action, target] = illustrations[cover];
  const start = useRef(null);
  const move = n => setCover((cover + n + illustrations.length) % illustrations.length);
  function shift(event) {
    if (event.key !== 'ArrowRight' && event.key !== 'ArrowLeft') return;
    event.preventDefault();
    const direction = event.key === 'ArrowRight' ? 1 : -1;
    move(direction);
    const buttons = event.currentTarget.querySelectorAll('button');
    buttons[(cover + direction + buttons.length) % buttons.length].focus();
  }
  return (
    <div className={'hero-art slide-' + cover}
      onTouchStart={event => { start.current = event.touches.length === 1 ? event.touches[0] : null; }}
      onTouchEnd={event => {
        if (!start.current) return;
        const dx = event.changedTouches[0].clientX - start.current.clientX;
        const dy = event.changedTouches[0].clientY - start.current.clientY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) move(dx < 0 ? 1 : -1);
        start.current = null;
      }}>
      <div className="art-window">
        <a href={target} className="cover-link" aria-label={action + ' · ' + alt}>
          <img key={file} src={media('assets/' + file)} alt={alt} fetchPriority="high" />
        </a>
        <span className="art-number" lang="en">Visual collection / 00{cover + 1}</span>
        <div className="slide-controls" role="group" aria-label="切换首页插画" onKeyDown={shift}>
          {illustrations.map(([key, caption], i) =>
            <button key={key} aria-label={'第 ' + (i + 1) + ' 张插画'} title={caption}
              aria-pressed={i === cover} onClick={() => setCover(i)}>0{i + 1}</button>
          )}
        </div>
        <a className="cover-caption" href={target} aria-live="polite">
          <small lang="en">{type} &nbsp; / &nbsp; 0{cover + 1}</small>
          <strong>{action}<Icon name="external" size={24} /></strong>
        </a>
      </div>
    </div>
  );
}

export function Home({ cover, setCover }) {
  return (
    <div className="wrap landing">
      <section className="hero" aria-labelledby="welcome">
        <div className="intro">
          <div className="eyebrow" lang="en">A small world by Asker</div>
          <h1 id="welcome" tabIndex={-1}>ASKER<sup aria-hidden="true">© 03</sup></h1>
          <h2>收集喜欢，<br />也制造一点有趣。</h2>
          <p>我给漫画写短评，也把喜欢的歌按月存成歌单。<br />这里还有日常随拍和我做的小项目。</p>
          <div className="hero-actions">
            <a className="btn primary" href="#collection">逛逛我的书架 <Icon name="external" /></a>
            <a className="text-link" href="#future">看看我的作品 <Icon name="external" /></a>
          </div>
          <div className="motto" lang="en"><small>Personal motto &nbsp;/&nbsp; 01</small>
            <span>Search, ask, and get the answer you want.</span>
          </div>
        </div>
        <Cover cover={cover} setCover={setCover} />
      </section>
      <a className="pick" href="#games/slay-the-spire">
        <span className="label">本期选摘</span><b>《杀戮尖塔》</b>
        <span className="pick-line">前三把大概率被第三层教做人，别急着卸载。</span>
        <span className="pick-more">读完整短评</span><Icon name="external" />
      </a>
    </div>
  );
}
