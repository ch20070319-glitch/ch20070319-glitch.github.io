import '../music-config.js';
import { playlistGroups } from '../playlist-groups.js';
import { media } from './media.js';

export const background = {
  name: 'Overjoy ★ OVERDOSE!!',
  artist: 'BilliumMoto / 黑皇帝 / Sobrem / Vally.exe',
  cover: media('assets/album.webp'),
  url: media('assets/music.mp3'),
};
export const local = {
  id: 'local', local: true, name: '原背景音乐', tracks: [background],
  cover: background.cover, trackCount: 1,
};

// 每次同步会替换索引与快照，只从约定的站内目录读取脚本。
const entries = window.ASKER_MUSIC.playlists.filter(item =>
  /^\d{1,20}$/.test(item.id) &&
  /^music-data\/\d{1,20}\.js(?:\?v=[A-Za-z0-9_-]+)?$/.test(item.dataFile) &&
  item.dataFile.split('?')[0] === 'music-data/' + item.id + '.js'
);
export const defaultList = entries[0] || local;
export const library = playlistGroups.sorted([local, ...entries]);
export const yearOf = list => playlistGroups.group(list)?.key || 'other';
export const years = [...new Set(library.filter(list => yearOf(list) !== 'other').map(yearOf))];

function httpsOnly(value) {
  try {
    const url = new URL(value);
    return url.protocol === 'https:' ? url.href : '';
  } catch {
    return '';
  }
}

const snapshots = new Map();
export function loadTracks(list) {
  if (list.local) return Promise.resolve(list.tracks);
  if (snapshots.has(list.id)) return snapshots.get(list.id);

  const script = document.createElement('script');
  let timer;
  const result = new Promise((resolve, reject) => {
    function fail() { reject(new Error('暂时无法读取歌单')); }
    script.onload = () => {
      const tracks = window.ASKER_PLAYLIST_DATA?.[list.id];
      if (!Array.isArray(tracks)) return fail();
      resolve(tracks.filter(track => track && httpsOnly(track.url)).map(track => ({
        name: String(track.name || '未命名歌曲'),
        artist: String(track.artist || '未知歌手'),
        cover: httpsOnly(track.cover) || background.cover,
        url: httpsOnly(track.url),
      })));
    };
    if (window.ASKER_PLAYLIST_DATA?.[list.id]) {
      script.onload();
      return;
    }
    script.onerror = fail;
    timer = setTimeout(fail, 15000);
    script.src = list.dataFile;
    document.head.append(script);
  }).catch(error => {
    snapshots.delete(list.id);
    throw error;
  }).finally(() => {
    clearTimeout(timer);
    script.remove();
  });
  snapshots.set(list.id, result);
  return result;
}

export function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '--:--';
  return Math.floor(seconds / 60) + ':' + String(Math.floor(seconds % 60)).padStart(2, '0');
}
