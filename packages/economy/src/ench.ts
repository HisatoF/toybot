/**
 * エンチャントの枠の決まり（ADR-131）。拾い物（loot）とエンチャントの操作（craft）の両方から使う小さな部品。
 * 画面に依存しない純粋な計算だけを置く。
 */
import type { CraftRule, Ench, EnchStat, GameData, Shop } from '@toybot/types';

/** 枠を持つ物（拾い物） */
export interface Slotted {
  opts: readonly string[];
}

/** 決まりがないデータ（古い保存・テスト）の値 */
export const DEFAULT_CRAFT: CraftRule = {
  scrapPerQuirk: 1,
  slotLeagues: [2, 4, 6],
  cost: { coins: 150, shards: 2 },
  weights: { stat: 2, quirk: 1, plus: 1 },
  statMin: 0.05,
  statMax: 0.15,
  maxQuirks: 3,
};
export const ENCH_STATS: readonly EnchStat[] = ['dmg', 'range', 'cd'];

export const ruleOf = (shop: Shop): CraftRule => shop.craft ?? DEFAULT_CRAFT;
/** 今のリーグで使える枠の数（進みで開く。どの拾い物も同じ） */
export function slotsAt(shop: Shop, league: number): number {
  return ruleOf(shop).slotLeagues.filter((x) => x <= league).length;
}

/** いちばん進んだときの枠の数 */
export const maxSlots = (shop: Shop): number => ruleOf(shop).slotLeagues.length;

/** 次の枠が開くリーグ（全部開いていれば null） */
export function nextSlotLeague(shop: Shop, league: number): number | null {
  return ruleOf(shop).slotLeagues.find((x) => x > league) ?? null;
}

/** 枠の中身を比べる鍵（同じ中身が重ならないように） */
export const keyOf = (e: Ench): string => (e.k === 'stat' ? `stat.${e.stat}` : `${e.k}.${e.q}`);

/** 保存から読んだエンチャントの並びを確かめる（その拾い物に付き得る形だけ残す） */
export function sanitizeEnch(x: unknown, data: GameData, shop: Shop, l: Slotted): Ench[] {
  if (!Array.isArray(x)) return [];
  const rule = ruleOf(shop);
  const out: Ench[] = [];
  for (const raw of x.slice(0, maxSlots(shop))) {
    const e = raw as Partial<Record<string, unknown>> | null;
    if (!e || typeof e !== 'object') continue;
    const quirks = [...l.opts, ...out.flatMap((o) => (o.k === 'quirk' ? [o.q] : []))];
    let ok: Ench | null = null;
    if (e.k === 'stat' && ENCH_STATS.includes(e.stat as EnchStat) && typeof e.v === 'number')
      ok =
        e.v >= rule.statMin - 1e-9 && e.v <= rule.statMax + 1e-9
          ? { k: 'stat', stat: e.stat as EnchStat, v: e.v }
          : null;
    else if (e.k === 'quirk' && typeof e.q === 'string' && data.quirks?.[e.q] && !quirks.includes(e.q))
      ok = quirks.length < rule.maxQuirks ? { k: 'quirk', q: e.q } : null;
    else if (e.k === 'plus' && typeof e.q === 'string' && quirks.includes(e.q)) ok = { k: 'plus', q: e.q };
    if (ok && !out.some((o) => keyOf(o) === keyOf(ok))) out.push(ok);
  }
  return out;
}

/** 2つのエンチャントの並びが同じか（どちらもなしも同じ） */
export function sameEnch(a: readonly Ench[] | undefined, b: readonly Ench[] | undefined): boolean {
  return JSON.stringify(a?.length ? a : null) === JSON.stringify(b?.length ? b : null);
}
