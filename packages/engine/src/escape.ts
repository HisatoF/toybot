/** 通常走行で柵や障害物に詰まったときだけ、車体ごと通れる短い進路を探す（ADR-263）。 */
import { bodyBlocked, walls } from './nav';
import type { Machine } from './state';
import type { World } from './world';

/** 走り出すまでの時間を見込んで、低速が続いたときだけ調べる。 */
const SLOW = 12;
const WAIT = 0.25;
const TIMEOUT = 0.8;

/** 射程維持の微速では隅で壁沿いの向きが残ったり、柱の間で旋回できなかったりする。
 * 2 面以上に囲まれたら、それぞれから離れる向きを足して出口を探す。 */
function pocketAngle(x: number, y: number, r: number, rim: number, obs: World['obs']): number | undefined {
  // 壁沿いに進路を変える範囲（escapeWall）に合わせる。
  const w = rim + 50;
  let dx = x < w ? 1 : x > 600 - w ? -1 : 0;
  let dy = y < w ? 1 : y > 600 - w ? -1 : 0;
  let count = Math.abs(dx) + Math.abs(dy);
  for (const [cx, cy, cr] of obs) {
    const d = Math.hypot(x - cx, y - cy);
    if (d > cr + r + 3 || !d) continue;
    dx += (x - cx) / d;
    dy += (y - cy) / d;
    count++;
  }
  if (count >= 2 && Math.hypot(dx, dy) > 0.1) return Math.atan2(dy, dx);
}

function findExit(ctx: World, me: Machine, vx: number, vy: number) {
  const {
    x,
    y,
    s: { r },
  } = me;
  const rim = r + ctx.edge + ctx.fall;
  const obs = walls(ctx);
  // 敵との押し合いや広い所での切り返しは、障害物による足止めに含めない。
  const atWall = Math.min(x, y, 600 - x, 600 - y) <= rim + 3;
  if (!atWall && !obs.some(([cx, cy, cr]) => (cx - x) ** 2 + (cy - y) ** 2 <= (cr + r + 3) ** 2)) return;

  // 進みたい方向に近い順に左右を試す。同じ角度なら今の回り込み側から。
  const out = me.act.mv === 'keep' ? pocketAngle(x, y, r, rim, obs) : undefined;
  const want = out ?? Math.atan2(vy, vx);
  // 隅での回り込みは壁沿いの余裕（50）を抜けるまで走る。柱では車体1台分で元の移動に戻す。
  const length = atWall && me.act.mv === 'strafe' ? 60 : r * 2;
  const reach = Math.max(36, length);
  for (let i = 0; i < 16; i++) {
    const a = want + (i % 2 ? 1 : -1) * me.dir * Math.ceil(i / 2) * (Math.PI / 8);
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const tx = x + dx * reach,
      ty = y + dy * reach;
    if (Math.min(tx, ty, 600 - tx, 600 - ty) < rim - 1e-6 || bodyBlocked(x, y, tx, ty, obs, r)) continue;
    // 元の進路が空いていれば、間合いの微調整や旋回を優先する。
    if (i === 0 && out === undefined) return;
    return { x, y, dx, dy, length };
  }
}

/** 経路の引き直しや回り込み方向の反転で、抜ける前に同じくぼみに向き直らないようにする。 */
export function escapeBlocked(
  ctx: World,
  me: Machine,
  en: Machine,
  d: number,
  vx: number,
  vy: number,
): [number, number] | undefined {
  const move = me.act.mv;
  if (
    !ctx.motion.detour ||
    !move ||
    move === 'hold' ||
    move === 'hide' ||
    vx * vx + vy * vy < 0.01 ||
    (move === 'approach' && d <= me.s.r + en.s.r + 6)
  ) {
    me.escape = undefined;
    return;
  }
  let state = me.escape;
  if (state && (state.move !== move || state.target !== en.i)) state = me.escape = undefined;
  if (!state?.exit) {
    if (me.vx * me.vx + me.vy * me.vy >= SLOW * SLOW) {
      me.escape = undefined;
      return;
    }
    if (!state) state = me.escape = { since: ctx.fi, move, target: en.i };
    if ((ctx.fi - state.since) * ctx.dt < WAIT) return;
    state.since = ctx.fi;
    state.exit = findExit(ctx, me, vx, vy);
    if (!state.exit) return;
    me.nav = undefined;
  }
  const { x, y, dx, dy, length } = state.exit;
  if ((ctx.fi - state.since) * ctx.dt >= TIMEOUT || (me.x - x) * dx + (me.y - y) * dy >= length) {
    me.escape = undefined;
    return;
  }
  // 射程維持の微速では重い車体が柱を離れられないので、抜ける間だけ通常の走行入力に戻す。
  return [dx, dy];
}
