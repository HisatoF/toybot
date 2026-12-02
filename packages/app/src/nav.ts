/**
 * 入り口（ホーム）と行き先（ADR-137 を更新）。ホームは独立した画面で、行き先を大きな札で選ぶ。
 * - ガレージ: 持ち物で組む（車体・武装・作戦・塗り）
 * - 店: 買う（ADR-135）
 * - 対戦: 自分と次の相手・リーグの表・フリー対戦（後でオンライン）
 * - 予想・観戦: 勝敗予想と、ほかの試合を見る
 * - 勝ち抜き戦（試作）: 連戦して、勝つたびに強化を選ぶ（run-screen.ts）
 * - ヒント集: 遊びの決まりの要点を絵と数字で（tips-screen.ts、ADR-170）。ホームの見出しの右から入る
 * 行き先の画面の見出しは「戻る＋画面の名前」、右端にコインと⚙。画面の中の切り替え（タブ）は見出しの下の段に置く。
 */
import { t, type UiKey } from './i18n';

export type Dest = 'garage' | 'shop' | 'versus' | 'watch' | 'run' | 'tips';
export const DESTS: Dest[] = ['versus', 'garage', 'shop', 'watch'];
export const DEST_LABEL: Record<Dest, UiKey> = {
  garage: 'navGarage',
  shop: 'navShop',
  versus: 'navVersus',
  watch: 'navWatch',
  run: 'navRun',
  tips: 'navTips',
};
/** 線の絵（文字より先に目に入る、ADR-102 の 1） */
const ICON: Record<Dest | 'back', string> = {
  garage: '<path d="M3 10l9-6 9 6v10H3z"/><path d="M7 20v-6h10v6"/>',
  shop: '<path d="M3 4h2l2.4 11h11L21 7H6.2"/><circle cx="9" cy="19" r="1.5"/><circle cx="17" cy="19" r="1.5"/>',
  versus: '<path d="M4 4l7 7M4 4h4M4 4v4M20 4l-7 7M20 4h-4M20 4v4"/><path d="M9 15l-4 4M15 15l4 4"/>',
  watch: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  run: '<path d="M5 21V4"/><path d="M5 4h12l-2.5 4 2.5 4H5"/>',
  // 電球（Lucide: lightbulb）
  tips: '<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  back: '<path d="M15 5l-7 7 7 7"/>',
};
export const navIcon = (d: Dest | 'back', size = 18) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[d]}</svg>`;

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** 行き先の画面の見出し（左側）: 戻るボタンと、画面の絵と名前 */
export function renderHead(el: HTMLElement, cur: Dest, back: () => void, backLabel: UiKey = 'navHome'): void {
  const b = h('button', 'sback') as HTMLButtonElement;
  b.innerHTML = navIcon('back', 20);
  b.append(h('span', '', t(backLabel)));
  b.title = `${t(backLabel)} (Esc)`;
  b.onclick = back;
  const title = h('h2', 'stitle');
  title.innerHTML = navIcon(cur, 24);
  title.append(h('span', '', t(DEST_LABEL[cur])));
  el.replaceChildren(b, title);
}

/** コインの数（見出しの右端。ガレージは増減の動き付きで garage.ts が描く） */
export function moneyChip(m: number): HTMLElement {
  const el = h('div', 'money');
  el.append(h('i', 'coin'), h('span', '', String(m)));
  el.title = `${m} ${t('coins')}`;
  return el;
}
