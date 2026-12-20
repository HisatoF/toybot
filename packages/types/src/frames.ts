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
  /**
   * 装備の再使用待ち（ADR-197）。マシンの番号の順に 4 つずつ: 主武器・サブ武器・装置・防御（盾の張り直し）。
   * 0.1 秒刻みの整数（切り上げ。0 = 使える）。0.45.0 より前の記録にはない
   */
  cd?: number[];
  m: unknown[];
  tu: unknown[];
  /**
   * ボム [x, y, 持ち主, 残り秒数, 半径, 空から, 追う]。山なりに飛ぶ弾（主武器の砲撃・投げ込む爆弾、ADR-208）は、
   * 後ろに 投げた所 x, y・落ちるまでの秒数・弾の姿（0 = 砲弾、1 = 火を残す壺、2 = クラスター爆弾、3 = その子爆弾。ADR-209）が付く
   */
  bo: unknown[];
  cf: unknown[];
  pr: unknown[];
  mg: unknown[];
  /** 燃える地面 [x, y, 持ち主, 残り秒数, 半径]。燃えている間だけ入る（ADR-208） */
  fr?: unknown[];
  /** ぬかるみ [x, y, 持ち主, 残り秒数, 半径]。置いている間だけ入る（ADR-218） */
  md?: unknown[];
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
  /** ジャスト防御の種類。古い記録の read には無い。 */
  just?: 'guard' | 'dodge';
  [k: string]: unknown;
}

/**
 * 自分の攻撃が止められた内訳（試合の振り返り「なぜ通らなかったか」、ADR-237）。
 * 対戦の結果は変えず、エンジンが数えるだけ。撃った側のマシンに 1 つずつ持つ。
 * - shot: 撃った弾・振った腕・光線の行方の数（hit = 当たり、dodge = 回避でかわされた、range = 届かずに消えた、
 *   out = 場の外へ出た、wall = 障害物に当たった、prop = チャフ・磁石ブイ・おとり人形に止められた、air = 浮いた相手の下を抜けた、aim = 狙いがそれた）
 * - cut: 当たったのに減らされた傷（guard = 相手の構え、armor = 相手の装甲）
 * - idle: 主武器が撃てる状態なのに撃てなかった秒数（far = 射程の外、turn = 砲の向き直り・発射角の外、los = 見通しがない）
 */
export type StopShot = 'hit' | 'dodge' | 'range' | 'out' | 'wall' | 'prop' | 'air' | 'aim';
export type StopIdle = 'far' | 'turn' | 'los';
export interface StopTally {
  shot: Partial<Record<StopShot, number>>;
  cut: { guard: number; armor: number };
  idle: Partial<Record<StopIdle, number>>;
}
