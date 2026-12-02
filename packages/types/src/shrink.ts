/**
 * 終盤に場が縮む（ADR-167）。t 秒から ramp 秒かけて、四方の柵が inset だけ内へ寄る。
 * 柵はマシンだけを止める（弾は越える）。無しなら場は縮まない
 */
export interface ShrinkRule {
  t: number;
  ramp: number;
  inset: number;
}
