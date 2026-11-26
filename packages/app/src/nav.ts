/**
 * ガレージの上の段（ADR-137）: 行き先だけを置く。どの行き先でも同じ位置に出し、画面の中の切り替え（タブ）は下の段に置く。
 * - ガレージ: 持ち物で組む（車体・武装・作戦・塗り）
 * - 店: 買う（ADR-135）
 * - 対戦: リーグの表・フリー対戦（後でオンライン）
 * - 予想・観戦: 勝敗予想と、ほかの試合を見る
 * 展示台（左）はどの行き先でもそのまま。
 */
import { t, type UiKey } from './i18n';

export type Dest = 'garage' | 'shop' | 'versus' | 'watch';
export const DESTS: Dest[] = ['garage', 'shop', 'versus', 'watch'];
const LABEL: Record<Dest, UiKey> = { garage: 'navGarage', shop: 'navShop', versus: 'navVersus', watch: 'navWatch' };
/** 線の絵（文字より先に目に入る、ADR-102 の 1） */
const ICON: Record<Dest, string> = {
  garage: '<path d="M3 10l9-6 9 6v10H3z"/><path d="M7 20v-6h10v6"/>',
  shop: '<path d="M3 4h2l2.4 11h11L21 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  versus: '<path d="M4 4l7 7M4 4h4M4 4v4M20 4l-7 7M20 4h-4M20 4v4"/><path d="M9 15l-4 4M15 15l4 4"/>',
  watch: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
};
const icon = (d: Dest) =>
  `<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[d]}</svg>`;

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export interface NavBadges {
  /** 店でまだ見ていない品の数 */
  shop?: number;
}

/** 上の段の行き先ボタンを el に描く */
export function renderNav(el: HTMLElement, cur: Dest, go: (d: Dest) => void, badges: NavBadges = {}): void {
  el.setAttribute('role', 'tablist');
  el.replaceChildren(
    ...DESTS.map((d) => {
      const b = h('button', 'gdest' + (d === cur ? ' on' : '')) as HTMLButtonElement;
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(d === cur));
      b.innerHTML = icon(d);
      b.append(h('span', 'lbl', t(LABEL[d])));
      const n = d === 'shop' ? (badges.shop ?? 0) : 0;
      if (n) b.append(h('span', 'n', String(n)));
      b.title = n ? `${t(LABEL[d])}（NEW ${n}）` : t(LABEL[d]);
      b.onclick = () => go(d);
      return b;
    }),
  );
}

/** 行き先を1つ前・後ろへ（端から端へ回る） */
export function stepDest(cur: Dest, d: 1 | -1): Dest {
  const i = DESTS.indexOf(cur);
  return DESTS[(i + d + DESTS.length) % DESTS.length];
}
