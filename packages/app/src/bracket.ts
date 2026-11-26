/**
 * 対戦の画面のトーナメント表（ADR-139・140）。リーグは勝ち抜きなので、自分が下から1人ずつ相手と当たって
 * 右端の優勝へ進む形の表にする（相手の順はリーグの並びどおり）。全体が画面に収まるよう SVG で描き、枠に合わせて縮める。
 * 倒した所まで道を青緑で塗り、次の試合を黄色で光らせる。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import { SIDE } from '@toybot/render';
import { makerOf, type NextMatch } from './menu-panels';
import { frameName, npcName, t } from './i18n';

const NS = 'http://www.w3.org/2000/svg';
const W = 1200;
const ROW = 100;
const CARD = 320;
const X0 = 380;
const X1 = 1060;

function el(tag: string, attrs: Record<string, string | number>, text?: string): SVGElement {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}

function pic(b: Build | undefined, side: 0 | 1): string {
  const m = b ? makerOf(160) : null;
  return m && b ? m.draw(b, GAME_DATA.frames[b.frame].r, SIDE[side]) : '';
}

export function bracket(next: NextMatch, me: Build): HTMLElement {
  const box = document.createElement('div');
  box.className = 'bracket';
  const lg = next.league;
  if (!lg) {
    box.append(Object.assign(document.createElement('div'), { className: 'lclear', textContent: t('allClear') }));
    return box;
  }
  const n = lg.npcs.length;
  const H = (n + 1) * ROW;
  const svg = el('svg', { viewBox: `0 0 ${W} ${H}`, preserveAspectRatio: 'xMidYMid meet', role: 'img' });
  const gap = (X1 - X0) / n;
  const yRow = (r: number) => r * ROW + ROW / 2;
  const xr = (k: number) => X0 + (k - 1) * gap;
  const lines = el('g', { class: 'bklines' });
  const cards = el('g', { class: 'bkcards' });
  svg.append(lines, cards);

  const card = (r: number, b: Build | undefined, name: string, sub: string, st: string, mark: string) => {
    const g = el('g', { class: 'bkc ' + st, transform: `translate(0 ${r * ROW + 7})` });
    g.append(el('rect', { class: 'bkbg', width: CARD, height: ROW - 14, rx: 14 }));
    g.append(el('rect', { class: 'bkpicbg', x: 8, y: 7, width: 72, height: 72, rx: 10 }));
    const src = pic(b, st === 'me' ? 0 : 1);
    if (src) g.append(el('image', { href: src, x: 8, y: 7, width: 72, height: 72 }));
    if (mark) {
      g.append(el('circle', { class: 'bkmark', cx: 12, cy: 10, r: 12 }));
      g.append(el('text', { class: 'bkmarkt', x: 12, y: 15, 'text-anchor': 'middle' }, mark));
    }
    g.append(el('text', { class: 'bkname', x: 94, y: 38 }, name));
    g.append(el('text', { class: 'bksub', x: 94, y: 64 }, sub));
    cards.append(g);
  };
  const frame = (b: Build | undefined) => (b ? frameName(b.frame, GAME_DATA.frames[b.frame].name) : '');
  const seg = (cls: string, d: string) => lines.append(el('path', { class: 'bkl ' + cls, d }));

  // 自分（いちばん下）
  card(n, me, me.name, frame(me), 'me', '');
  let wy = yRow(n);
  let wx = CARD;
  lg.npcs.forEach((name, i) => {
    const k = i + 1;
    const st = i < next.beaten ? 'done' : i === next.beaten ? 'now' : 'later';
    const b = NPCS.find((x) => x.name === name);
    const r = n - k;
    const label = t(st === 'done' ? 'ladderBeat' : st === 'now' ? 'ladderNext' : 'ladderLater');
    card(r, b, npcName(name), `${frame(b)} · ${label}`, st, st === 'done' ? '✓' : String(k));
    const ny = yRow(r);
    const x = xr(k);
    const node = (wy + ny) / 2;
    const reached = st !== 'later';
    seg(reached ? 'mine' : 'off', `M${wx} ${wy}H${x}V${node}`);
    seg(st === 'done' ? 'beat' : st === 'now' ? 'next' : 'off', `M${CARD} ${ny}H${x}V${node}`);
    wy = node;
    wx = x;
  });
  // 優勝
  const cx = X1 + 20;
  seg(next.beaten >= n ? 'mine' : 'off', `M${wx} ${wy}H${cx}`);
  const champ = el('g', { class: 'bkchamp', transform: `translate(${cx} ${wy - 40})` });
  champ.append(el('rect', { width: W - cx, height: 80, rx: 16 }));
  champ.append(el('text', { class: 'crown', x: (W - cx) / 2, y: 40, 'text-anchor': 'middle' }, '👑'));
  champ.append(el('text', { class: 'bksub', x: (W - cx) / 2, y: 68, 'text-anchor': 'middle' }, t('bkChamp')));
  cards.append(champ);
  box.append(svg);
  return box;
}
