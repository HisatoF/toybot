/**
 * 特殊チップ（1枚だけ付ける切り札）の画面の部品: 作戦タブの「特殊チップ」と、店の棚。
 * hisato:「既存の枠に加えて、新たに特殊チップを入れてはどうか？(hpが30％以下になった時、5秒間攻撃力が35%あがるとか)」
 *        「ゲームとしてのUXを意識して作って。副(30%)という表記はあまりにもイケてないし、
 *          その下に引き直すをパーツ単位で置くのもイケてない。」
 *        「特殊チップのところ、プロダクト全体の世界観から浮いていない？」
 * 見た目は、すでにある型に揃える（新しい絵の文法を持ち込まない）:
 * - 札の顔 = パーツ一覧と同じ「線の絵の印」（効き目の印: 威力・盾・間隔・耐久・きらめき）
 * - 説明 = 癖の札と同じ 1 文（倍率だけ強調）と色分け（攻め＝黄・守り＝青紫・速さ＝緑）
 * - 付けている 1 枚は上の札に大きく。選んでいる印は一覧と同じ青緑の縁
 * 足した物は 1 つだけ: おまけ（副）のカプセル。子ども部屋のカプセルトイとして、付けている札の半券に置く。
 * 開ける・回し直すのは、この 1 か所だけ（一覧の札ごとには置かない）。決まりの「30%」は出さず、実際に効く倍率で見せる
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, LEAGUES } from '@toybot/data';
import { leagueName, t } from './i18n';
import { motionReduced } from './settings';
import type { ShopAccess } from './shop-access';
import { statIcon } from './stat-icons';
import { effFamily, effIcon, fxParts, miniFx, miniName, specialDesc, specialName, type Fx } from './special-text';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** カプセルを振っている時間（ミリ秒）。結果がすぐ返っても、開く前のためを作る */
const SHAKE_MS = 700;
/** 「回し直す」を押してから、もう一度押すのを待つ時間（ミリ秒）。過ぎるか、ほかへ移ったら元に戻す */
const ARM_MS = 8000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** カプセルを回している最中のチップ（二度押しを止める） */
let rolling: string | null = null;
/** 開いた直後のチップ（描き直した札で、飛び出す動きを 1 回だけ付ける） */
let popped: string | null = null;
/** 「まだ持っていない」を開いているか（null = まだ触っていない。持ち物が少ない間は開いておく） */
let laterOpen: boolean | null = null;

/**
 * 付け替え・カプセルで描き直すときは、一覧の「下から現れる」動き（タブを替えたときの物）を繰り返さない。
 * 動かすのはカプセルだけにする
 */
const settle = () => document.getElementById('glist')?.classList.remove('enter');

const all = () => Object.keys(GAME_DATA.specials ?? {});
const canBonus = () => (GAME_DATA.rules.specialSub ?? 0) > 0;

/** 札の顔: 効き目の印（パーツ一覧の印と同じ形）。色は効き目の仲間で分ける。読み上げには名前を使うので飾り */
function medal(fx: Fx, cls = ''): HTMLElement {
  const e = h('span', `picon spicon e-${effFamily(fx)}${cls ? ' ' + cls : ''}`);
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = statIcon(effIcon(fx), 22);
  return e;
}

/** 説明の 1 文（癖の札と同じ言い方。倍率だけ強調する） */
function sentence(fx: Fx): HTMLElement {
  const [when, pre, n, post] = fxParts(fx);
  const p = h('p', `qtext e-${effFamily(fx)}`);
  const eff = h('span', 'qeff');
  eff.append(pre, h('b', '', n), post);
  p.append(when, eff);
  return p;
}

/** カプセル: 閉じた玉（未開封）か、開いて中のおまけの印が見えている物 */
function capsule(fx: Fx | undefined, cls = ''): HTMLElement {
  const c = h('span', `capsule ${fx ? 'open' : 'closed'}${cls ? ' ' + cls : ''}`);
  c.setAttribute('aria-hidden', 'true');
  c.append(h('i', 'cap-t'), fx ? medal(fx, 'cap-in') : h('span', 'cap-in', '?'), h('i', 'cap-b'));
  return c;
}

/** どこで手に入るかの一言（持っていない物） */
function whereTag(shop: ShopAccess, key: string): HTMLElement {
  if (shop.state(key) === 'locked') {
    const lg = LEAGUES[shop.league(key)];
    return h('span', 'ptag lock', `${lg ? leagueName(lg.key, lg.name) : ''}${t('unlockAt')}`);
  }
  return h('span', 'ptag', `${t('spInShop')} ${shop.price(key)} ${t('coins')}`);
}

