import { mkdir, readFile, readdir, writeFile } from 'node:fs/promises';
import { extname, join } from 'node:path';

// 从生产构建生成独立文件。GitHub Pages 仍只需要正常的 dist。
const fromDist = (path, encoding) => readFile(join('dist', path), encoding);
const encode = async path => (await fromDist(path)).toString('base64');
const inline = code => '<script>' + code.replace(/<\/script/gi, '<\\/script') + '</script>';
const scriptData = value => JSON.stringify(value).replaceAll('<', '\\u003c');
let html = await fromDist('index.html', 'utf8');
const entry = html.match(/<script type="module"[^>]* src="([^"]+)"><\/script>/);
const stylesheet = html.match(/<link rel="stylesheet"[^>]* href="([^"]+)">/);
const favicon = html.match(/<link rel="icon" href="([^"]+)"/);
if (!entry || !stylesheet || !favicon) throw Error('无法找到 Vite 构建入口');
const app = await fromDist(entry[1], 'utf8');
if (/\bimport\.meta|\bimport\s*\(|\bexport\s*\{/.test(app)) throw Error('单文件版要求构建产出为一个独立脚本');
const css = await fromDist(stylesheet[1], 'utf8');
html = html.replace(entry[0], '')
  .replace(stylesheet[0], () => '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>')
  .replace(favicon[1], 'data:image/png;base64,' + await encode(favicon[1]));

const mediaTypes = {
  '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.webp': 'image/webp',
  '.png': 'image/png', '.mp3': 'audio/mpeg',
};
const assets = {};
for (const file of await readdir('assets', { recursive: true })) {
  const type = mediaTypes[extname(file).toLowerCase()];
  if (!type) continue;
  const path = 'assets/' + file.replaceAll('\\', '/');
  assets[path] = { type, data: await encode(path) };
}

// 只收录索引中的快照，保持与线上版本相同的可见范围。
const { playlists } = JSON.parse(await fromDist('music-data/manifest.json', 'utf8'));
const tracks = {};
for (const { id, trackCount } of playlists) {
  if (!/^\d{1,20}$/.test(id)) throw Error('歌单 ID 无效');
  const data = await fromDist('music-data/' + id + '.js', 'utf8');
  const payload = data.trim().match(/ = (\[[\s\S]*\]);$/);
  tracks[id] = JSON.parse(payload[1]);
  if (tracks[id].length !== trackCount) throw Error('歌单条目数量不匹配 ' + id);
}

const payload = [
  'window.ASKER_PLAYLIST_DATA = ' + scriptData(tracks) + ';',
  'window.ASKER_MEDIA = {};',
  'for (const [path, {type, data}] of Object.entries(' + scriptData(assets) + ')) {',
  '  const bytes = Uint8Array.fromBase64 ? Uint8Array.fromBase64(data) : Uint8Array.from(atob(data), c => c.charCodeAt(0));',
  '  window.ASKER_MEDIA[path] = URL.createObjectURL(new Blob([bytes], {type}));',
  '}',
].join('\n');
html = html.replace('</body>', () => inline(payload) + '\n' + inline(app) + '\n</body>');
await mkdir('offline', { recursive: true });
await writeFile('offline/Asker.html', html);
console.log('offline/Asker.html · ' + Object.keys(assets).length + ' 个媒体文件，' + playlists.length + ' 张网易云歌单');
