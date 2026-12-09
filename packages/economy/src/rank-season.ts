/**
 * ランクマッチの季節と勲章（ADR-221）。季節は世界大会の週（cup.ts の cupOf）を weeks 週ずつまとめた番号。
 * 季節の間に自分で遊んだ試合の数と最高レートを数え、季節が変わったときに勲章を 1 度だけ渡す（見た目だけ。強さには関わらない）。
 * 時刻は引数で受け取る（ここでは時計を読まない）。
 */
import type { RankSeasonRule, Shop } from '@toybot/types';
import { titleOf } from './predict-week';
import type { Wallet } from './wallet';

/** 季節の成績（サーバーの Rank に持つ） */
export interface SeasonStat {
  id: number;
  games: number;
  peak: number;
}
export type SeasonMedal = RankSeasonRule['tiers'][number]['medal'];

/** データに決まりがないときの値 */
const DEFAULT: RankSeasonRule = {
  weeks: 4,
  minGames: 10,
  tiers: [
    { medal: 'gold', rating: 1300 },
    { medal: 'silver', rating: 1150 },
    { medal: 'bronze', rating: 1050 },
  ],
};
export const seasonRule = (shop: Shop): RankSeasonRule => shop.rankSeason ?? DEFAULT;

/** 世界大会の週の番号（1 から）が入る季節の番号（1 から） */
export const seasonOf = (rule: RankSeasonRule, week: number): number => Math.floor((week - 1) / rule.weeks) + 1;
/** 季節の最初と最後の週 */
export const seasonWeeks = (rule: RankSeasonRule, id: number): { first: number; last: number } => ({
  first: (id - 1) * rule.weeks + 1,
  last: id * rule.weeks,
});

/** 1 試合したあとの季節の成績（季節が変わっていたら数え直す） */
export function seasonStep(prev: SeasonStat | undefined, id: number, rating: number): SeasonStat {
  const s = prev && prev.id === id ? prev : { id, games: 0, peak: 0 };
  return { id, games: s.games + 1, peak: Math.max(s.peak, rating) };
}

/** その成績でもらえる勲章（試合が足りない・レートが届かないなら undefined） */
export function seasonMedal(rule: RankSeasonRule, s: SeasonStat | undefined): SeasonMedal | undefined {
  if (!s || s.games < rule.minGames) return undefined;
  return rule.tiers.find((t) => s.peak >= t.rating)?.medal;
}

/** 季節の順位（1 から）と飾り。minGames 試合以上した人を、最高レート → 試合の多さ → 名前の順で並べる */
export function seasonPlaces(
  rule: RankSeasonRule,
  rows: readonly { account: string; stat: SeasonStat }[],
): Map<string, { place: number; ribbon?: string }> {
  const list = rows
    .filter((r) => r.stat.games >= rule.minGames)
    .sort((a, b) => b.stat.peak - a.stat.peak || b.stat.games - a.stat.games || (a.account < b.account ? -1 : 1));
  const out = new Map<string, { place: number; ribbon?: string }>();
  list.forEach((r, i) => {
    const ribbon = titleOf(rule.places ?? [], i + 1, list.length);
    out.set(r.account, { place: i + 1, ...(ribbon ? { ribbon } : {}) });
  });
  return out;
}

/**
 * 終わった季節の勲章を財布に入れる。now の季節より前の成績だけを締める（同じ季節に 2 度は入れない）。
 * stat は締めたら undefined を返す（次の試合から新しい季節を数える）
 */
export function closeSeason(
  w: Wallet,
  rule: RankSeasonRule,
  stat: SeasonStat | undefined,
  now: number,
  standing?: { place: number; ribbon?: string },
): { wallet: Wallet; stat: SeasonStat | undefined; medal?: SeasonMedal } {
  if (!stat || stat.id >= now) return { wallet: w, stat };
  const medal = seasonMedal(rule, stat);
  const ribbon = standing?.ribbon;
  if ((!medal && !ribbon) || w.rankMedals?.some((m) => m.season === stat.id)) return { wallet: w, stat: undefined };
  const entry = {
    season: stat.id,
    peak: stat.peak,
    ...(medal ? { medal } : {}),
    ...(standing ? { place: standing.place } : {}),
    ...(ribbon ? { ribbon } : {}),
  };
  return {
    wallet: { ...w, rankMedals: [...(w.rankMedals ?? []), entry] },
    stat: undefined,
    ...(medal ? { medal } : {}),
  };
}
