/**
 * 試合の流れを読む条件（ADR-187）の線。無しなら下の既定の値で判定する。
 * - lead: 「押している」「押されている」とみなす耐久の割合の差
 * - reach: 「敵に届かない時間が続く」とみなす、射程外が続いた秒
 * - late: 「試合の後半」とみなす開始からの秒（試合の長さの中央値は約 21 秒）
 */
export interface SituRule {
  lead: number;
  reach: number;
  late: number;
}
export const SITU_DEFAULT: SituRule = { lead: 0.15, reach: 3, late: 12 };
