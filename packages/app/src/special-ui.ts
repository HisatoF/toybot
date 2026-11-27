/**
 * 特殊チップ（1枚だけ付ける切り札）の画面の部品: 作戦タブの選ぶ所と、店の棚。
 * hisato:「既存の枠に加えて、新たに特殊チップを入れてはどうか？(hpが30％以下になった時、5秒間攻撃力が35%あがるとか)」
 * - 持っている物から1枚だけ選ぶ（なしにも戻せる）。持っていない物は、どこで手に入るかを出す
 * - 説明は日本語がデータの文、英語は きっかけ×効き目 から組み立てる
 */
import type { Build, Special } from '@toybot/types';
import { GAME_DATA, LEAGUES } from '@toybot/data';
import { getLang, leagueName, t } from './i18n';
import type { ShopAccess } from './shop-access';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

const NAME_EN: Record<string, string> = {
  guts: 'Last Stand',
  brace: 'Dig In',
  opening: 'Rocket Start',
  flow: 'Read Rush',
  keen: 'Weak Spot',
};
const r2 = (x: number) => String(Math.round(x * 100) / 100);
const WHEN_EN: Partial<Record<Special['when'], (dur: number) => string>> = {
  lowOnce: (d) => `For ${d}s after HP first drops to 30%`,
  start: (d) => `For the first ${d}s of the match`,
  read: (d) => `For ${d}s after winning a read`,
  chain: () => 'While landing 3 hits in a row',
};
const EFF_EN: Record<Special['eff'], (v: number) => string> = {
  dmg: (v) => `damage dealt ×${r2(v)}`,
  armor: (v) => `damage taken ×${r2(v)}`,
  cd: (v) => `cooldowns run ${r2(v)}× faster`,
  wind: (v) => `wind-up ×${r2(v)}`,
  slow: (v) => `slow lasts ×${r2(v)}`,
  place: (v) => `+${v} placed devices`,
  crit: (v) => `critical hits ${r2(v)}× more likely`,
};

export function specialName(key: string): string {
  const sp = GAME_DATA.specials?.[key];
  return getLang() === 'en' ? (NAME_EN[key] ?? key) : (sp?.name ?? key);
}
export function specialDesc(key: string): string {
  const sp = GAME_DATA.specials?.[key];
  if (!sp) return '';
  if (getLang() !== 'en') return sp.d;
  return `${WHEN_EN[sp.when]?.(sp.dur) ?? ''}: ${EFF_EN[sp.eff](sp.v)}`;
}

/** どこで手に入るかの一言（持っていない物） */
function whereTag(shop: ShopAccess, key: string): HTMLElement {
  if (shop.state(key) === 'locked') {
    const lg = LEAGUES[shop.league(key)];
    return h('span', 'ptag lock', `${lg ? leagueName(lg.key, lg.name) : ''}${t('unlockAt')}`);
  }
  return h('span', 'ptag', `${t('spInShop')} ${shop.price(key)} ${t('coins')}`);
}

/** 作戦タブの「特殊チップ」: 持っている物から1枚選ぶ。onPick(undefined) で外す */
export function specialPanel(b: Build, onPick: (key: string | undefined) => void, shop: ShopAccess): HTMLElement[] {
  const all = Object.keys(GAME_DATA.specials ?? {});
  if (!all.length) return [];
  const grid = h('div', 'presets sppick');
  const opt = (key: string | undefined, name: string, desc: string, owned: boolean) => {
    const on = b.special === key;
    const btn = h('button', 'opt' + (on ? ' on' : '')) as HTMLButtonElement;
    btn.setAttribute('aria-pressed', String(on));
    const top = h('div', 'top');
    top.append(h('b', '', name));
    if (key && !owned) top.append(whereTag(shop, `special.${key}`));
    btn.append(top);
    if (desc) btn.append(h('small', '', desc));
    btn.disabled = !owned;
    btn.onclick = () => onPick(key);
    return btn;
  };
  grid.append(opt(undefined, t('spNone'), '', true));
  for (const k of all) grid.append(opt(k, specialName(k), specialDesc(k), shop.state(`special.${k}`) === 'owned'));
  return [h('div', 'group', t('spTitle')), h('p', 'note', t('spNote')), grid];
}

/** 店の棚の「特殊チップ」: まだ持っていない物を、値段・並ぶリーグつきで並べる */
export function specialShelf(shop: ShopAccess, refresh: () => void, isNew: (key: string) => boolean): HTMLElement {
  const box = h('div', 'shelf');
  box.append(h('div', 'group', t('spShelf')), h('p', 'note', t('spShelfHelp')));
  const rest = Object.keys(GAME_DATA.specials ?? {}).filter((k) => shop.state(`special.${k}`) !== 'owned');
  if (!rest.length) box.append(h('p', 'pempty', t('noSale')));
  for (const k of rest) {
    const key = `special.${k}`;
    const row = h('div', 'shelfrow sprow');
    const name = h('span', 'cname');
    name.append(h('b', '', specialName(k)), h('small', '', specialDesc(k)));
    row.append(name);
    if (shop.state(key) === 'locked') row.append(whereTag(shop, key));
    else {
      if (isNew(key)) row.append(h('span', 'ptag new', 'NEW'));
      const price = shop.price(key);
      const btn = h('button', 'buy', `${price} ${t('coins')}${t('buyOnly')}`) as HTMLButtonElement;
      const short = price - shop.money();
      btn.disabled = short > 0;
      btn.onclick = () => shop.buy(key) && refresh();
      row.append(btn);
      if (short > 0) row.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
    }
    box.append(row);
  }
  return box;
}
