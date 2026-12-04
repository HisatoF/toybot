/**
 * デザインの見本ページ（design.html、開発用）。値の一覧は tokens.css の :root から読むので、
 * tokens.css を直せばここもそのまま変わる（名前の一覧を二重に持たない）。
 */
import './design-parts';
import './design-battle';
import './design-online';
import './design-icons';

/** tokens.css の :root にある名前と値 */
function tokens(): [string, string][] {
  const out: [string, string][] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    if (!sheet.href?.includes('tokens.css')) continue;
    for (const rule of Array.from(sheet.cssRules)) {
      if (!(rule instanceof CSSStyleRule) || rule.selectorText !== ':root') continue;
      for (const name of Array.from(rule.style))
        if (name.startsWith('--')) out.push([name, rule.style.getPropertyValue(name).trim()]);
    }
  }
  return out;
}

function el(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const $ = (id: string) => document.getElementById(id)!;

const all = tokens();
const pick = (re: RegExp) => all.filter(([n]) => re.test(n));

// 色
for (const [n, v] of pick(/^--(?!fs|r-|sp|shadow|dur|ease|z-|font)/)) {
  const c = el('div', 'swatch');
  const chip = el('i');
  chip.style.background = `var(${n})`;
  c.append(chip, el('b', '', n), el('small', '', v));
  $('colors').append(c);
}
// 文字の段
for (const [n, v] of pick(/^--fs-(?!glyph)/)) {
  const r = el('div', 'typerow');
  const sample = el('span', '', 'マシンを組んで、読み合いを書く Toybot 123');
  sample.style.fontSize = `var(${n})`;
  r.append(el('code', '', `${n} ${v}`), sample);
  $('type').append(r);
}
// 角の丸み・余白
for (const [n] of pick(/^--r-/)) {
  const b = el('div', 'box', n);
  b.style.borderRadius = `var(${n})`;
  $('radii').append(b);
}
for (const [n, v] of pick(/^--sp-/)) {
  const r = el('div', 'typerow');
  const bar = el('i', 'spbar');
  bar.style.width = `var(${n})`;
  r.append(el('code', '', `${n} ${v}`), bar);
  $('space').append(r);
}
