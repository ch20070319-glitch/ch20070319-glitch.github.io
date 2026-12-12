import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Header, Home, pages } from './Shell.jsx';
import { Collection, Gallery, Games, Explore, Contact } from './Pages.jsx';
import { MusicPage, Player, usePlayback } from './Music.jsx';
import './styles.css';
import './pages.css';
import './music.css';

function route() {
  const id = location.hash.slice(1) || 'home';
  if (Object.hasOwn(pages, id)) return id;
  history.replaceState(null, '', '#home');
  return 'home';
}

function App() {
  const [page, setPage] = useState(route);
  const [cover, setCover] = useState(0);
  const [shelf, setShelf] = useState('comic');
  const [visitedMusic, setVisitedMusic] = useState(false);
  const player = usePlayback();
  const firstVisit = useRef(true);

  useEffect(() => {
    const navigate = () => setPage(route());
    window.addEventListener('hashchange', navigate);
    return () => window.removeEventListener('hashchange', navigate);
  }, []);

  useLayoutEffect(() => {
    document.title = 'Asker · ' + pages[page];
    if (page === 'music') setVisitedMusic(true);
    if (!firstVisit.current) {
      window.scrollTo({ top: 0, behavior: 'instant' });
      document.querySelector('main h1')?.focus({ preventScroll: true });
    }
    firstVisit.current = false;
  }, [page]);

  return (
    <>
      <a className="skip" href="#content" onClick={event => {
        event.preventDefault();
        document.querySelector('main').focus();
      }}>跳到正文</a>
      <Header page={page} />
      <main id="content" tabIndex={-1}>
        {page === 'home' && <Home cover={cover} setCover={setCover} />}
        {page === 'collection' && <Collection kind={shelf} setKind={setShelf} />}
        {page === 'fragments' && <Gallery />}
        {page === 'games' && <Games />}
        {page === 'future' && <Explore />}
        {page === 'contact' && <Contact />}
        {visitedMusic || page === 'music' ?
          <div hidden={page !== 'music'}><MusicPage player={player} /></div> : null}
      </main>
      <footer className="wrap site-footer">
        <a href="#home">© Asker</a>
        {page !== 'contact' && <span>Search, ask, and get the answer you want.</span>}
      </footer>
      <Player player={player} />
    </>
  );
}

createRoot(document.getElementById('root')).render(<App />);
