// 対戦記録の中身: 1 フレームの状態と、試合中の出来事

/**
 * 対戦記録の1フレーム（試作の形のまま）。
 * a/b はマシンの状態の配列、そのほかは設置物・弾など。描画（render）はこれだけを見て再生する。
 * 持ち主・撃った側の番号（o・from）は、マシンの番号（0 = A、1 = B、2 = A の相棒、3 = B の相棒。偶数が A チーム）。
 */
export interface FrameRecord {
  a: unknown[];
  b: unknown[];
  /** チーム戦（2 対 2）の 3 台目から: A の相棒、B の相棒の順（a・b と同じ形）。1 対 1 の記録にはない（ADR-196） */
  x?: unknown[][];
  /** チーム戦だけ: 各マシンがいま狙っている相手の番号（マシンの番号の順） */
  tg?: number[];
  m: unknown[];
  tu: unknown[];
  bo: unknown[];
  cf: unknown[];
  pr: unknown[];
  mg: unknown[];
  /** おとり人形 [x, y, 持ち主, 残り秒数]。置いたときだけ入る */
  dc?: unknown[];
  /** 衝撃で動く障害物の今の位置（障害物の番号, x, y を、動く物の数だけ並べる）。動く物のあるステージだけ入る */
  ob?: number[];
  /** 壊れる障害物の残りの耐久の割合（障害物の番号, 0〜1 を、壊れる物の数だけ並べる。0 = 壊れた）。壊れる物のあるステージだけ入る（ADR-181） */
  hp?: number[];
}

/** 対戦中の出来事（命中・読み勝ち・発射など） */
export interface BattleEvent {
  f: number;
  from: number;
  [k: string]: unknown;
}
