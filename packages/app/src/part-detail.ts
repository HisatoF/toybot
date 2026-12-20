/**
 * パーツの「詳しく」の札（一覧の上に重ねて出す）。一覧は絵と数値だけにして、文字で読む物はここに集める。
 * - 大きな絵・名前・札（値段・向き・癖・エンチャント・組）
 * - 数値は大きな数字と棒（今付けている物より良ければ緑の▲、悪ければ赤の▼）
 * - 細かい数値とレーダーチャート（part-spec.ts）
 * - 説明・使える行動・癖の説明・付けたときの注意
 * - 次の一手のボタン1つ（付ける／買って付ける）。拾ったパーツはエンチャントと分解もここ
 */
import type { Build, Trait } from '@toybot/types';
import type { Loot } from '@toybot/economy';
import { enchantRows, type EnchantHost } from './enchant-ui';
import { partIcon, type PartMark } from './part-icons';
import { radarChart, type Axis, type SpecRow } from './part-spec';
import { quirkPanel } from './quirk-view';
import { traitPanel } from './trait-ui';
import { keyLabel } from './stat-icons';
import { t, type UiKey } from './i18n';
import { h } from './dom';

/** 数値1つ: 見出し・表示・比べる値・高いほど良いなら 1・今の物より良い(1)悪い(-1)・棒の長さ(0〜1) */
export interface Num {
  k: UiKey;
  txt: string;
  v?: number;
  dir?: 1 | -1;
  vs?: 1 | -1;
  bar?: number;
}

/** 一覧の1行と詳しくの札の中身 */
export interface Entry {
  id: string;
  /** 持っている／並んでいる（買える）／まだ並ばない */
  state: 'owned' | 'sale' | 'locked';
  on: boolean;
  icon: PartMark;
  title: string;
  nums: Num[];
  cost: Num[];
  /** 詳しくにだけ出す文 */
  lines: string[];
  fit?: { text: string; hit: boolean };
  /** 挙動のタグ（ADR-206）。一覧では名前の下の札、詳しくの札では「特徴」の欄に出す */
  traits?: Trait[];
  /** sheet: 詳しくの札に出すとき（癖の欄・特徴の欄と重なる札は省く） */
  tags: (sheet?: boolean) => HTMLElement[];
  warn: string | null;
  /** 注意がある場合、重量超過は出られず、出力不足は鈍るだけ（ADR-184）。 */
  strain?: boolean;
  patch: Partial<Build>;
  loot?: Loot;
  /** 武装の品か（癖の欄を出す。癖なしの品も同じ大きさの空きの欄にして札の大きさを揃える） */
  arm?: boolean;
  /** 詳しくの札にだけ出す: レーダーチャートの軸と、細かい数値（見出し・値）。開いたときに作る */
  radar?: () => Axis[];
  rows?: () => SpecRow[];
  /** 一覧の行を押したとき */
  onRow: () => void;
}

