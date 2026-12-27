/**
 * 特殊チップ（1枚だけ付ける切り札）の画面の部品: 作戦タブの「特殊チップ」と、店の棚。
 * hisato:「既存の枠に加えて、新たに特殊チップを入れてはどうか？(hpが30％以下になった時、5秒間攻撃力が35%あがるとか)」
 *        「ゲームとしてのUXを意識して作って。副(30%)という表記はあまりにもイケてないし、
 *          その下に引き直すをパーツ単位で置くのもイケてない。」
 *        「特殊チップのところ、プロダクト全体の世界観から浮いていない？」
 *        「ミニとか何もいらなくないか。」「カプセルはなんか違う気がするのと、全部同じアイコンなので、
 *          メインの特性に応じたアイコンがついているといいのではないか。」
 * 見た目は、すでにある型に揃える（新しい絵の文法・呼び名・小道具を持ち込まない）:
 * - 札の顔 = チップごとの線の絵（render の special-looks.ts。試合中に浮かぶ絵と同じ）。色は癖の札と同じ仲間分け（攻め＝黄・守り＝青紫・速さ＝緑）
 * - 説明 = 癖の札と同じ 1 文（倍率だけ強調）
 * - 付けている 1 枚は上の札に大きく。選んでいる印は一覧と同じ青緑の縁
 * - 副（もう 1 つの効き目）には呼び名を付けない。小さい絵と名前、実際に効く倍率の 1 文で見せる（決まりの「30%」は出さない）
 * - 引く・引き直す（どちらもコイン）のは、付けている札の 1 か所だけ（一覧の札ごとには置かない）
 */
import type { Build } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { specialIconSvg } from '@toybot/render';
import { sizeName, t } from './i18n';
import { motionReduced } from './settings';
import type { ShopAccess } from './shop-access';
import { statIcon } from './stat-icons';
import { unlockTag } from './unlock-tag';
import { effFamily, effIcon, fxParts, subFx, specialDesc, specialFrame, specialName, type Fx } from './special-text';
import { h } from './dom';

/** 引いている間、絵をぱらぱら切り替える時間（ミリ秒）と、その間隔。結果がすぐ返っても、決まる前のためを作る */
const SHUFFLE_MS = 700;
const SHUFFLE_STEP = 90;
/** 「引き直す」を押してから、もう一度押すのを待つ時間（ミリ秒）。過ぎるか、ほかへ移ったら元に戻す */
const ARM_MS = 8000;
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));
/** 引いている最中のチップ（二度押しを止める） */
let rolling: string | null = null;
/** 引いた直後のチップ（描き直した札で、決まった絵をぽんと出す動きを 1 回だけ付ける） */
let landed: string | null = null;
/** 「まだ持っていない」を開いているか（null = まだ触っていない。持ち物が少ない間は開いておく） */
let laterOpen: boolean | null = null;

const all = () => Object.keys(GAME_DATA.specials ?? {});
const hasSub = () => (GAME_DATA.rules.specialSub ?? 0) > 0;

/** チップの絵（無いチップは効き目の印）。大きさは CSS で決める */
const iconOf = (key: string, fx: Fx) => specialIconSvg(key) ?? statIcon(effIcon(fx), 22);

/** 札の顔: チップごとの絵。色は効き目の仲間で分ける。読み上げには名前を使うので飾り */
function medal(key: string, fx: Fx, cls = ''): HTMLElement {
  const e = h('span', `picon spicon e-${effFamily(fx)}${cls ? ' ' + cls : ''}`);
  e.setAttribute('aria-hidden', 'true');
  e.innerHTML = iconOf(key, fx);
  return e;
}

