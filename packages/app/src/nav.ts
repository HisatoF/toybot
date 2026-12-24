/**
 * 入り口（ホーム）と行き先（ADR-137 を更新。形は ADR-204）。ホームは独立した画面で、行き先を大きな札 3 枚で選ぶ。
 * - 対戦: 戦い方を選ぶ画面。この中に、次の 5 つが入る
 *   - リーグ戦: 自分と次の相手・リーグの表（後でオンライン）
 *   - フリー対戦: 押せばすぐ、今のリーグの誰かと試合
 *   - 勝ち抜き戦（試作）: 連戦して、勝つたびに強化を選ぶ（run-screen.ts）
 *   - チーム戦（2 対 2）: 自分のマシン 2 台で、2 台どうしで戦う（team-screen.ts、ADR-196・203）
 *   - 予想・観戦: 勝敗予想と、ほかの試合を見る
 * - ガレージ: 持ち物で組む（車体・武装・作戦・塗り）
 * - 店: 買う（ADR-135）
 * 行き先の画面の見出しは「戻る＋画面の名前」、右端にコインと⚙。画面の中の切り替え（タブ）は見出しの下の段に置く。
 */
import { t, type UiKey } from './i18n';
import { DEMO } from './demo';
import { h } from './dom';
import { CUP, FLAG, iconSvg } from './ui-icons';

export type Dest = 'play' | 'garage' | 'shop' | 'versus' | 'watch' | 'run' | 'team';
export const DESTS: Dest[] = ['play', 'garage', 'shop'];
/** 「対戦」の中の画面（戻る先は、戦い方を選ぶ画面） */
export const UNDER_PLAY: readonly string[] = ['versus', 'watch', 'run', 'team'];
export const DEST_LABEL: Record<Dest, UiKey> = {
  play: 'navPlay',
  garage: 'navGarage',
  shop: 'navShop',
  versus: 'navVersus',
  watch: DEMO ? 'demoWatch' : 'navWatch',
  run: 'navRun',
  team: 'navTeam',
};
/** ホームの札・行き先の見出し・結果からの近道に、同じ目印を付ける。 */
const ICON = {
  // 三角屋根の下に、正面を向いたマシン。
  garage: `<g stroke="var(--ink)">
    <path fill="var(--paper)" d="M3 9v11h18V9l-9-5z"/>
    <path fill="var(--a)" d="M1.5 8 12 2l10.5 6-1.4 2.8L12 5.7l-9.1 5.1z"/>
    <path fill="var(--trait)" d="m7.5 15 1-4h7l1 4"/>
    <path stroke-width="3" d="M7.5 19v2m9-2v2"/>
    <rect x="5.5" y="14" width="13" height="5" rx="2" fill="var(--a)"/>
    <path d="M8.5 16.5h.2m6.6 0h.2"/>
  </g>`,
  // 店の画面と同じ赤白の日よけ。軒先の下は陳列窓と入口。
  shop: `<g stroke="var(--ink)">
    <path fill="var(--awning-2)" d="M3.5 9h17v12h-17z"/>
    <path fill="var(--wood-deep)" d="M14 21v-7h4v7"/>
    <path fill="var(--a)" d="M3.5 10H11v7H3.5"/>
    <path fill="var(--awning)" d="M2 9.5 4.5 3h15L22 9.5a3.3 3.3 0 0 1-6.6 0 3.4 3.4 0 0 1-6.8 0A3.3 3.3 0 0 1 2 9.5Z"/>
    <path fill="var(--awning-2)" d="M8.6 9.5 9.5 3h5l.9 6.5a3.4 3.4 0 0 1-6.8 0Z"/>
  </g>`,
  // 2 色のアリーナを、タイトルと同じ稲妻で分ける。
  play: `<g stroke="var(--ink)">
    <circle cx="12" cy="12" r="9.6" fill="var(--a)"/>
    <path fill="var(--b)" d="M14 2.61a9.6 9.6 0 0 1-4 18.78Z"/>
    <path fill="var(--paper)" d="M15 1.5 6.5 14h5l-2 8.5L18 10h-5z"/>
  </g>`,
  versus: CUP,
  free: `<g stroke="var(--ink)">
    <path fill="var(--trait)" d="M8 5h8q4 0 5 5l1 6c.5 3.4-2.4 4.4-4.3 2.5L15 16H9l-2.7 2.5C4.4 20.4 1.5 19.4 2 16l1-6q1-5 5-5Z"/>
    <path d="M5.5 11h5M8 8.5v5"/>
    <circle cx="17.5" cy="9.5" r="1.6" fill="var(--b)" stroke-width="1.3"/>
    <circle cx="14.5" cy="12.5" r="1.4" fill="var(--paper)" stroke-width="1.3"/>
  </g>`,
  watch: `<g stroke="var(--ink)">
    <path fill="var(--paper)" d="M2 14 5 5h5l1 3h2l1-3h5l3 9-5 2H7z"/>
    <circle cx="6.5" cy="15" r="4.7" fill="var(--a)"/>
    <circle cx="17.5" cy="15" r="4.7" fill="var(--a)"/>
    <path stroke="var(--white)" stroke-width="1.6" d="m5 14.5 1-1m10 1 1-1"/>
  </g>`,
  run: FLAG,
  team: `<g stroke="var(--ink)">
    <path d="M16 4V2M8 10V8"/>
    <rect x="10" y="4" width="12" height="11" rx="3" fill="var(--trait)"/>
    <path d="M14 8v1m4-1v1"/>
    <rect x="2" y="10" width="13" height="11" rx="3" fill="var(--a)"/>
    <path d="M6.5 14.5v2m4-2v2" stroke-width="2.3"/>
  </g>`,
  predict: `<g stroke="var(--ink)">
    <path fill="var(--pt-deep)" d="M2 12v3l10 7 10-7v-3"/>
    <path fill="var(--pt)" d="M2 12 12 2l10 10-10 7Z"/>
    <path d="M9.6 9a2.5 2.5 0 1 1 4 2L12 12m0 3h0"/>
  </g>`,
  back: '<path d="M20 12H4m7-7-7 7 7 7" stroke-width="2.5"/>',
} satisfies Record<Dest | 'free' | 'predict' | 'back', string>;

export const navIcon = (d: keyof typeof ICON, size = 18) => iconSvg(ICON[d], size);

/** 行き先の画面の見出し（左側）: 戻るボタンと、画面の絵と名前。「対戦」の中の画面は、戻る先が「対戦」 */
export function renderHead(
  el: HTMLElement,
  cur: Dest,
  back: () => void,
  parent: Dest | 'home' = UNDER_PLAY.includes(cur) ? 'play' : 'home',
): void {
  const backLabel: UiKey = parent === 'home' ? 'navHome' : DEST_LABEL[parent];
  const b = h('button', 'sback') as HTMLButtonElement;
  b.innerHTML = navIcon('back', 20);
  b.append(h('span', '', t(backLabel)));
  b.title = `${t(backLabel)} (Esc)`;
  b.onclick = back;
  const title = h('h2', 'stitle');
  title.innerHTML = navIcon(cur, 28);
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
