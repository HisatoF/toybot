/**
 * エンチャント（ADR-131）の札。拾ったパーツの札の下に出す。
 * - 枠を絵の札で並べる（最初は0、リーグの進みで1つずつ開き最大3つ。開いていない枠は錠前と開くリーグ）。中身は印と大きな数字か癖の名前だけ（文字を読ませない）
 * - かけると固定していない枠が全部引き直しになる。枠の錠前を押すと固定シールを使って残す
 * - 払う額はコイン・かけら・印の記号と数だけ。分解は2回押しで確かめる
 * 計算は @toybot/economy（サーバーと同じ）。オンラインでは抽選をサーバーが決める。
 */
import { GAME_DATA, LEAGUES, SHOP } from '@toybot/data';
import { canPay, enchantCost, equipLoot, maxSlots, scrapGain, wearing, type Loot } from '@toybot/economy';
import { heldByOthers, machines } from './machines';
import type { Build, Ench } from '@toybot/types';
import type { ShopAccess } from './shop-access';
import { leagueName, quirkText, t, type UiKey } from './i18n';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

/** 札を描く側（武装の一覧） */
export interface EnchantHost {
  readonly build: Build;
  readonly shop: ShopAccess;
  set(patch: Partial<Build>): void;
  render(): void;
}

/** 開いている拾い物と、固定する枠（描き直しても保つ） */
let open: { id: number; lock: number[] } | null = null;
/** 分解を1回押した拾い物（もう1回で分解） */
let scrapArmed: number | null = null;
/** 頼んでいる最中か・直前に引き直した枠（光らせる）・断られた理由 */
let busy = false;
let fresh: { id: number; at: number[] } | null = null;
let note: { id: number; key: UiKey } | null = null;

const SHARD = '◆';
const COIN = '●';
const LOCK = '🔒';
const STAT_ICON: Record<string, string> = { dmg: '💥', range: '🎯', cd: '⏱' };
const STAT_KEY: Record<string, UiKey> = { dmg: 'dmgK', range: 'rangeK', cd: 'cdK' };
/** 伸びる割合の表示。間隔は短くなるので −、ほかは + */
const pct = (e: { stat: string; v: number }) => `${e.stat === 'cd' ? '−' : '+'}${Math.round(e.v * 100)}%`;

/** かけらの数の小さな札 */
export function shardBadge(n: number): HTMLElement {
  const e = h('span', 'shards');
  e.append(h('i', '', SHARD), String(n));
  e.title = t('shards');
  return e;
}

/** 固定シールの数の小さな札 */
export function lockBadge(n: number): HTMLElement {
  const e = h('span', 'locks');
  e.append(h('i', '', LOCK), String(n));
  e.title = t('locks');
  return e;
}

/** エンチャント1枠の短い札（拾い物の札の上に並べる） */
export function enchTag(e: Ench): HTMLElement {
  if (e.k === 'stat') return h('span', 'ptag ench', `${STAT_ICON[e.stat]}${pct(e)}`);
  if (e.k === 'quirk') return h('span', 'ptag quirk', `+${quirkText(e.q)[0]}`);
  return h('span', 'ptag ench', `▲${quirkText(e.q)[0]}`);
}

/** エンチャントで足した癖（化ける組の判定に入れる） */
export const addedQuirks = (l: Loot): string[] => (l.ench ?? []).flatMap((e) => (e.k === 'quirk' ? [e.q] : []));

/** エンチャントが使う出力（rules.ench.useOutput のときだけ） */
export function enchOutput(l: Loot): number {
  const ro = GAME_DATA.rules.ench;
  if (!ro?.useOutput) return 0;
  return (l.ench ?? []).reduce((n, e) => n + (e.k === 'quirk' ? (GAME_DATA.quirks?.[e.q]?.o ?? 0) : ro.o), 0);
}

/** かけらを固定シールと交換するボタン（ADR-219）: 「◆30 → 🔒+1」。足りなければ押せない */
function lockTrade(g: EnchantHost, cost: number): HTMLButtonElement {
  const b = h('button', 'ghost etrade') as HTMLButtonElement;
  const c = h('span', 'cs' + (g.shop.shards() < cost ? ' bad' : ''));
  c.append(h('i', '', SHARD), String(cost));
  const e = h('span', 'ecost');
  e.append(c, '→', h('span', 'cl', `${LOCK}+1`));
  b.append(e);
  b.title = t('lockTradeHint');
  b.setAttribute('aria-label', t('lockTradeHint'));
  b.disabled = g.shop.shards() < cost;
  b.onclick = () => {
    if (g.shop.tradeLock()) g.render();
  };
  return b;
}

/** 払う額の札（足りない方は赤） */
function costTag(g: EnchantHost, locks: number): HTMLElement {
  const c = enchantCost(SHOP);
  const e = h('span', 'ecost');
  const add = (cls: string, icon: string, n: number, have: number) => {
    const s = h('span', cls + (have < n ? ' bad' : ''));
    s.append(h('i', '', icon), String(n));
    e.append(s);
  };
  add('cc', COIN, c.coins, g.shop.money());
  add('cs', SHARD, c.shards, g.shop.shards());
  if (locks) add('cl', LOCK, locks, g.shop.locks());
  return e;
}