type OnPick = (key: string | undefined, sub?: string) => void;

/** 札の半券: おまけのカプセル。開ける（最初の 1 回は無料）・回し直す（コイン）はここだけ */
function bonusRow(key: string, onPick: OnPick, shop: ShopAccess, refresh: () => void): HTMLElement {
  const sub = shop.specialSub(key);
  const fx = sub ? miniFx(key, sub) : undefined;
  const row = h('div', 'sph-bonus');
  const cap = capsule(fx, 'lg');
  const tx = h('div', 'sph-tx');
  tx.append(h('small', 'sph-lbl', t('spBonus')));
  if (sub && fx) {
    tx.append(h('b', 'sph-mini', miniName(sub)), sentence(fx));
    if (popped === key) {
      cap.classList.add('burst');
      tx.classList.add('reveal');
    }
  } else tx.append(h('span', 'sph-hint', t('spCapHint')));
  popped = null;

  const cost = shop.specialRollCost(key);
  const short = cost - shop.money();
  const btn = h('button', sub ? 'ghost capbtn' : 'capbtn go') as HTMLButtonElement;
  // 回し直すとコインを払い、今のおまけが入れ替わる。押し間違いで失わないよう、もう一度押して確かめる
  const note = h('span', 'sph-note', t('spCapSwapNote'));
  note.hidden = true;
  let armed = false;
  let disarm = 0;
  const arm = (on: boolean) => {
    armed = on;
    note.hidden = !on;
    btn.classList.toggle('armed', on);
    if (!sub) return void (btn.textContent = t('spCapOpen'));
    const word = t(on ? 'spCapSwap' : 'spCapSpin');
    btn.replaceChildren(word, h('i', 'coin'), String(cost));
    btn.setAttribute('aria-label', `${word} ${cost} ${t('coins')}`);
  };
  arm(false);
  btn.onblur = () => {
    window.clearTimeout(disarm);
    if (armed) arm(false);
  };
  btn.disabled = short > 0 || rolling !== null;
  btn.onclick = async () => {
    if (rolling) return;
    window.clearTimeout(disarm);
    if (sub && !armed) {
      arm(true);
      disarm = window.setTimeout(() => arm(false), ARM_MS);
      return;
    }
    arm(false);
    rolling = key;
    btn.disabled = true;
    // 閉じて振る → 結果が来たら、描き直した札で開く
    cap.classList.remove('open', 'burst');
    cap.classList.add('closed', 'shake');
    cap.querySelector('.cap-in')?.replaceWith(h('span', 'cap-in', '?'));
    row.classList.add('rolling');
    const [got] = await Promise.all([shop.rollSpecial(key), wait(motionReduced() ? 0 : SHAKE_MS)]);
    rolling = null;
    settle();
    if (got) {
      popped = key;
      onPick(key, got);
    } else refresh();
  };
  row.append(cap, tx, btn, note);
  if (short > 0) row.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
  return row;
}

/** 付けている 1 枚の札（付けていなければ、選ぶよう促す空の枠） */
function hero(b: Build, onPick: OnPick, shop: ShopAccess, refresh: () => void): HTMLElement {
  const key = b.special;
  const sp = key !== undefined ? GAME_DATA.specials?.[key] : undefined;
  if (key === undefined || !sp) {
    const box = h('div', 'sphero empty');
    box.append(h('b', '', t('spEmpty')), h('small', '', t('spEmptyHelp')));
    return box;
  }
  const box = h('div', 'sphero');
  const main = h('div', 'sph-main');
  const tx = h('div', 'sph-tx');
  tx.append(h('b', 'sph-name', specialName(key)), sentence(sp));
  const off = h('button', 'ghost sph-off', t('remove')) as HTMLButtonElement;
  off.onclick = () => {
    settle();
    onPick(undefined);
  };
  main.append(medal(sp, 'lg'), tx, off);
  box.append(main);
  if (canBonus()) box.append(bonusRow(key, onPick, shop, refresh));
  return box;
}

/**
 * 作戦タブの「特殊チップ」: 上に付けている 1 枚の札、下に持ち物（押すと付け替える）。
 * onPick(undefined) で外す。sub = そのチップに付いているおまけ
 */
