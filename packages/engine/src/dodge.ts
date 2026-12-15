/** 自動回避の発動時だけ、旋回しながら通れる距離を左右で比べる（ADR-264）。 */
import { dodgeAngle } from './drive';
import { clamp } from './geometry';
import type { Machine } from './state';
import type { World } from './world';

export const DODGE_TIME = 0.35;
export const DODGE_SPEED = 3;

/** テレポと車体の向きを持たない旧ルールでは、ブースターの旋回を使わない。 */
export function turnsOnDodge(ctx: World, me: Machine): boolean {
  return !!ctx.body && me.head !== undefined && !me.s.p.legs.blink;
}

/** 現在の車体の向きから予測する。障害物の縁では、ぶつかった分を除いて滑れる距離も含める。 */
function room(ctx: World, me: Machine, dx: number, dy: number): number {
  const rim = me.s.r + ctx.fall + ctx.edge,
    want = Math.atan2(dy, dx),
    step = me.s.spd * DODGE_SPEED * ctx.dt;
  let { x, y } = me;
  let head = me.head!;
  for (let t = DODGE_TIME; t > 0; t -= ctx.dt) {
    head = dodgeAngle(head, want, ctx.dt, me.dir);
    const c = Math.cos(head),
      s = Math.sin(head),
      travel = step * Math.max(0, c * dx + s * dy);
    x = clamp(x + c * travel, rim, 600 - rim);
    y = clamp(y + s * travel, rim, 600 - rim);
    for (const [cx, cy, cr] of ctx.obs) {
      const ox = x - cx,
        oy = y - cy,
        radius = cr + me.s.r,
        d2 = ox * ox + oy * oy;
      if (d2 >= radius * radius) continue;
      const k = radius / (Math.sqrt(d2) || 1);
      x = cx + ox * k;
      y = cy + oy * k;
    }
  }
  return (x - me.x) * dx + (y - me.y) * dy;
}

/** 広い所や僅差では今の回り込み側を優先。両側とも狭いときは斜め後ろも試す。 */
export function dodgeDir(ctx: World, me: Machine, ux: number, uy: number): [number, number] {
  const dx = -uy * me.dir,
    dy = ux * me.dir;
  let best: [number, number] = [dx, dy];
  let score = room(ctx, me, dx, dy);
  if (score >= me.s.spd * DODGE_SPEED * DODGE_TIME * 0.7) return best;
  function trySide(x: number, y: number) {
    const distance = room(ctx, me, x, y);
    if (distance > score + me.s.r * 0.5) {
      score = distance;
      best = [x, y];
    }
  }
  trySide(-dx, -dy);
  if (score < me.s.r * 2) {
    trySide((dx - ux) * Math.SQRT1_2, (dy - uy) * Math.SQRT1_2);
    trySide((-dx - ux) * Math.SQRT1_2, (-dy - uy) * Math.SQRT1_2);
  }
  return best;
}
