/** 週の予想ランキングの称号の段（ADR-222）。top = 上位何位まで、pct = 上位何 % まで（最低 1 人）。上から最初に当てはまる段 */
export interface PredictTitle {
  key: string;
  top?: number;
  pct?: number;
}

/** 勝敗予想の決まり（shop.json の predict、ADR-222） */
export interface PredictRule {
  /** 当てたときの予想ポイントの最低と最高 */
  base: number;
  max: number;
  /** 週の予想ランキングに載るのに要る票の数 */
  minVotes?: number;
  /** 週の終わりに配る称号の段 */
  titles?: PredictTitle[];
}
