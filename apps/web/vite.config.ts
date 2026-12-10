import { fileURLToPath, URL } from 'node:url';

import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

const fromRoot = (path: string): string => fileURLToPath(new URL(path, import.meta.url));

// Aliases mirror `paths` in tsconfig.json; keep the two in sync.
export default defineConfig({
  plugins: [react(), tailwindcss()],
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
