/**
 * 週の予想ランキングと称号（ADR-222）。週は世界大会の回と同じ区切り（cup.ts の cupOf・cupSpan）。
 * 順位は週に集めた予想ポイント、同じなら当てた数、それも同じなら票の少ない方（よく当てた方）を上にする。
 * 票が minVotes に届かない人は順位に載らない。画面に依存しない純粋な計算だけを置く。
 */
import type { PredictTitle, Shop } from '@toybot/types';
import type { Wallet } from './wallet';

/** 1 人の週の成績 */
export interface PredictRow {
  account: string;
  points: number;
  hits: number;
  votes: number;
}
/** 順位の付いた行 */
export interface PredictRank extends PredictRow {
  rank: number;
  title?: string;
}
/** 持っている称号（どの週の何か） */
export interface TitleMark {
  key: string;
  week: number;
}

/** データに決まりがないときの値 */
const MIN_VOTES = 5;

/** 順位を付ける（票の足りない人は外す）。称号の段も付ける */
export function predictRanks(shop: Shop, rows: readonly PredictRow[]): PredictRank[] {
  const min = shop.predict?.minVotes ?? MIN_VOTES;
  const list = rows
    .filter((r) => r.votes >= min)
    .sort((a, b) => b.points - a.points || b.hits - a.hits || a.votes - b.votes || (a.account < b.account ? -1 : 1));
  return list.map((r, i) => {
    const t = titleOf(shop.predict?.titles ?? [], i + 1, list.length);
    return { ...r, rank: i + 1, ...(t ? { title: t } : {}) };
  });
}

/** 順位 rank（1 から）と人数 n から称号の鍵（なければ undefined） */
export function titleOf(tiers: readonly PredictTitle[], rank: number, n: number): string | undefined {
  for (const t of tiers) {
    if (t.top != null && rank <= t.top) return t.key;
    if (t.pct != null && rank <= Math.max(1, Math.floor((n * t.pct) / 100))) return t.key;
  }
  return undefined;
}

/** その週の称号をもう持っているか（同じ週に 2 度配らない） */
export const hasWeekTitle = (w: Wallet, week: number): boolean => !!w.titles?.some((t) => t.week === week);

/** 称号を足した財布（同じ週の物があれば何もしない） */
export function grantTitle(w: Wallet, key: string, week: number): Wallet {
  if (hasWeekTitle(w, week)) return w;
  return { ...w, titles: [...(w.titles ?? []), { key, week }] };
}

/** 見せる称号: 持っている中でいちばん上の段（段の並びが上ほど上）。同じ段なら新しい週 */
export function bestTitle(shop: Shop, w: Wallet): TitleMark | undefined {
  const order = (shop.predict?.titles ?? []).map((t) => t.key);
  let best: TitleMark | undefined;
  for (const t of w.titles ?? []) {
    const i = order.indexOf(t.key);
    if (i < 0) continue;
    const b = best ? order.indexOf(best.key) : 99;
    if (i < b || (i === b && t.week > best!.week)) best = t;
  }
  return best;
}