export function specialPanel(
  b: Build,
  onPick: OnPick,
  shop: ShopAccess,
  refresh: () => void = () => {},
): HTMLElement[] {
  const keys = all();
  if (!keys.length) return [];
  const owned = keys.filter((k) => shop.state(`special.${k}`) === 'owned');
  const rest = keys.filter((k) => !owned.includes(k));
  const out: HTMLElement[] = [hero(b, onPick, shop, refresh)];

  const head = h('div', 'group sphead');
  head.append(h('span', '', t('spOwned')), h('span', 'count', `${owned.length} / ${keys.length}`));
  out.push(head);
  for (const k of owned) {
    const on = b.special === k;
    const sp = GAME_DATA.specials![k];
    const sub = canBonus() ? shop.specialSub(k) : undefined;
    const btn = h('button', 'opt spitem' + (on ? ' on' : '')) as HTMLButtonElement;
    btn.setAttribute('aria-pressed', String(on));
    const tx = h('span', 'spi-tx');
    tx.append(h('b', '', specialName(k)), sentence(sp));
    btn.append(medal(sp), tx);
    if (canBonus()) {
      const c = capsule(sub ? miniFx(k, sub) : undefined, 'sm');
      c.title = sub ? `${t('spBonus')}: ${miniName(sub)}` : t('spCapNew');
      btn.append(c);
    }
    const bonus = !canBonus() ? '' : sub ? `、${t('spBonus')} ${miniName(sub)}` : `、${t('spCapNew')}`;
    btn.setAttribute('aria-label', `${specialName(k)}、${specialDesc(k)}${bonus}`);
    btn.onclick = () => {
      settle();
      onPick(k, sub);
    };
    out.push(btn);
  }

  if (rest.length) {
    const later = h('details', 'later splater') as HTMLDetailsElement;
    later.open = laterOpen ?? owned.length < 4;
    later.ontoggle = () => (laterOpen = later.open);
    const sum = h('summary');
    sum.append(h('span', '', t('spLater')), h('span', 'count', String(rest.length)));
    later.append(sum);
    // 店に並んでいる物を先に、これから並ぶ物を後に
    const buyable = (k: string) => (shop.state(`special.${k}`) === 'locked' ? 1 : 0);
    for (const k of [...rest].sort((x, y) => buyable(x) - buyable(y))) {
      const sp = GAME_DATA.specials![k];
      const row = h('div', 'opt spitem locked');
      const tx = h('span', 'spi-tx');
      tx.append(h('b', '', specialName(k)), sentence(sp));
      row.append(medal(sp), tx, whereTag(shop, `special.${k}`));
      later.append(row);
    }
    out.push(later);
  }
  return out;
}

/** 作戦タブの上の札（特殊チップ）に出す中身: 効き目の印・名前・おまけのカプセルの印 */
export function specialSlot(
  b: Build,
  shop: ShopAccess,
): { icon: HTMLElement; value: string; mark: HTMLElement | null } {
  const key = b.special !== undefined && GAME_DATA.specials?.[b.special] ? b.special : undefined;
  if (key === undefined) {
    const blank = h('span', 'picon spicon blank', '＋');
    blank.setAttribute('aria-hidden', 'true');
    return { icon: blank, value: t('spSlotNone'), mark: null };
  }
  const sub = canBonus() ? shop.specialSub(key) : undefined;
  return {
    icon: medal(GAME_DATA.specials![key]),
    value: specialName(key),
    mark: canBonus() ? capsule(sub ? miniFx(key, sub) : undefined, 'sm') : null,
  };
}

/** 店の棚の「特殊チップ」: まだ持っていない物を、値段・並ぶリーグつきで並べる */
export function specialShelf(shop: ShopAccess, refresh: () => void, isNew: (key: string) => boolean): HTMLElement {
  const box = h('div', 'shelf');
  box.append(h('div', 'group', t('spShelf')), h('p', 'note', t('spShelfHelp')));
  const rest = all().filter((k) => shop.state(`special.${k}`) !== 'owned');
  if (!rest.length) box.append(h('p', 'pempty', t('noSale')));
  for (const k of rest) {
    const key = `special.${k}`;
    const row = h('div', 'shelfrow sprow');
    const name = h('span', 'cname');
    const sp = GAME_DATA.specials![k];
    name.append(h('b', '', specialName(k)), sentence(sp));
    row.append(medal(sp), name);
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
