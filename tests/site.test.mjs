import test, { after } from 'node:test';
import assert from 'node:assert/strict';
import { access, readFile } from 'node:fs/promises';
import { createElement as h } from 'react';
import { renderToStaticMarkup as render } from 'react-dom/server';
import { createServer } from 'vite';
import { bookData } from '../books.js';
import { photos, games } from '../src/archive.js';
import { playlistGroups } from '../playlist-groups.js';

const vite = await createServer({
  server: { middlewareMode: true, hmr: false, watch: null },
  optimizeDeps: { noDiscovery: true },
});
after(async () => { await vite.close(); });
globalThis.window = { ASKER_PLAYLIST_DATA: {} };
globalThis.document = {
  documentElement: { dataset: {} },
  createElement() { return { remove() {} }; },
};
const { Home, Header, pages } = await vite.ssrLoadModule('/src/Shell.jsx');
const { Collection, Gallery, Games, Explore, Contact } = await vite.ssrLoadModule('/src/Pages.jsx');
const { Player, MusicPage } = await vite.ssrLoadModule('/src/Music.jsx');
const { library, years, formatTime, local, loadTracks, defaultList } = await vite.ssrLoadModule('/src/library.js');
const player = { track: local.tracks[0], queue: local, audio: { current: null } };

test('七个页面都能渲染，导航和本地图片目标存在', async () => {
  const header = render(h(Header, { page: 'home' }));
  const sections = {
    home: h(Home, { cover: 0 }),
    collection: h(Collection, { kind: 'comic' }),
    fragments: h(Gallery),
    games: h(Games),
    music: h(MusicPage, { player }),
    future: h(Explore),
    contact: h(Contact),
  };
  assert.deepEqual(Object.keys(sections), Object.keys(pages));
  for (const [id, component] of Object.entries(sections)) {
    assert.ok(header.includes('href="#' + id + '"'));
    const html = render(component);
    assert.equal(html.match(/<h1\b/g)?.length, 1);
    for (const [, path] of html.matchAll(/(?:src|href)="(assets\/[^"]+)"/g)) await access(path);
  }
  for (const cover of [0, 1, 2]) {
    const html = render(h(Home, { cover }));
    await access(html.match(/<img[^>]+src="(assets\/[^"]+)"/)[1]);
    assert.match(html, /本期选摘/);
    assert.match(html, /href="#games\/slay-the-spire"/);
    assert.match(html, /href="#future"/);
    assert.match(html, /href="#collection"/);
    assert.equal(html.match(/aria-pressed="true"/g).length, 1);
  }
});

