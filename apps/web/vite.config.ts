import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

const fromRoot = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

// Aliases mirror `paths` in tsconfig.json; keep the two in sync.
export default defineConfig({
  plugins: [
    react(),
    tailwindcss(),
    // The service worker (src/sw) precaches the app shell for offline use and shows push
    // notifications. Registration is ours (shared/lib/pwa), so updates never reload mid-workout.
    VitePWA({
      strategies: 'injectManifest',
      srcDir: 'src/sw',
      filename: 'serviceWorker.ts',
      injectRegister: null,
      registerType: 'prompt',
      injectManifest: {
        // The three.js scene (the 3D demos) is large and optional offline, so it isn't precached.
        globPatterns: ['**/*.{js,css,html,svg,png,woff2}'],
        globIgnores: ['**/PlayerScene-*.js'],
        maximumFileSizeToCacheInBytes: 3 * 1024 * 1024,
      },
      manifest: {
        id: '/',
        name: 'Hayde',
        short_name: 'Hayde',
        description: 'Injury-aware training plans that adapt as you train.',
        start_url: '/',
        scope: '/',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#0b0d12',
        theme_color: '#0b0d12',
        icons: [
          { src: '/icons/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icons/pwa-512.png', sizes: '512x512', type: 'image/png' },
          {
            src: '/icons/maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
        ],
      },
    }),
  ],
  resolve: {
    alias: {
      '@app': fromRoot('./src/app'),
      '@features': fromRoot('./src/features'),
      '@modules': fromRoot('./src/modules'),
      '@design': fromRoot('./src/design'),
      '@shared': fromRoot('./src/shared'),
      '@hayde/domain': fromRoot('../../packages/domain/src/index.ts'),
    },
  },
  server: { port: 5173, strictPort: true },
  build: {
    target: 'es2022',
    sourcemap: true,
  },
});