/** 拾い物の札の下に出す行（エンチャントの開閉・分解）と、開いていればエンチャントの札 */
export function enchantRows(g: EnchantHost, l: Loot): HTMLElement[] {
  const row = h('div', 'lootrow');
  const isOpen = open?.id === l.id;
  const en = h('button', 'ebtn' + (isOpen ? ' on' : ''), t('enchant')) as HTMLButtonElement;
  en.onclick = () => {
    open = isOpen ? null : { id: l.id, lock: [] };
    scrapArmed = null;
    note = null;
    g.render();
  };
  // 控えのマシンが付けている物も分解させない（そのマシンが組めなくなる、ADR-198）
  const held = heldByOthers(machines(), l, g.shop.loot());
  const worn = wearing(g.build, l) || held;
  const armed = scrapArmed === l.id;
  const sc = h('button', 'sbtn' + (armed ? ' armed' : '')) as HTMLButtonElement;
  sc.append(`${t(armed ? 'scrapSure' : 'scrap')} → `, shardBadge(scrapGain(SHOP, l)));
  sc.disabled = worn;
  if (worn) sc.title = t(held ? 'machHeld' : 'wornNoScrap');
  sc.onclick = () => {
    if (!armed) {
      scrapArmed = l.id;
      return g.render();
    }
    scrapArmed = null;
    if (open?.id === l.id) open = null;
    if (g.shop.scrap(l.id)) g.render();
  };
  row.append(en, sc);
  return isOpen ? [row, panel(g, l)] : [row];
}

/** 枠1つの札。中身の印と数字（または癖の名前）、固定の錠前 */
function slotCard(g: EnchantHost, l: Loot, i: number): HTMLElement {
  const e = l.ench?.[i];
  const st = open!;
  const locked = st.lock.includes(i);
  const isNew = fresh?.id === l.id && fresh.at.includes(i);
  const c = h('div', 'eslot' + (e ? ` k-${e.k}` : ' empty') + (locked ? ' locked' : '') + (isNew ? ' new' : ''));
  if (!e) {
    c.append(h('b', 'big', '？'));
    return c;
  }
  if (e.k === 'stat') {
    c.append(h('span', 'icon', STAT_ICON[e.stat]), h('b', 'big', pct(e)), h('small', '', t(STAT_KEY[e.stat])));
  } else {
    c.append(
      h('span', 'icon', e.k === 'quirk' ? '＋' : '▲'),
      h('b', '', quirkText(e.q)[0]),
      h('small', '', t(e.k === 'quirk' ? 'enchQuirk' : 'enchPlus')),
    );
    c.title = quirkText(e.q)[1];
  }
  const lk = h('button', 'elock' + (locked ? ' on' : ''), LOCK) as HTMLButtonElement;
  lk.title = t('lockHint');
  // 全部は固定できない。印が足りなければ新しく固定できない
  const n = st.lock.length;
  lk.disabled = !locked && (n + 1 >= g.shop.enchSlots() || n + 1 > g.shop.locks());
  lk.onclick = () => {
    open = { id: l.id, lock: locked ? st.lock.filter((x) => x !== i) : [...st.lock, i].sort() };
    g.render();
  };
  c.append(lk);
  return c;
}

function panel(g: EnchantHost, l: Loot): HTMLElement {
  const st = open!;
  const box = h('div', 'enchant');
  const usable = g.shop.enchSlots();
  const slots = h('div', 'eslots n' + maxSlots(SHOP));
  for (let i = 0; i < usable; i++) slots.append(slotCard(g, l, i));
  // まだ開いていない枠は錠前と、開くリーグの名前だけ見せる（進みで開く、ADR-131）
  for (let i = usable; i < maxSlots(SHOP); i++) {
    const at = LEAGUES[SHOP.craft?.slotLeagues[i] ?? 0];
    const c = h('div', 'eslot closed');
    c.append(
      h('span', 'icon', LOCK),
      h('b', 'lg', at ? leagueName(at.key, at.name) : ''),
      h('small', '', t('slotOpens')),
    );
    slots.append(c);
  }
  if (fresh?.id === l.id) fresh = null; // 光らせるのは引き直した直後の1回だけ
  const head = h('div', 'ehead');
  head.append(h('span', '', t('rerollHint')), lockBadge(g.shop.locks()));
  const lc = g.shop.lockCost();
  if (lc !== null) head.append(lockTrade(g, lc));
  box.append(slots, head);

  const foot = h('div', 'efoot');
  const cost = enchantCost(SHOP);
  const money = g.shop.money(),
    have = g.shop.shards();
  const go = h('button', 'buy' + (busy ? ' busy' : '')) as HTMLButtonElement;
  go.append(t('enchantGo'), ' ', costTag(g, st.lock.length));
  const pay = canPay({ money, owned: [], shards: have }, cost) && g.shop.locks() >= st.lock.length;
  go.disabled = busy || !pay || usable === 0;
  go.onclick = async () => {
    if (busy) return;
    const worn = wearing(g.build, l);
    busy = true;
    note = null;
    g.render();
    const ench = await g.shop.enchant(l.id, st.lock);
    busy = false;
    if (!ench) {
      note = { id: l.id, key: 'needOnline' };
      return g.render();
    }
    const now = g.shop.loot().find((x) => x.id === l.id);
    fresh = { id: l.id, at: ench.map((_, i) => i).filter((i) => !st.lock.includes(i)) };
    open = { id: l.id, lock: [] };
    // 付けている拾い物なら、構成のエンチャントも新しいものにする
    if (worn && now) g.set(equipLoot(g.build, now));
    else g.render();
  };
  foot.append(go);
  const why =
    note?.id === l.id
      ? t(note.key)
      : money < cost.coins
        ? `${t('short')}${cost.coins - money} ${t('coins')}`
        : have < cost.shards
          ? `${t('shortShards')}${cost.shards - have}`
          : g.shop.locks() < st.lock.length
            ? t('shortLocks')
            : '';
  if (why) foot.append(h('span', 'why', why));
  box.append(foot);
  return box;
}
