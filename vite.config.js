import { defineConfig } from 'vite';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import MagicString, { Bundle } from 'magic-string';
import { VitePWA } from 'vite-plugin-pwa';

// The game code lives in src/game/*, one file per area (maps, vehicles, bunker, night...).
// The files share one scope, so this plugin joins them, in the order listed in
// src/game/order.json, into a single module: `virtual:game`. Source maps point back
// to the original files, so errors show the real file and line.
const APP_VERSION = JSON.parse(readFileSync(resolve('package.json'), 'utf8')).version;
const GAME_DIR = resolve('src/game');
const ID = 'virtual:game', RID = '\0' + ID;

function gameParts() {
  return {
    name: 'game-parts',
    resolveId(id) { if (id === ID) return RID; },
    load(id) {
      if (id !== RID) return;
      const order = JSON.parse(readFileSync(resolve(GAME_DIR, 'order.json'), 'utf8'));
      this.addWatchFile(resolve(GAME_DIR, 'order.json'));
      const bundle = new Bundle();
      bundle.prepend(readFileSync(resolve(GAME_DIR, '_prelude.js'), 'utf8') + '\n');
      for (const f of order) {
        const file = resolve(GAME_DIR, f);
        this.addWatchFile(file);
        bundle.addSource({ filename: file, content: new MagicString(readFileSync(file, 'utf8')) });
      }
      return { code: bundle.toString(), map: bundle.generateMap({ hires: true, includeContent: true }) };
    },
  };
}

export default defineConfig({
  base: './',
  // the game's version (package.json): sent to the online server, which plays only with the latest one,
  // and written into index.html so the server's deploy can wait until the website serves it
  define: { __APP_VERSION__: JSON.stringify(APP_VERSION) },
  plugins: [
    gameParts(),
    { name: 'app-version', transformIndexHtml: (html) => html.replace('</head>', `<meta name="app-version" content="${APP_VERSION}">\n</head>`) },
    // installable web app that also plays offline (registered from src/platform, on the website only)
    VitePWA({
      // 'prompt': a new version waits until the player chooses to load it from the menu (never mid-game)
      registerType: 'prompt',
      injectRegister: false,
      includeAssets: ['icon.svg', 'apple-touch-icon.png'],
      manifest: {
        name: 'תפוס את הדגל', short_name: 'תפוס את הדגל', lang: 'he', dir: 'rtl',
        description: 'משחק פעולה: קחו את דגל האויב עם טנק, נגמ"ש, ג׳יפ ומסוק',
        display: 'fullscreen', orientation: 'any', start_url: './', scope: './',
        background_color: '#2463c9', theme_color: '#2463c9',
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2}'], maximumFileSizeToCacheInBytes: 3_000_000 },
    }),
  ],
  build: { target: 'es2020', sourcemap: true, chunkSizeWarningLimit: 1200 },
});
