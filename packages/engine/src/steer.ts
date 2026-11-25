// 速度の決め方（ADR-115）：狙う速度へ、脚ごとの加速の癖（legs.acc）で近づける
import type { Machine } from './state';
import type { World } from './world';

/**
 * 狙う速度 (tx, ty) に向けて me の速度を1フレーム分進める。
 * 回避・踏み込み・跳躍（burst）は一気に。それ以外は慣性で加速・減速する。
 * 加速の速さは rules.motion.accel × 脚の acc（小さいほど重く滑り、大きいほどきびきび切り返す）。
 */
export function steer(ctx: World, me: Machine, tx: number, ty: number, burst: boolean): void {
  if (burst) {
    me.vx = tx;
    me.vy = ty;
    return;
  }
  const k = 1 - Math.exp(-ctx.motion.accel * (me.s.p.legs.acc ?? 1) * ctx.dt);
  me.vx += (tx - me.vx) * k;
  me.vy += (ty - me.vy) * k;
}
