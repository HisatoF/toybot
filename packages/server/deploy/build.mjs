// サーバーを置き場所に出す形にまとめる（ADR-277）。main と試合の計算のスレッドを 1 本ずつの .js にし、data の JSON も中に入れる
// 使い方: npm run server:build → packages/server/dist/main.js（node dist/main.js で動く。Node 22 以上、node:sqlite を使う）
import { build } from 'esbuild';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
await build({
  entryPoints: { main: `${root}src/main.ts`, owner: `${root}src/owner.ts`, 'sim-worker': `${root}src/sim-worker.ts` },
  outdir: `${root}dist`,
  bundle: true,
  platform: 'node',
  target: 'node22',
  format: 'esm',
  sourcemap: true,
  logLevel: 'info',
});