/** fav: お気に入りの今の状態と切り替え（持ち物のときだけ渡す。札の見出しに ★ を出す） */
export function detailSheet(
  g: EnchantHost,
  e: Entry,
  close: () => void,
  fav: { on: boolean; toggle: () => void } | null = null,
  equipped?: Entry,
): HTMLElement {
  const box = h('div', 'psheet' + (e.on ? ' on' : ''));
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', e.title);

  const head = h('div', 'shead');
  const ic = h('span', 'picon');
  ic.innerHTML = partIcon(e.icon, 36);
  const nm = h('div', 'sname');
  const prior = !e.on ? equipped : undefined;
  if (prior) nm.append(h('small', 'sfrom', `${t('equipped')}　${prior.title}`));
  nm.append(h('b', '', e.title));
  const tags = e.tags(true);
  if (e.on) tags.unshift(h('span', 'ptag worn', `✓ ${t('equipped')}`));
  if (tags.length) {
    const tg = h('div', 'ptags');
    tg.append(...tags);
    nm.append(tg);
  }
  const x = h('button', 'sclose', '×') as HTMLButtonElement;
  x.title = x.ariaLabel = t('close');
  x.onclick = close;
  head.append(ic, nm);
  if (fav) {
    const star = h('button', 'sfav' + (fav.on ? ' on' : ''), fav.on ? '★' : '☆') as HTMLButtonElement;
    star.title = star.ariaLabel = t(fav.on ? 'favOff' : 'favOn');
    star.setAttribute('aria-pressed', String(fav.on));
    star.onclick = fav.toggle;
    head.append(star);
  }
  head.append(x);
  box.append(head);

  // 中身は札の中で流す（札の大きさは中身で変えない）
  const body = h('div', 'sbody');
  // 数値: 大きな数字と棒
  const grid = h('div', 'sgrid');
  for (const n of e.nums) grid.append(tile(n, prior?.nums));
  for (const n of e.cost) {
    const marked = e.warn && n.k === (e.strain ? 'output' : 'weight');
    grid.append(tile(n, prior?.cost, marked ? (e.strain ? 'strain' : 'bad') : 'cost'));
  }
  if (grid.childElementCount) body.append(grid);
  if (e.warn) body.append(h('p', e.strain ? 'swarn strain' : 'swarn', `⚠ ${e.warn}`));
  // 挙動のタグと、作戦を組むときの手がかり（ADR-206）。数値のすぐ下（開いてすぐ読める所）に置く
  const traits = traitPanel(e.traits);
  if (traits) body.append(traits);
  // 細かい数値とレーダーチャート（一覧には出さない。全体の中でどのあたりの品かを形で見せる）
  const axes = e.radar?.() ?? [],
    rows = e.rows?.() ?? [];
  if (axes.length >= 3 || rows.length) {
    const more = h('div', 'sspecs');
    if (axes.length >= 3) more.append(radarChart(axes, !e.on));
    if (rows.length) {
      const dl = h('dl', 'srows');
      for (const [k, v, before] of rows) {
        const dd = h('dd', '', v);
        if (before) dd.prepend(h('span', 'swas', before + ' → '));
        dl.append(h('dt', '', k), dd);
      }
      more.append(dl);
    }
    body.append(more);
  }
  if (e.arm) body.append(quirkPanel(e.loot, g.build));

  const text = h('div', 'stext');
  for (const l of e.lines) if (l) text.append(h('p', '', l));
  if (text.childElementCount) body.append(text);
  if (e.loot) body.append(...enchantRows(g, e.loot));
  box.append(body);

  // 次の一手
  const act = h('div', 'sact');
  let main: HTMLButtonElement | null = null;
  if (e.state === 'owned' && !e.on) {
    main = h('button', 'buy pmain', t('equip')) as HTMLButtonElement;
    // 付けたら札を閉じて一覧へ戻る（見てから付ける流れを2手で終える）
    main.onclick = () => {
      g.set(e.patch);
      close();
    };
  } else if (e.state === 'sale') {
    const price = g.shop.price(e.id);
    main = h('button', 'buy pmain', `${price} ${t('coins')}${t('buyEquip')}`) as HTMLButtonElement;
    const short = price - g.shop.money();
    main.disabled = short > 0;
    main.onclick = () => {
      if (g.shop.buy(e.id)) g.set(e.patch);
    };
    act.append(main);
    if (short > 0) act.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
    main = null;
  }
  if (main) act.append(main);
  if (!act.childElementCount && e.on) act.append(h('span', 'sworn', `✓ ${t('equipped')}`));
  box.append(act);
  // 焦点を移す先が無ければ閉じるボタンにする
  if (!box.querySelector('.pmain:not(:disabled)')) x.classList.add('pmain');
  return box;
}

function tile(n: Num, before?: Num[], cls = ''): HTMLElement {
  const c = h('div', 'stile' + (cls ? ' ' + cls : '') + (n.vs === 1 ? ' up' : n.vs === -1 ? ' down' : ''));
  const label = h('small', '');
  label.append(keyLabel(n.k, t(n.k)));
  const old = before?.find((x) => x.k === n.k);
  const value = h('b', '', n.txt);
  if (old && old.txt !== n.txt) c.append(label, h('span', 'swas', old.txt + ' →'), value);
  else c.append(label, value);
  if (n.bar !== undefined) {
    const bar = h('i', 'bar');
    bar.style.setProperty('--w', String(Math.max(0.08, Math.min(1, n.bar))));
    c.append(bar);
  }
  return c;
}
