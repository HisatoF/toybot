// 押し込みと壁ばさみ（rules.push、ADR-171）
import { hurt } from './combat';
import type { Machine } from './state';
import type { World } from './world';

/** ぶつかった重なりのうち、b が下がる割合（a が下がるのは残り）。規則がなければ半分ずつ */
export function pushShare(ctx: World, a: Machine, b: Machine): number {
  if (!ctx.push) return 0.5;
  return a.s.weight / Math.max(1, a.s.weight + b.s.weight);
}

/** 軽い側 me が、u の向き（押されている向き）の先で壁・柵・障害物に当たっているか */
function blocked(ctx: World, me: Machine, ux: number, uy: number): boolean {
  const G = 1.5;
  if (!ctx.fall) {
    const LO = me.s.r + ctx.edge,
      HI = 600 - LO;
    if ((ux < -0.3 && me.x <= LO + G) || (ux > 0.3 && me.x >= HI - G)) return true;
    if ((uy < -0.3 && me.y <= LO + G) || (uy > 0.3 && me.y >= HI - G)) return true;
  }
  for (const [cx, cy, cr] of ctx.obs) {
    const dx = cx - me.x,
      dy = cy - me.y,
      d = Math.hypot(dx, dy) || 1;
    if (d <= cr + me.s.r + G && (dx * ux + dy * uy) / d > 0.5) return true;
  }
  return false;
}

/**
 * 重い側が軽い相手へ向かって進み、相手を壁・柵・障害物に挟んでいる間、tick 秒ごとに傷を入れる。
 * 重なっている（体が触れている）ときだけ呼ぶ
 */
export function pinCheck(ctx: World, a: Machine, b: Machine): void {
  const P = ctx.push;
  if (!P) return;
  for (const [h, l] of [
    [a, b],
    [b, a],
  ] as const) {
    if (h.s.weight < l.s.weight * P.minRatio || h.hp <= 0) {
      l.pinT = 0;
      continue;
    }
    const dx = l.x - h.x,
      dy = l.y - h.y,
      d = Math.hypot(dx, dy) || 1,
      ux = dx / d,
      uy = dy / d;
    if (h.vx * ux + h.vy * uy > 15 && blocked(ctx, l, ux, uy)) {
      l.pinT = (l.pinT ?? 0) + ctx.dt;
      if (l.pinT >= P.tick) {
        l.pinT -= P.tick;
        hurt(ctx, h, l, P.pin * P.tick, 'pin', 0, false, true, [h.x, h.y]);
      }
    } else l.pinT = 0;
  }
}
