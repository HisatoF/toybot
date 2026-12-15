import type { Obstacle } from '@toybot/types';
import { segBlocked } from './geometry';
import { bodyBlocked, navDir } from './nav';
import type { Machine } from './state';
import type { World } from './world';

/** 車体の真ん中と左右の端がすでに隠れていれば、別の物陰を目指して姿をさらさない。 */
function concealed(obs: Obstacle[], me: Machine, en: Machine): boolean {
  const { x, y } = me;
  if (!segBlocked(en.x, en.y, x, y, obs)) return false;
  const k = me.s.r / (Math.hypot(x - en.x, y - en.y) || 1),
    dx = (y - en.y) * k,
    dy = (en.x - x) * k;
  return segBlocked(en.x, en.y, x + dx, y + dy, obs) && segBlocked(en.x, en.y, x - dx, y - dy, obs);
}

/** 「障害物に隠れる」。相手から見た陰までの移動量で選ぶ。弾を止める動く物・壊れる物も候補（ADR-181）。 */
export function coverDir(ctx: World, me: Machine, en: Machine): [number, number] {
  const { obs, motion } = ctx;
  if (!obs.length || concealed(obs, me, en)) return [0, 0];
  const r = me.s.r,
    rim = r + ctx.edge + ctx.fall;
  let best: Obstacle | undefined,
    cost = Infinity,
    tx = 0,
    ty = 0;
  for (const o of obs) {
    const [x, y, radius] = o,
      d = Math.hypot(x - en.x, y - en.y) || 1,
      ux = (x - en.x) / d,
      uy = (y - en.y) / d,
      reach = radius + r + 6;
    // 真裏に車体が収まらないときは、相手との線が物を横切る範囲で陰の左右も試す。
    for (const side of [0, radius / 2, -radius / 2]) {
      const back = Math.sqrt(reach * reach - side * side),
        px = x + ux * back - uy * side,
        py = y + uy * back + ux * side;
      if (Math.min(px, py, 600 - px, 600 - py) < rim || bodyBlocked(px, py, px, py, obs, r)) continue;
      // 迂回が必要なら車体1台分、押して動く物なら半台分、余計に歩くものとして比べる。
      const score =
        Math.hypot(px - me.x, py - me.y) +
        (bodyBlocked(me.x, me.y, px, py, obs, r) ? 2 * r : 0) +
        (ctx.loose.some((l) => l.o === o) ? r : 0);
      if (score < cost) {
        best = o;
        cost = score;
        tx = px;
        ty = py;
      }
      if (!side) break;
    }
  }
  const length = Math.hypot(tx - me.x, ty - me.y);
  if (!best || length <= 6) return [0, 0];
  // 経路探索は選んだ陰だけ（ADR-241）。柱を挟んで追いかけ続けないよう、縁を移る間はゆっくり（ADR-129）。
  const dx = (tx - me.x) / length,
    dy = (ty - me.y) / length,
    [vx, vy] = motion.detour ? navDir(ctx, me, tx, ty, dx, dy) : [dx, dy],
    slow = motion.hideCreep && Math.hypot(best[0] - me.x, best[1] - me.y) < best[2] + r + 24 ? motion.hideCreep : 1;
  return [vx * slow, vy * slow];
}