/** 副の小さい絵。まだ引いていなければ、点線の空き枠 */
function subMedal(sub: string | undefined, cls = ''): HTMLElement {
  const sp = sub ? GAME_DATA.specials?.[sub] : undefined;
  if (sub && sp) return medal(sub, sp, `sm${cls ? ' ' + cls : ''}`);
  const e = h('span', `picon spicon sm blank${cls ? ' ' + cls : ''}`, '？');
  e.setAttribute('aria-hidden', 'true');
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

/** サイズの技（ADR-216）の「小型専用」の札。技でなければ null */
function frameTag(key: string): HTMLElement | null {
  const f = specialFrame(key);
  return f ? h('span', 'ptag', t('spFrameOnly').replace('{f}', sizeName(f))) : null;
}
/** 名前（サイズの技なら「小型専用」などを添える） */
function nameLine(key: string, cls = ''): HTMLElement {
  const b = h('b', cls, specialName(key));
  const tag = frameTag(key);
  if (tag) b.append(' ', tag);
  return b;
}
/** サイズの技には副が付かない */
const subOK = (key: string) => hasSub() && !GAME_DATA.specials?.[key]?.tech;

/** どこで手に入るかの一言（持っていない物） */
function whereTag(shop: ShopAccess, key: string): HTMLElement {
  if (shop.state(key) === 'locked' || shop.state(key) === 'reward') return unlockTag(shop, key);
  return h('span', 'ptag', `${t('spInShop')} ${shop.price(key)} ${t('coins')}`);
}

type OnPick = (key: string | undefined, sub?: string) => void;

/**
 * 札の下の段: 副（もう 1 つの効き目）。引く・引き直す（どちらもコイン）はここだけ。
 * hisato:「D-037は引いて決める　最初は無料ではない。」
 */
function subRow(key: string, onPick: OnPick, shop: ShopAccess, refresh: () => void): HTMLElement {
  const sub = shop.specialSub(key);
  const fx = sub ? subFx(key, sub) : undefined;
  const row = h('div', 'sph-sub');
  const pic = subMedal(fx ? sub : undefined);
  const tx = h('div', 'sph-tx');
  if (sub && fx) {
    tx.append(h('b', 'sph-subname', specialName(sub)), sentence(fx));
    if (landed === key) {
      pic.classList.add('land');
      tx.classList.add('reveal');
    }
  } else tx.append(h('span', 'sph-hint', t('spSubHint')));
  landed = null;

  const cost = shop.specialRollCost(key);
  const short = cost - shop.money();
  const btn = h('button', 'ghost subbtn') as HTMLButtonElement;
  // 引き直すとコインを払い、今の効き目が入れ替わる。押し間違いで失わないよう、もう一度押して確かめる
  const note = h('span', 'sph-note', t('spSwapNote'));
  note.hidden = true;
  let armed = false;
  let disarm = 0;
  const arm = (on: boolean) => {
    armed = on;
    note.hidden = !on;
    btn.classList.toggle('armed', on);
    const word = t(!sub ? 'spDraw' : on ? 'spSwap' : 'spRedraw');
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
    row.classList.add('rolling');
    // 決まるまで、ほかのチップの絵をぱらぱら切り替える（動きを減らす設定では待たない）
    const pool = all().filter((k) => k !== key);
    const calm = motionReduced();
    let n = 0;
    const spin = calm
      ? 0
      : window.setInterval(() => {
          const k = pool[n++ % pool.length];
          pic.className = `picon spicon sm e-${effFamily(GAME_DATA.specials![k])}`;
          pic.innerHTML = iconOf(k, GAME_DATA.specials![k]);
        }, SHUFFLE_STEP);
    const [got] = await Promise.all([shop.rollSpecial(key), wait(calm ? 0 : SHUFFLE_MS)]);
    window.clearInterval(spin);
    rolling = null;
    if (got) {
      landed = key;
      onPick(key, got);
    } else refresh();
  };
  row.append(pic, tx, btn, note);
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
  tx.append(nameLine(key, 'sph-name'), sentence(sp));
  // 付けた後に車体の大きさを替えると、サイズの技は効かない
  if (sp.frame && sp.frame !== b.frame) tx.append(h('small', 'why', t('spFrameOff')));
  const off = h('button', 'ghost sph-off', t('remove')) as HTMLButtonElement;
  off.onclick = () => onPick(undefined);
  main.append(medal(key, sp, 'lg'), tx, off);
  box.append(main);
  if (subOK(key)) box.append(subRow(key, onPick, shop, refresh));
  return box;
}

/**
 * 作戦タブの「特殊チップ」: 上に付けている 1 枚の札、下に持ち物（押すと付け替える）。
 * onPick(undefined) で外す。sub = そのチップに付いている副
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
    const sub = subOK(k) ? shop.specialSub(k) : undefined;
    // サイズの技（ADR-216）は、大きさの合う車体にだけ付けられる
    const fits = !sp.frame || sp.frame === b.frame;
    const btn = h('button', 'opt spitem' + (on ? ' on' : '') + (fits ? '' : ' locked')) as HTMLButtonElement;
    btn.setAttribute('aria-pressed', String(on));
    btn.disabled = !fits && !on;
    const tx = h('span', 'spi-tx');
    tx.append(nameLine(k), sentence(sp));
    // 副は、小さい絵と名前を 1 行で添える（絵だけだと、パッド・タッチでは何か分からない）
    if (subOK(k)) {
      const line = h('span', 'spi-sub' + (sub ? '' : ' none'));
      line.append(subMedal(sub), h('span', '', sub ? specialName(sub) : t('spSubNot')));
      tx.append(line);
    }
    btn.append(medal(k, sp), tx);
    const more = !subOK(k) ? '' : sub ? `、＋ ${specialName(sub)}` : `、${t('spSubNone')}`;
    btn.setAttribute('aria-label', `${specialName(k)}、${specialDesc(k)}${more}`);
    btn.onclick = () => onPick(k, sub);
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
      tx.append(nameLine(k), sentence(sp));
      row.append(medal(k, sp), tx, whereTag(shop, `special.${k}`));
      later.append(row);
    }
    out.push(later);
  }
  return out;
}

/** 作戦タブの上の札（特殊チップ）に出す中身: チップの絵・名前・副の小さい絵 */
/** 特殊チップを持っているのに、枠が空いているか */
export const specialIdle = (b: Build, shop: ShopAccess): boolean =>
  !(b.special !== undefined && GAME_DATA.specials?.[b.special]) &&
  all().some((k) => shop.state(`special.${k}`) === 'owned');

export function specialSlot(
  b: Build,
  shop: ShopAccess,
): { icon: HTMLElement; value: string; mark: HTMLElement | null } {
  const key = b.special !== undefined && GAME_DATA.specials?.[b.special] ? b.special : undefined;
  if (key === undefined) {
    const blank = h('span', 'picon spicon blank', '＋');
    blank.setAttribute('aria-hidden', 'true');
    return {
      icon: blank,
      value: t('spSlotNone'),
      mark: specialIdle(b, shop) ? h('span', 'spidle', t('spIdle')) : null,
    };
  }
  const sub = subOK(key) ? shop.specialSub(key) : undefined;
  return {
    icon: medal(key, GAME_DATA.specials![key]),
    value: specialName(key),
    mark: sub ? subMedal(sub) : null,
  };
}

/** 店の棚の「特殊チップ」: まだ持っていない物を、値段・並ぶリーグつきで並べる */
export function specialShelf(shop: ShopAccess, refresh: () => void, isNew: (key: string) => boolean): HTMLElement {
  const box = h('div', 'shelf');
  box.append(h('div', 'group', t('spShelf')), h('p', 'note', t('spShelfHelp')));
  // 今買える物を先に。まだ並ばない物は、早く並ぶ順
  const turn = (k: string) => (shop.state(`special.${k}`) === 'buy' ? -1 : shop.league(`special.${k}`));
  const rest = all()
    .filter((k) => shop.state(`special.${k}`) !== 'owned')
    .sort((a, b) => turn(a) - turn(b));
  if (!rest.length) box.append(h('p', 'pempty', t('noSale')));
  for (const k of rest) {
    const key = `special.${k}`;
    const row = h('div', 'shelfrow sprow');
    const name = h('span', 'cname');
    const sp = GAME_DATA.specials![k];
    name.append(nameLine(k), sentence(sp));
    row.append(medal(k, sp), name);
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
