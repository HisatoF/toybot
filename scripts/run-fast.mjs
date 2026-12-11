// 試合数の多い道具を、esbuild で 1 本に束ねて node で直接走らせる（tsx を通すより約 25% 速い）。
// 使い方: node scripts/run-fast.mjs <packages/tools/src の名前> [引数…]（例: node scripts/run-fast.mjs bal 2）
import { spawnSync } from 'node:child_process';
import { build } from 'esbuild';

const [name, ...args] = process.argv.slice(2);
if (!name) throw new Error('道具の名前を渡してください（例: bal）');
const outfile = `node_modules/.cache/toybot-tools/${name}.mjs`;
await build({
  entryPoints: [`packages/tools/src/${name}.ts`],
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'bundle',
  outfile,
  logLevel: 'warning',
});
const r = spawnSync(process.execPath, [outfile, ...args], { stdio: 'inherit' });
process.exit(r.status ?? 1);
