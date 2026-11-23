// 肥大化の点検（ADR-087）: ファイルの行数が上限を超えたら止める。
// 上限を超えている既存ファイルは size-baseline.json に今の行数を記録し、それより増えたら止める（減るのは歓迎）。
// 基準を超えたファイルは「節目の見直し」で割る候補として報告する。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const LIMIT = 500;
const baseline = JSON.parse(readFileSync(new URL('./size-baseline.json', import.meta.url), 'utf8'));
const files = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    if (f === 'node_modules') return [];
    return statSync(p).isDirectory() ? files(p) : /\.(ts|tsx)$/.test(p) ? [p] : [];
  });
let bad = 0;
const over = [];
for (const f of files('packages')) {
  const n = readFileSync(f, 'utf8').split('\n').length;
  const cap = baseline[f] ?? LIMIT;
  if (n > cap) {
    console.error(`${f}: ${n} 行（上限 ${cap}）`);
    bad++;
  } else if (n > LIMIT) over.push(`${f}: ${n} 行（基準 ${LIMIT} 超え・増やさないこと）`);
}
for (const o of over) console.warn('要分割: ' + o);
if (bad) process.exit(1);
console.log(`肥大化の点検: 上限超えなし（基準 ${LIMIT} 行、要分割 ${over.length} 件）`);
