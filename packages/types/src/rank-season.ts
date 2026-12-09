/**
 * ランクマッチの季節（ADR-221）。weeks 週（世界大会の週と同じ区切り）で 1 季節。
 * 季節の間に自分で minGames 試合以上した人に、季節の最高レートで勲章を渡す（tiers は上から順に、rating 以上なら その medal）
 */
export interface RankSeasonRule {
  weeks: number;
  minGames: number;
  tiers: { medal: 'gold' | 'silver' | 'bronze'; rating: number }[];
  /**
   * 季節の順位の飾り（ADR-221）。季節の最高レートで、minGames 試合以上した人を並べた順位。
   * top = 何位まで、pct = 上位何 % まで（最低 1 人）。上から最初に当てはまる段
   */
  places?: { key: string; top?: number; pct?: number }[];
}
