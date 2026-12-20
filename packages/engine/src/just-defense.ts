import { blastShadow } from './geometry';
import type { Machine } from './state';
import type { World } from './world';

/** AI が構える時機と成功する時間幅は同じ。30 分の 1 秒の積み重ねによる境界の誤差を除く。 */
export function justInTime(ctx: World, elapsed: number): boolean {
  return elapsed >= -1e-9 && elapsed <= ctx.readThreat.dodgeAt + 1e-9;
}

/** 溜め攻撃を回避の移動で外した場合も、回避を始めた場所に一撃が届いた時点で判定する。 */
export function dodgedArea(ctx: World, m: Machine, x: number, y: number, radius: number): boolean {
  return (
    m.dodgeX !== undefined &&
    justInTime(ctx, ctx.t - m.evDodge) &&
    Math.hypot(m.dodgeX - x, m.dodgeY! - y) <= radius + m.s.r
  );
}

/** 着地や落下弾の範囲外へ回避した場合も、もともと障害物の陰なら成功に含めない。 */
export function dodgeBlast(ctx: World, m: Machine, x: number, y: number, radius: number): void {
  if (!dodgedArea(ctx, m, x, y, radius)) return;
  if (ctx.body && blastShadow(x, y, m.dodgeX!, m.dodgeY!, ctx.obs)) return;
  justDefense(ctx, m, 'dodge');
}

/** 成功時の再使用待ちの解除とクリティカルの開始は、全機の処理後に tickSpecials が行う。 */
export function justDefense(ctx: World, m: Machine, just: 'guard' | 'dodge'): void {
  m.reads++;
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: m.i, read: true, just, tx: m.x, ty: m.y });
}
