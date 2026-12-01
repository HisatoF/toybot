/** 山場と逆転の試しの規則（どれも無しなら今までどおり） */
export interface SwingRule {
  /** 比べる用: 負けている側の与える傷を 1 + rb×（耐久の割合の差）倍 */
  rb?: number;
  /** 読み勝ちの崩し: 読み負けた側は t 秒、攻撃・構え・回避ができない */
  brk?: { t: number };
  /** 終盤の場の縮み: t 秒から ramp 秒かけて、四方の壁が inset だけ内へ寄る */
  late?: { t: number; ramp: number; inset: number };
  /** 白い傷: 受けた傷の share は、delay 秒当たらずにいると毎秒 rate（上限の割合）で戻る */
  white?: { share: number; delay: number; rate: number };
}
