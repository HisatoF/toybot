/**
 * 向きと背後（ADR-169）。マシンは砲の向き（face）を持ち、大きさごとの旋回の速さ（frames の turn、度/秒）でしか相手へ向き直れない。
 * - 主武器は、向きが相手から arc 度の内にあるときだけ撃てる（溜め終わりの一発は溜め始めに向いた所へ撃つ）
 * - 当たった向きで傷が変わる: 向きから見て sideDeg 度を超えると横（side 倍）、backDeg 度を超えると背後（back 倍）
 * 速い S が遅い L の周りを回ると、L は向き直るのが追いつかず、横や背後を撃たれる。山なり・曲がる・はね返る弾は横から入りやすい。
 * hisato:「向きによるダメージ変動は良いね。三すくみで倍率考慮などはいらない」。無しなら向きはなく、今までどおり
 */
export interface FacingRule {
  side: number;
  back: number;
  arc: number;
  sideDeg: number;
  backDeg: number;
}
