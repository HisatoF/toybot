import { defineConfig } from 'vite';

// base を相対にして、Electron がファイルから読み込めるようにする
export default defineConfig({
  base: './',
  build: {
    outDir: 'dist',
    target: 'es2022',
    chunkSizeWarningLimit: 1500,
    // 字形のファイルは CSS に埋め込まない（埋め込まれるのは古いブラウザ向けの .woff だけで、今のブラウザは使わない。CSS が約 80KB 軽くなる）
    assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined),
    rollupOptions: {
      output: {
        // 3D の土台（three）は別のファイルにする。ゲームの中身だけ直したときは、こちらを配り直さなくてよい
        manualChunks: (id) => (id.includes('/node_modules/three/') ? 'three' : undefined),
      },
    },
  },
});
