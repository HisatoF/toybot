/**
 * エンチャント（ADR-131）。拾ったパーツには枠が2つ（ときどき3つ）あり、コインとかけらを払うと
 * 固定していない枠が全部引き直しになる。1枠に付くのは次のどれか（同じパーツの中で同じ中身は重ならない）。
 * - 能力の強化（威力・射程・再使用待ちのどれかが statMin〜statMax の割合で伸びる）
 * - 癖の追加（癖はエンチャント込みで maxQuirks まで）
 * - 付いている癖の強化（段階上げはない）
 * 枠を固定したまま引き直すには、1枠につき「固定シール」を1つ使う（ランキングの報酬などで配る）。
 * 要らない拾い物は分解して「かけら」にする（癖1つにつき scrapPerQuirk 個）。
 * 画面に依存しない純粋な計算だけを置く（乱数は引数で受け取る）。本体とサーバーで同じものを使う（ADR-127）。
 */
import type { CraftCost, Ench, GameData, Shop } from '@toybot/types';
import type { Loot } from './loot';
import { ENCH_STATS, keyOf, ruleOf, slotsAt } from './ench';
import type { Wallet } from './wallet';

const pickOf = <T>(xs: readonly T[], r: () => number): T => xs[Math.floor(r() * xs.length) % xs.length];

/** 持っている固定シール */
export const locksOf = (w: Wallet): number => w.locks ?? 0;

/** 持っているかけら */
export const shardsOf = (w: Wallet): number => w.shards ?? 0;

/** 分解でもらえるかけらの数 */
export function scrapGain(shop: Shop, l: Loot): number {
  return ruleOf(shop).scrapPerQuirk * l.opts.length;
}

/** エンチャント1回の値段 */
export function enchantCost(shop: Shop): CraftCost {
  return ruleOf(shop).cost;
}

/** 払えるか */
export function canPay(w: Wallet, c: CraftCost): boolean {
  return w.money >= c.coins && shardsOf(w) >= c.shards;
}

/** 分解する。拾い物がなければ null（付けているかは画面とサーバーの試合の確かめで見る） */
export function scrap(w: Wallet, shop: Shop, lootId: number): Wallet | null {
  const list = w.loot ?? [];
  const l = list.find((x) => x.id === lootId);
  if (!l) return null;
  return { ...w, shards: shardsOf(w) + scrapGain(shop, l), loot: list.filter((x) => x !== l) };
}

/** 固定シール 1 枚に要るかけら（ADR-219）。決まりがなければ null（交換できない） */
export const lockCost = (shop: Shop): number | null => ruleOf(shop).lockShards ?? null;

/** かけらを固定シールと交換する（ADR-219）。足りなければ null */
export function tradeLock(w: Wallet, shop: Shop): Wallet | null {
  const c = lockCost(shop);
  if (c === null || shardsOf(w) < c) return null;
  return { ...w, shards: shardsOf(w) - c, locks: (w.locks ?? 0) + 1 };
}

/** 1枠の抽選。taken はもう付いている枠（固定した枠と、先に引いた枠） */
export function rollEnch(data: GameData, shop: Shop, l: Loot, taken: readonly Ench[], r: () => number): Ench | null {
  const rule = ruleOf(shop);
  const used = new Set(taken.map(keyOf));
  const quirks = [...l.opts, ...taken.flatMap((e) => (e.k === 'quirk' ? [e.q] : []))];
  const stats = ENCH_STATS.filter((s) => !used.has(`stat.${s}`));
  const add = quirks.length < rule.maxQuirks ? Object.keys(data.quirks ?? {}).filter((q) => !quirks.includes(q)) : [];
  const plus = quirks.filter((q) => !used.has(`plus.${q}`));
  const pool = { stat: stats.length, quirk: add.length, plus: plus.length };
  const kinds = (['stat', 'quirk', 'plus'] as const).filter((k) => rule.weights[k] > 0 && pool[k] > 0);
  if (!kinds.length) return null;
  const total = kinds.reduce((n, k) => n + rule.weights[k], 0);
  let x = r() * total;
  const kind = kinds.find((k) => (x -= rule.weights[k]) < 0) ?? kinds[kinds.length - 1]!;
  if (kind === 'quirk') return { k: 'quirk', q: pickOf(add, r) };
  if (kind === 'plus') return { k: 'plus', q: pickOf(plus, r) };
  const stat = pickOf(stats, r);
  const v = rule.statMin + (rule.statMax - rule.statMin) * r();
  return { k: 'stat', stat, v: Math.round(v * 100) / 100 };
}

/** 引き直した枠の並び。n は使える枠の数、lock は固定する枠の番号（今付いている枠の中から） */
export function rollAll(
  data: GameData,
  shop: Shop,
  l: Loot,
  n: number,
  lock: readonly number[],
  r: () => number,
): Ench[] {
  const cur = l.ench ?? [];
  const out: (Ench | null)[] = Array.from({ length: n }, (_, i) => (lock.includes(i) ? cur[i]! : null));
  for (let i = 0; i < out.length; i++) {
    if (out[i]) continue;
    out[i] = rollEnch(
      data,
      shop,
      l,
      out.filter((e): e is Ench => !!e),
      r,
    );
  }
  return out.filter((e): e is Ench => !!e);
}

/** 固定できる枠の番号か（重ならない・今付いている） */
function validLock(l: Loot, lock: readonly number[], slots: number): boolean {
  const n = Math.min(l.ench?.length ?? 0, slots);
  return lock.every((i, k) => Number.isInteger(i) && i >= 0 && i < n && lock.indexOf(i) === k) && lock.length < slots;
}

/**
 * エンチャントする（固定していない枠を全部引き直す）。league は今のリーグ（使える枠の数が決まる）。
 * できなければ null（拾い物がない・払えない・固定シールが足りない・全部固定）
 */
export function enchant(
  w: Wallet,
  shop: Shop,
  data: GameData,
  lootId: number,
  lock: readonly number[],
  league: number,
  r: () => number,
): { wallet: Wallet; ench: Ench[] } | null {
  const list = w.loot ?? [];
  const l = list.find((x) => x.id === lootId);
  const cost = enchantCost(shop);
  if (!l || !canPay(w, cost) || !validLock(l, lock, slotsAt(shop, league)) || locksOf(w) < lock.length) return null;
  const ench = rollAll(data, shop, l, slotsAt(shop, league), lock, r);
  const locks = locksOf(w) - lock.length;
  return {
    wallet: {
      ...w,
      money: w.money - cost.coins,
      shards: shardsOf(w) - cost.shards,
      ...(w.locks != null || locks ? { locks } : {}),
      loot: list.map((x) => (x === l ? { ...l, ench } : x)),
    },
    ench,
  };
}
