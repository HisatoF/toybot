/**
 * 動きの緩急（ADR-175）。間合いを測ってじりじり動き、撃てるようになったら一気に詰める。無しなら今までどおり。
 * - creep: 主武器の再使用待ちが cdMin 秒より長く残っている間は、作戦の移動の速さをこの倍にする（構え直す間）
 * - rush: 主武器が撃てるのに届かない間は、作戦の移動の速さをこの倍にする（一気に詰める）
 */
export interface PaceRule {
  creep: number;
  cdMin: number;
  rush: number;
}
