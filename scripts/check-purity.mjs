// engine の純粋さの点検（ADR-087）: 同じ入力なら同じ結果を崩すもの、画面や Node に触れるものを禁止する。
// import の向きは dependency-cruiser が見る。ここではコードの中で直接使うグローバルを見る。
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOTS = [
  'packages/types/src',
  'packages/data/src',
  'packages/engine/src',
  'packages/record/src',
  'packages/economy/src',
];
const BANNED = [
  [/\bMath\.random\b/, 'Math.random（シード付きの rngF を使う）'],
  [/\bDate\b/, 'Date（時刻で結果が変わる）'],
  [/\bperformance\b/, 'performance（時刻で結果が変わる）'],
  [/\b(setTimeout|setInterval|requestAnimationFrame)\b/, 'タイマー'],
  [/\b(window|document|navigator|localStorage)\b/, '画面（ブラウザ）'],
  [/\b(process|require|__dirname|Buffer)\b/, 'Node'],
  [/\bcrypto\b/, 'crypto'],
];
const files = (dir) =>
  readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return statSync(p).isDirectory() ? files(p) : p.endsWith('.ts') && !p.endsWith('.test.ts') ? [p] : [];
  });
const strip = (src) =>
  src
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\/\/.*$/gm, '')
    .replace(/'(?:[^'\\]|\\.)*'|`(?:[^`\\]|\\.)*`/g, "''");
let bad = 0;
for (const root of ROOTS)
  for (const f of files(root)) {
    strip(readFileSync(f, 'utf8'))
      .split('\n')
      .forEach((line, i) => {
        for (const [re, why] of BANNED)
          if (re.test(line)) {
            console.error(`${f}:${i + 1}: ${why}`);
            bad++;
          }
      });
  }
if (bad) {
  console.error(`純粋さの点検: ${bad} 件`);
  process.exit(1);
}
console.log('純粋さの点検: 問題なし');
