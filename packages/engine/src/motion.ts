// フェーズ2：引き寄せと位置の更新
import { clamp } from './geometry';
import type { Machine } from './state';
import type { World } from './world';

/** 引き寄せ・磁石を加え、位置を進めて壁・障害物・相手との重なりを解く */
export function moveMachines(ctx: World): void {
  const { M, dt, obs } = ctx;
  // 引き寄せ（ワイヤー・磁石ブイ）：押されにくい車体は弱く、ホバーは強く引かれる
  const pullMul = (m: Machine) => (m.s.noKB ? 0.6 : m.s.p.legs.hover ? 1.4 : 1);
  for (const me of M) {
    me.px = 0;
    me.py = 0;
    if (me.airT > 0) continue;
    if (me.pullT > 0) {
      const src = M[me.pullBy],
        ddx = src.x - me.x,
        ddy = src.y - me.y,
        dd = Math.hypot(ddx, ddy) || 1;
      if (dd > me.s.r + src.s.r + 10) {
        me.px += (ddx / dd) * me.pullV * pullMul(me);
        me.py += (ddy / dd) * me.pullV * pullMul(me);
      }
      me.pullT -= dt;
    }
    for (const g of ctx.magnets) {
      if (g.o === me.i) continue;
      const ddx = g.x - me.x,
        ddy = g.y - me.y,
        dd = Math.hypot(ddx, ddy) || 1;
      if (dd < g.dv.mrad && dd > 8) {
        const v = g.dv.mpull * (1 - (0.5 * dd) / g.dv.mrad) * pullMul(me);
        me.px += (ddx / dd) * v;
        me.py += (ddy / dd) * v;
      }
    }
  }
  // ベルトコンベア：乗っている間、浮いていないマシンを運ぶ（ADR-112）
  for (const me of M)
    if (!(me.airT > 0))
      for (const [bx, by, bw, bh, bvx, bvy] of ctx.belts)
        if (me.x >= bx && me.x <= bx + bw && me.y >= by && me.y <= by + bh) {
          // 流れる向きの端では押しを弱める（端で押し出される・戻るを毎フレーム繰り返して震えない。ADR-142）
          const E = ctx.motion.beltEdge,
            f = E
              ? (bvx ? clamp(Math.min(me.x - bx, bx + bw - me.x) / E, 0, 1) : 1) *
                (bvy ? clamp(Math.min(me.y - by, by + bh - me.y) / E, 0, 1) : 1)
              : 1;
          me.px += bvx * f;
          me.py += bvy * f;
        }
  ctx.magnets = ctx.magnets.filter((g) => (g.life -= dt) > 0);
  ctx.chaffs = ctx.chaffs.filter((g) => (g.life -= dt) > 0);
  const kbKeep = Math.exp(-ctx.motion.kbDecay * dt);
  for (const me of M) {
    let nx = me.x + (me.vx + me.px + me.kbx) * dt,
      ny = me.y + (me.vy + me.py + me.kby) * dt;
    me.kbx *= kbKeep;
    me.kby *= kbKeep;
    const R = me.s.r;
    // 壁に当たったら回り込みの向きを変える（押し付けられている間に毎フレーム変えて震えないよう、待ちを置く）
    if ((nx < R || nx > 600 - R || ny < R || ny > 600 - R) && me.turnCd <= 0) {
      me.dir *= -1;
      me.turnCd = ctx.motion.turnCd;
    }
    // 壁・障害物に当たったら、そちらへ向かう速さを消す（慣性で押し付け続けず、壁沿いに滑る）
    // 押されて壁に当たったら、押しの勢いは壁沿いに逃がす（隅に押し込まれて固まらないよう、中央へ向く側へ。ADR-129）
    const slide = ctx.motion.kbSlide;
    if (
      (nx < R && me.vx < 0) ||
      (nx > 600 - R && me.vx > 0) ||
      (nx < R && me.kbx < 0) ||
      (nx > 600 - R && me.kbx > 0)
    ) {
      if (slide) me.kby += Math.abs(me.kbx) * slide * (me.y < 300 ? 1 : -1);
      me.vx = me.kbx = 0;
    }
    if (
      (ny < R && me.vy < 0) ||
      (ny > 600 - R && me.vy > 0) ||
      (ny < R && me.kby < 0) ||
      (ny > 600 - R && me.kby > 0)
    ) {
      if (slide) me.kbx += Math.abs(me.kby) * slide * (me.x < 300 ? 1 : -1);
      me.vy = me.kby = 0;
    }
    nx = clamp(nx, R, 600 - R);
    ny = clamp(ny, R, 600 - R);
    for (const [cx, cy, cr] of obs) {
      const ox = nx - cx,
        oy = ny - cy,
        od = Math.hypot(ox, oy) || 1;
      if (od < cr + R) {
        const ux = ox / od,
          uy = oy / od,
          into = me.vx * ux + me.vy * uy;
        if (into < 0) {
          me.vx -= into * ux;
          me.vy -= into * uy;
        }
        nx = cx + ux * (cr + R);
        ny = cy + uy * (cr + R);
        if (me.act.mv === 'strafe' && me.turnCd <= 0) me.dirT = Math.min(me.dirT, 0.1);
      }
    }
    me.x = nx;
    me.y = ny;
  }
  if (!(M[0].airT > 0 || M[1].airT > 0)) {
    const a = M[0],
      b = M[1],
      dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.hypot(dx, dy) || 1,
      mn = a.s.r + b.s.r;
    if (d < mn) {
      const p = (mn - d) / 2,
        ux = dx / d,
        uy = dy / d;
      a.x -= ux * p;
      a.y -= uy * p;
      b.x += ux * p;
      b.y += uy * p;
    }
  }
}
