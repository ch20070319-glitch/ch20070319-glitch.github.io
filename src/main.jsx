import { useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { createRoot } from 'react-dom/client';
import { Header, Home } from './Shell.jsx';
import { Collection, Gallery, Games, Explore, Contact } from './Pages.jsx';
import { MusicPage, Player, usePlayback } from './Music.jsx';
import { pages, parseHash, subscribe } from './navigation.js';
import './styles.css';
import './pages.css';
import './music.css';

const currentHash = () => location.hash;
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

function App() {
  const { page, item } = parseHash(useSyncExternalStore(subscribe, currentHash));
  const [cover, setCover] = useState(0);
  const [shelf, setShelf] = useState('comic');
  const [openedGames, setOpenedGames] = useState([]);
  const [visitedMusic, setVisitedMusic] = useState(false);
  const player = usePlayback();
  const previous = useRef(null);

  useLayoutEffect(() => {
    document.title = 'Asker · ' + pages[page];
    if (page === 'music') setVisitedMusic(true);
    if (page !== previous.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      if (previous.current && !document.querySelector('dialog[open]')) {
        document.querySelector('main h1')?.focus({ preventScroll: true });
      }
      previous.current = page;
    }
    if (item && (page === 'games' || page === 'music')) {
      const frame = requestAnimationFrame(() => {
        const active = document.querySelector('main [data-current-entry]');
        active?.scrollIntoView({ block: 'start', behavior: 'instant' });
        active?.focus({ preventScroll: true });
      });
      return () => cancelAnimationFrame(frame);
    }
  }, [page, item]);

  return (
    <>
      <a className="skip" href="#content" onClick={event => {
        event.preventDefault();
        document.querySelector('main').focus();
      }}>跳到正文</a>
      <Header page={page} />
      <main id="content" tabIndex={-1}>
        {page === 'home' && <Home cover={cover} setCover={setCover} />}
        {page === 'collection' && <Collection kind={shelf} setKind={setShelf} item={item} />}
        {page === 'fragments' && <Gallery item={item} />}
        {page === 'games' && <Games item={item} opened={openedGames} setOpened={setOpenedGames} />}
        {page === 'future' && <Explore />}
        {page === 'contact' && <Contact item={item} />}
        {visitedMusic || page === 'music' ?
          <div hidden={page !== 'music'}><MusicPage player={player} item={page === 'music' ? item : ''} /></div> : null}
      </main>
      {page !== 'home' && <footer className="wrap site-footer">
        <a href="#home">© Asker</a>
        {page !== 'contact' && <span lang="en">Search, ask, and get the answer you want.</span>}
        <button onClick={() => { window.scrollTo(0, 0); document.querySelector('main h1')?.focus(); }}>回到顶部 ↑</button>
      </footer>}
      <Player player={player} page={page} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
