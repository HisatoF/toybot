// デザインの基本の値の点検（ADR-114）: 画面の CSS に文字の大きさ・角の丸み・色を直接書いていないか。
// 値は packages/app/src/tokens.css にだけ書き、ほかの CSS は var(--…) で使う。
// 止めるもの: font-size の px、border-radius の px（0 と 50% は可）、宣言の中の # の色。
// もう 1 つ止めるもの: 細い画面用の並べ替え（@media の max-width が 1280px 以下）。
// 1280 より細い画面は、同じ並びを縮めて見せる（packages/app/src/fit-zoom.ts と index.html の viewport）ので、
// 幅で並びを変える CSS は効かないか、縮めた画面で誤って効く。
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DIR = 'packages/app/src';
const TOKENS = 'tokens.css';
const bad = [];
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.css') && f !== TOKENS)) {
  const lines = readFileSync(join(DIR, f), 'utf8').split('\n');
  lines.forEach((line, i) => {
    const at = `${DIR}/${f}:${i + 1}`;
    const s = line.replace(/\/\*.*?\*\//g, '');
    const mw = s.match(/@media[^{]*max-width:\s*([0-9.]+)px/);
    if (mw && Number(mw[1]) <= 1280)
      bad.push(`${at} 細い画面用の並べ替えは作らない（1280 より細い画面は縮めて見せる）: ${line.trim()}`);
    if (/font-size:\s*[0-9.]+px/.test(s)) bad.push(`${at} 文字の大きさは var(--fs-…) で: ${line.trim()}`);
    const r = s.match(/border-radius:\s*([^;]+)/);
    if (r && /(^|\s)[1-9][0-9.]*px/.test(r[1])) bad.push(`${at} 角の丸みは var(--r-…) で: ${line.trim()}`);
    // セレクタの行（{ で終わる）の #id は色ではない
    const decl = !s.trimEnd().endsWith('{') && (s.includes(':') || /^\s{4,}/.test(s));
    if (decl && /#[0-9a-fA-F]{3,8}\b/.test(s)) bad.push(`${at} 色は tokens.css の名前で: ${line.trim()}`);
  });
}
for (const b of bad) console.error(b);
if (bad.length) {
  console.error(`デザインの値の点検: ${bad.length} 件（値の直書きは、tokens.css に名前を足すか近い段を使う）`);
  process.exit(1);
}
console.log('デザインの値の点検: 直書きなし');
