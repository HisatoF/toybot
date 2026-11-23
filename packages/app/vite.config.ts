import { defineConfig } from 'vite';

// base を相対にして、Electron がファイルから読み込めるようにする
export default defineConfig({
  base: './',
  build: { outDir: 'dist', target: 'es2022', chunkSizeWarningLimit: 1500 },
});
