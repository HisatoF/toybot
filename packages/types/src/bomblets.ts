/**
 * ばらまく子爆弾（クラスター爆弾、ADR-209）: 爆弾が爆発した所から、n 個の子爆弾が輪（半径 ring）に散らばり、
 * delay 秒後にそれぞれ爆発する。子爆弾 1 個の爆発の半径は radius、傷は元の爆発の k 倍。
 * hisato:「クラスター爆弾は追加」
 */
export interface BombletSpec {
  n: number;
  ring: number;
  delay: number;
  radius: number;
  k: number;
}
