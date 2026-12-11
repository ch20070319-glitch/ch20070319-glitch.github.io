import { cp } from 'node:fs/promises';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  plugins: [{
    name: 'copy-site-media-and-playlists',
    apply: 'build',
    async writeBundle({ dir }) {
      // Book covers, player artwork and playlist snapshots use stable URLs at runtime.
      for (const folder of ['assets', 'music-data']) {
        await cp(resolve(folder), resolve(dir, folder), { recursive: true });
      }
    },
  }],
});
