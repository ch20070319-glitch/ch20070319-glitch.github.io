// Keep the original seven hashes working. Only list → viewer creates a new history entry.
export const pages = {
  home: '首页', collection: '书架', fragments: '相册', games: '游戏',
  music: '音乐', future: '作品', contact: '关于',
};

export function parseHash(hash) {
  const [name, item = ''] = hash.replace(/^#/, '').split('/');
  if (!Object.hasOwn(pages, name)) return { page: 'home', item: '' };
  return { page: name, item: /^[a-z0-9-]+$/.test(item) ? item : '' };
}

export function navigate(path, options = {}) {
  const hash = '#' + path;
  const state = options.layer ? { layer: parseHash(hash).page } : null;
  const replace = options.replace || location.hash === hash;
  history[replace ? 'replaceState' : 'pushState'](state, '', hash);
  window.dispatchEvent(new Event('asker:route'));
}

export function closeLayer(page) {
  if (history.state?.layer === page) history.back();
  else navigate(page, { replace: true });
}

export function subscribe(callback) {
  const events = ['hashchange', 'popstate', 'asker:route'];
  events.forEach(type => window.addEventListener(type, callback));
  return () => events.forEach(type => window.removeEventListener(type, callback));
}
