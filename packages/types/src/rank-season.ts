/**
 * ランクマッチの季節（ADR-221）。weeks 週（世界大会の週と同じ区切り）で 1 季節。
 * 季節の間に自分で minGames 試合以上した人を季節の最高レートで並べ、順位だけで勲章と飾りを渡す（レートのしきい値は使わない）。
 * tiers・places は上から順に見て、最初に当てはまる段。top = 何位まで、pct = 上位何 % まで（最低 1 人）
 */
export interface RankSeasonRule {
  weeks: number;
  minGames: number;
  tiers: { medal: 'gold' | 'silver' | 'bronze'; top?: number; pct?: number }[];
  /** 季節の順位の飾り（ADR-221）。勲章より上の、ひと握りの順位に付ける */
  places?: { key: string; top?: number; pct?: number }[];
}