test('首页先展示红线插画，第二张角色封面和关于页图集可以读取', async () => {
  const home = render(h(Home, { cover: 1 }));
  const about = render(h(Contact));
  assert.match(render(h(Home, { cover: 0 })), /assets\/pic1.webp/);
  assert.match(render(h(Home, { cover: 2 })), /href="#fragments\/girl-cat"/);
  assert.match(about, /assets\/oc\/asker-character-sheet\.png/);
  assert.doesNotMatch(render(h(Explore)), /asker-portrait/);
  const sheet = await readFile('assets/oc/asker-character-sheet.png');
  assert.equal(sheet.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
  assert.ok(sheet.readUInt32BE(16) > sheet.readUInt32BE(20), '角色设定使用横版原图');
  const viewer = render(h(Contact, { item: 'reference' }));
  assert.match(viewer, /<dialog[^]*?src="assets\/oc\/asker-character-sheet\.png"/);
  for (const [html, name] of [[home, 'cover'], [about, 'landscape'], [about, 'portrait']]) {
    const path = 'assets/oc/asker-' + name + '.jpg';
    assert.ok(html.includes('src="' + path + '"'), '缺少图片 ' + path);
    const bytes = await readFile(path);
    assert.equal(bytes.subarray(0, 3).toString('hex'), 'ffd8ff', path + ' 不是 JPEG 格式');
  }
});

test('书评、照片和游戏清单完整', async () => {
  for (const kind of ['comic', 'lightnovel']) {
    const html = render(h(Collection, { kind }));
    const selected = bookData.filter(book => book.kind === kind);
    assert.equal(html.match(/class="book"/g).length, selected.length);
    for (const book of selected) {
      assert.ok(book.review && html.includes(book.title));
      await access(book.cover);
    }
  }
  assert.equal(render(h(Gallery)).match(/class="photo"/g).length, photos.length);
  assert.equal(render(h(Games)).match(/<article /g).length, games.length);
  assert.equal(render(h(Games)).match(/class="game portrait"/g).length, 4);
  assert.ok(games.every(game => game.excerpt));
  assert.ok(games.every(game => game.review && game.rating > 0 && game.rating <= 5));
});

test('播放器默认使用本地背景音乐，时间与年份分组正确', async () => {
  const html = render(h(Player, { player }));
  assert.equal(html.match(/<audio\b/g).length, 1);
  await access(local.tracks[0].url);
  assert.equal(formatTime(123), '2:03');
  assert.equal(formatTime(NaN), '--:--');
  assert.equal(playlistGroups.chapter('26 chapter12').month, 12);
  assert.equal(playlistGroups.chapter('26 chapter13'), null);
  assert.deepEqual(years, [...years].sort().reverse());
  assert.equal(library[0], local);
  assert.deepEqual(await loadTracks(local), local.tracks);
});

test('每张歌单都能以离线模式加载，数量与同步索引相同', async () => {
  const manifest = JSON.parse(await readFile('music-data/manifest.json', 'utf8'));
  assert.equal(library.length, manifest.playlists.length + 1);
  for (const list of library.filter(list => !list.local)) {
    const raw = await readFile(list.dataFile.split('?')[0], 'utf8');
    const tracks = JSON.parse(raw.trim().match(/ = (\[[\s\S]*\]);$/)[1]);
    window.ASKER_PLAYLIST_DATA[list.id] = tracks;
    const normalized = await loadTracks(list);
    assert.equal(normalized.length, list.trackCount, list.name);
    assert.ok(normalized.every(track => track.name && track.artist && track.url.startsWith('https://')));
    assert.equal(normalized, await loadTracks(list));
  }
  assert.equal(defaultList.name, manifest.playlists[0]?.name ?? local.name);
});


test('原导航不失效，书架、相册、游戏和歌单可定位到单条内容', async () => {
  const { parseHash } = await import('../src/navigation.js');
  for (const id of Object.keys(pages)) assert.deepEqual(parseHash('#' + id), { page: id, item: '' });
  assert.deepEqual(parseHash('#fragments/red-thread'), { page: 'fragments', item: 'red-thread' });
  assert.equal(parseHash('#toString').page, 'home');
  assert.equal(parseHash('#unknown').page, 'home');
  assert.equal(parseHash('#music/../../file').item, '');
  for (const book of bookData) {
    const item = book.cover.split('/').pop().split('.')[0];
    assert.ok(render(h(Collection, { item })).includes(book.review));
  }
  for (const photo of photos) {
    const html = render(h(Gallery, { item: photo.id }));
    assert.ok(html.includes('<dialog'));
    assert.ok(html.includes(photo.caption));
    await access('assets/' + photo.file);
  }
  for (const game of games) {
    assert.ok(render(h(Games, { item: game.id })).includes(game.review));
    await access('assets/games/' + game.file);
  }
  const list = library.find(x => !x.local);
  assert.ok(render(h(MusicPage, { player, item: list.id })).includes('playlist?id=' + list.id));
  assert.ok(render(h(MusicPage, { player })).includes('原背景音乐'));
});

test('本期选摘、游戏与相册使用对应的内容，作品页包含两个可试用的示例', () => {
  const gamesHtml = render(h(Games, { item: 'slay-the-spire' }));
  const photosHtml = render(h(Gallery, { item: 'palworld' }));
  assert.match(gamesHtml, /前三把大概率被第三层教做人/);
  assert.match(gamesHtml, /href="#fragments\/palworld"/);
  assert.match(photosHtml, /href="#games\/palworld"/);
  assert.match(photosHtml, /和暗巫猫/);
  const work = render(h(Explore));
  for (const text of ['noter','MOYUKER','试记一笔','试答一题']) assert.ok(work.includes(text));
});
