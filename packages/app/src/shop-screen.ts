/**
 * 店の画面（ADR-135: ショップはガレージの一覧から外に出す）。ガレージの右の枠を店に切り替えて使う。
 * - 左の展示台はそのまま（触れると付けたときの数値の増減が見える）
 * - 上は「← ガレージ」と店の棚（車体・武装・作戦の条件）、下の挑戦ボタンは隠す（1画面1目的、ADR-102）
 * - まだ見ていない並んでいる品に NEW の印。ガレージの「店」ボタンにその数を出す。店を閉じたら見たことにする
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

/** 店で扱う品の鍵（車体・武装・読む条件） */
function allKeys(): string[] {
  const D = GAME_DATA;
  return [
    ...Object.keys(D.chassis).map((k) => `chassis.${k}`),
    ...(['main', 'sub', 'device'] as const).flatMap((s) => Object.keys(D.parts[s]).map((k) => `${s}.${k}`)),
    ...Object.entries(D.conditions)
      .filter(([, c]) => c.g === '読む')
      .map(([k]) => `cond.${k}`),
  ];
}

/** 今並んでいて、まだ見ていない品の数 */
export function newCount(shop: ShopAccess): number {
  return allKeys().filter((k) => shop.state(k) === 'buy' && !isSeen(k)).length;
}

/** 店を閉じたとき: 並んでいた品を見たことにする */
export function leaveShop(shop: ShopAccess): void {
  markSeen(allKeys().filter((k) => shop.state(k) === 'buy'));
}

/** ガレージの上の「店」ボタンの中身（印・言葉・NEW の数） */
export function shopButton(btn: HTMLElement, shop: ShopAccess, open: boolean): void {
  const n = newCount(shop);
  btn.className = 'ghost shopbtn' + (open ? ' on' : '');
  btn.replaceChildren(h('i', '', '🛒'), h('span', 'lbl', t('shop')));
  if (n) btn.append(h('span', 'n', String(n)));
  btn.title = n ? `${t('shop')}（NEW ${n}）` : t('shop');
  btn.ariaLabel = btn.title;
}

/** 店の画面の上: 「← ガレージ」と棚の切り替え */
export function shopTabs(cur: ShopTab, onTab: (k: ShopTab) => void, onBack: () => void): HTMLElement[] {
  const back = h('button', 'shopback') as HTMLButtonElement;
  back.append(h('i', '', '←'), h('span', '', t('backGarage')));
  back.onclick = onBack;
  const tabs = SHOP_TABS.map(([k, label], n) => {
    const b = h('button', k === cur ? 'on' : '', t(label)) as HTMLButtonElement;
    b.title = `${t(label)} (${n + 1})`;
    b.onclick = () => onTab(k);
    return b;
  });
  return [back, ...tabs];
}
