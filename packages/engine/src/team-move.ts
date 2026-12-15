import { bodyBlocked } from './nav';
import type { Machine } from './state';
import { mateOf } from './team';
import type { World } from './world';

function chasing(me: Machine): boolean {
  const mv = me.act.mv;
  return mv === 'approach' || mv === 'keep' || mv === 'strafe';
}

/** 同じ相手に同じ側から追いつこうとしている味方どうしを、少しずつ左右に分ける（ADR-264）。 */
export function teamMove(ctx: World, me: Machine, en: Machine, vx: number, vy: number): [number, number] {
  const mate = mateOf(ctx, me.i);
  if (
    !mate ||
    mate.hp <= 0 ||
    mate.airT > 0 ||
    mate.tg !== en.i ||
    !chasing(me) ||
    !chasing(mate) ||
    ctx.manual?.[me.i] ||
    me.escape?.exit
  )
    return [vx, vy];

  // 敵への接近成分だけを使う。横移動・離脱中や、既にくっついて押し合っているときは直さない。
  const dx = en.x - me.x,
    dy = en.y - me.y,
    d = Math.hypot(dx, dy);
  if (d <= me.s.r + en.s.r + 6) return [vx, vy];
  const ux = dx / d,
    uy = dy / d,
    forward = ux * vx + uy * vy;
  if (forward < 0.01) return [vx, vy];

  // 車間が広がるか、敵から見て約37度以上離れたら元の進路に戻る。
  const gap = Math.hypot(me.x - mate.x, me.y - mate.y) - me.s.r - mate.s.r;
  if (gap >= 100) return [vx, vy];
  const mx = en.x - mate.x,
    my = en.y - mate.y,
    cos = (ux * mx + uy * my) / (Math.hypot(mx, my) || 1);
  if (cos <= 0.8) return [vx, vy];
  // 経路探索の迂回を優先する。射線が開いた後にも前の経路が残っていることがある。
  if (me.nav && bodyBlocked(me.x, me.y, en.x, en.y, ctx.obs, me.s.r)) return [vx, vy];

  // 互いの今いる側へ開く。一直線に並んだときだけ番号で左右を分ける。
  const side = Math.sign(dx * my - dy * mx) || Math.sign(me.i - mate.i),
    spread = Math.min(1, (100 - gap) / 72, (cos - 0.8) / 0.16),
    offset = side * forward * 0.65 * spread,
    x = vx - uy * offset,
    y = vy + ux * offset,
    length = Math.hypot(x, y);

  // 車体1台分を見て、柵や障害物へ追いやる散開はしない。走る速さも変えない。
  const rim = me.s.r + ctx.fall + ctx.edge,
    tx = me.x + (x / length) * me.s.r * 2,
    ty = me.y + (y / length) * me.s.r * 2;
  if (Math.min(tx, ty, 600 - tx, 600 - ty) < rim || bodyBlocked(me.x, me.y, tx, ty, ctx.obs, me.s.r)) return [vx, vy];
  const k = Math.hypot(vx, vy) / length;
  return [x * k, y * k];
}
