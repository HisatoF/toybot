/**
 * 店の画面（ADR-135: ショップはガレージの一覧から外に出す）。上の段の「店」で右の枠を店に切り替える（ADR-137）。
 * - 左の展示台はそのまま（触れると付けたときの数値の増減が見える）
 * - 下の段は店の棚（車体・武装・作戦の条件）、下の挑戦ボタンは隠す（1画面1目的、ADR-102）
 * - まだ見ていない並んでいる品に NEW の印。上の段の「店」にその数を出す。店を出たら見たことにする
 */
import { GAME_DATA } from '@toybot/data';
import type { ShopAccess } from './shop-access';
import { isSeen, markSeen } from './list-prefs';
import { t, type UiKey } from './i18n';

export type ShopTab = 'chassis' | 'arms' | 'cond';
export const SHOP_TABS: [ShopTab, UiKey][] = [
  ['chassis', 'tabChassis'],
  ['arms', 'tabArms'],
  ['cond', 'shopCond'],
];

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** 店で扱う品の鍵（車体・武装・読む条件・特殊チップ） */
function allKeys(): string[] {
  const D = GAME_DATA;
  return [
    ...Object.keys(D.chassis).map((k) => `chassis.${k}`),
    ...(['main', 'sub', 'device'] as const).flatMap((s) => Object.keys(D.parts[s]).map((k) => `${s}.${k}`)),
    ...Object.entries(D.conditions)
      .filter(([, c]) => c.g === '読む')
      .map(([k]) => `cond.${k}`),
    ...Object.keys(D.specials ?? {}).map((k) => `special.${k}`),
  ];
}

/** 今並んでいて、まだ見ていない品の数 */
export function newCount(shop: ShopAccess): number {
  return allKeys().filter((k) => shop.state(k) === 'buy' && !isSeen(k)).length;
}

/**
 * ホームの店の札に並べる品（武装だけ、主武器を真ん中に）。
 * 今並んでいてまだ見ていない品を先に。並ぶ品がなければ、まだ並ばない品も含めて店の扱う品から選ぶ（絵が空にならない）
 */
export function showcase(shop: ShopAccess, n = 3): string[] {
  const arms = allKeys().filter((k) => /^(main|sub|device)\./.test(k));
  const rank = (k: string) => (shop.state(k) === 'buy' ? (isSeen(k) ? 1 : 0) : shop.state(k) === 'owned' ? 3 : 2);
  const pool = arms
    .map((k, i) => ({ k, r: rank(k) * 1000 + i }))
    .sort((a, b) => a.r - b.r)
    .map((x) => x.k);
  const mid = pool.find((k) => k.startsWith('main.'));
  const rest = pool.filter((k) => k !== mid && !k.startsWith('main.'));
  // 左・真ん中・右の順（真ん中が主武器）
  const side = rest.slice(0, n - 1);
  return mid ? [side[0], mid, side[1]].filter((k): k is string => !!k) : side;
}

/** 店を閉じたとき: 並んでいた品を見たことにする */
export function leaveShop(shop: ShopAccess): void {
  markSeen(allKeys().filter((k) => shop.state(k) === 'buy'));
}

/** 店の下の段: 棚の切り替え（ガレージのタブと同じ形） */
export function shopTabs(cur: ShopTab, onTab: (k: ShopTab) => void): HTMLElement[] {
  return SHOP_TABS.map(([k, label], n) => {
    const b = h('button', k === cur ? 'on' : '', t(label)) as HTMLButtonElement;
    b.title = `${t(label)} (${n + 1})`;
    b.onclick = () => onTab(k);
    return b;
  });
}
