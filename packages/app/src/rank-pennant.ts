/**
 * 順位の旗（ADR-221）。鍵は topN。段ごとに布の色が変わり、旗に N を書く。
 * ランクの季節のカードと、塗りタブの順位の限定品（ADR-281）で同じ絵を使う。色は ranked-season.css。
 */
import { h } from './dom';
import { t } from './i18n';

export function pennant(key: string, size: number): HTMLElement {
  const n = key.replace(/^top/, '');
  const e = h('span', `rkpennant rb-${key}`);
  e.style.width = `${Math.round(size * 1.25)}px`;
  e.style.height = `${size}px`;
  e.innerHTML = `<svg viewBox="0 0 30 24" aria-hidden="true"><path class="pole" d="M4 2v21"/><path class="cloth" d="M5 3h23l-4 5.5 4 5.5H5z"/><text x="14" y="11.3" font-size="7.5" text-anchor="middle">${n}</text></svg>`;
  e.setAttribute('aria-label', t('rsTopN').replace('{0}', n));
  return e;
}
