/**
 * ランクマッチの季節と勲章（ADR-221）。季節は世界大会の週（cup.ts の cupOf）を weeks 週ずつまとめた番号。
 * 季節の間に自分で遊んだ試合の数と最高レートを数え、季節が変わったときに、その順位で勲章と飾りを 1 度だけ渡す
 * （順位だけで決める。レートのしきい値は使わない。見た目だけで強さには関わらない）。
 * 時刻は引数で受け取る（ここでは時計を読まない）。
 */
import type { RankSeasonRule, Shop } from '@toybot/types';
import { seasonLooks } from './looks';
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
    { medal: 'gold', top: 1 },
    { medal: 'silver', top: 2 },
    { medal: 'bronze', top: 3 },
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

/** 季節の順位 place（1 から）と、順位に載っている人数 n でもらえる勲章（届かなければ undefined） */
export function seasonMedal(rule: RankSeasonRule, place: number, n: number): SeasonMedal | undefined {
  return titleOf(
    rule.tiers.map((t) => ({ ...t, key: t.medal })),
    place,
    n,
  ) as SeasonMedal | undefined;
}

/** 季節の順位（1 から）・勲章・飾り。minGames 試合以上した人を、最高レート → 試合の多さ → 名前の順で並べる */
export interface SeasonStanding {
  place: number;
  medal?: SeasonMedal;
  ribbon?: string;
}
export function seasonPlaces(
  rule: RankSeasonRule,
  rows: readonly { account: string; stat: SeasonStat }[],
): Map<string, SeasonStanding> {
  const list = rows
    .filter((r) => r.stat.games >= rule.minGames)
    .sort((a, b) => b.stat.peak - a.stat.peak || b.stat.games - a.stat.games || (a.account < b.account ? -1 : 1));
  const out = new Map<string, SeasonStanding>();
  list.forEach((r, i) => {
    const medal = seasonMedal(rule, i + 1, list.length);
    // 勲章のある順位には飾りを重ねない（報酬は 1 段に 1 つ）
    const ribbon = medal ? undefined : titleOf(rule.places ?? [], i + 1, list.length);
    out.set(r.account, { place: i + 1, ...(medal ? { medal } : {}), ...(ribbon ? { ribbon } : {}) });
  });
  return out;
}

/**
 * 終わった季節の勲章と飾り（seasonPlaces で決めた standing）を財布に入れる。now の季節より前の成績だけを締める（同じ季節に 2 度は入れない）。
 * shop を渡すと、その順位でもらえる見た目の限定品（shop.looks の rank、ADR-277）も持ち物に足す（looks で返す）。
 * stat は締めたら undefined を返す（次の試合から新しい季節を数える）
 */
export function closeSeason(
  w: Wallet,
  stat: SeasonStat | undefined,
  now: number,
  standing?: SeasonStanding,
  shop?: Shop,
): { wallet: Wallet; stat: SeasonStat | undefined; medal?: SeasonMedal; looks?: string[] } {
  if (!stat || stat.id >= now) return { wallet: w, stat };
  const medal = standing?.medal;
  const ribbon = standing?.ribbon;
  const looks = standing && shop ? seasonLooks(w, shop, standing.place) : [];
  if ((!medal && !ribbon && !looks.length) || w.rankMedals?.some((m) => m.season === stat.id))
    return { wallet: w, stat: undefined };
  const entry = {
    season: stat.id,
    peak: stat.peak,
    ...(medal ? { medal } : {}),
    ...(standing ? { place: standing.place } : {}),
    ...(ribbon ? { ribbon } : {}),
  };
  return {
    wallet: {
      ...w,
      ...(looks.length ? { owned: [...w.owned, ...looks] } : {}),
      ...(medal || ribbon ? { rankMedals: [...(w.rankMedals ?? []), entry] } : {}),
    },
    stat: undefined,
    ...(medal ? { medal } : {}),
    ...(looks.length ? { looks } : {}),
  };
}
