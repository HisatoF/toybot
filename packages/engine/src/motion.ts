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
    const R = me.s.r;
    if (ctx.fall) {
      moveOpen(ctx, me, kbKeep);
      continue;
    }
    let nx = me.x + (me.vx + me.px + me.kbx) * dt,
      ny = me.y + (me.vy + me.py + me.kby) * dt;
    me.kbx *= kbKeep;
    me.kby *= kbKeep;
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
      const was = [a.x, a.y, b.x, b.y];
      a.x -= ux * p;
      a.y -= uy * p;
      b.x += ux * p;
      b.y += uy * p;
      // 場外のあるステージ: 体の重なりを解く動きでは、端の外へ押し出さない（外へ出せるのは押す力と打ち上げだけ）
      if (ctx.fall) {
        const G = ctx.fall;
        a.x = inside(a.x, was[0], a.s.r + G);
        a.y = inside(a.y, was[1], a.s.r + G);
        b.x = inside(b.x, was[2], b.s.r + G);
        b.y = inside(b.y, was[3], b.s.r + G);
      }
    }
  }
  if (ctx.fall) for (const me of M) checkOut(ctx, me);
  // 後半の出来事: 落ちている鍵に先に触れた側が拾い、ぜんまいを巻き直す（耐久が回復する）
  const K = ctx.key;
  if (K && ctx.item.on)
    for (const me of M)
      if (
        ctx.item.on &&
        me.hp > 0 &&
        !(me.airT > 0) &&
        Math.hypot(me.x - ctx.item.x, me.y - ctx.item.y) <= me.s.r + KEY_R
      ) {
        ctx.item.on = false;
        ctx.item.done = true;
        const got = Math.min(me.s.hp - me.hp, me.s.hp * K.heal);
        me.hp += got;
        if (ctx.rec) ctx.E.push({ f: ctx.fi, from: me.i, key: 'got', heal: Math.round(got), tx: me.x, ty: me.y });
      }
}

/** ぜんまいの鍵を拾える距離（体の縁から） */
const KEY_R = 16;

/** ふちの内側の線（端から lim の手前）の内に収める。すでに線の外にいる（押し出された）ときは、今より外へは出さない */
const inside = (v: number, was: number, lim: number) => clamp(v, Math.min(lim, was), Math.max(600 - lim, was));

/**
 * 場外のあるステージ（柵がない）での位置の更新。
 * 自分の動き（走り・跳び・引き寄せ・ベルト）と、ふつうの被弾の押しは、ふち（端から ctx.fall の幅の帯）に入らない（壁と同じに止まる）。
 * ふちに入るのは「押す技」で押されている間（shoveT）だけ。ふちの中にいる間は、内へ戻る動きだけが通る。
 * 端の外へ出る道は2通り: 柵のない辺は押されて越える（押し出し）。ガードレールのある辺は、浮いている間だけ越える（掬い上げ）
 */
function moveOpen(ctx: World, me: Machine, kbKeep: number): void {
  const { dt, obs } = ctx;
  const lim = me.s.r + ctx.fall,
    R = me.s.r;
  const sx = me.x + (me.vx + me.px) * dt,
    sy = me.y + (me.vy + me.py) * dt;
  const ox = inside(sx, me.x, lim),
    oy = inside(sy, me.y, lim);
  // 端で止まったら回り込みの向きを変え、端へ向かう速さを消す（柵のあるステージの壁と同じ）
  if ((ox !== sx || oy !== sy) && me.turnCd <= 0) {
    me.dir *= -1;
    me.turnCd = ctx.motion.turnCd;
  }
  if (ox !== sx) me.vx = 0;
  if (oy !== sy) me.vy = 0;
  let nx = ox + me.kbx * dt,
    ny = oy + me.kby * dt;
  me.kbx *= kbKeep;
  me.kby *= kbKeep;
  // 押す技で押されていないときは、押しもふちの手前で止まる（ふつうの被弾ではふちに入らない）
  if (!(ctx.t <= (me.shoveT ?? -1))) {
    const cx = inside(nx, ox, lim),
      cy = inside(ny, oy, lim);
    if (cx !== nx) me.kbx = 0;
    if (cy !== ny) me.kby = 0;
    nx = cx;
    ny = cy;
  }
  // ガードレールのある辺: 地上のマシンはレールで止まる（押されても越えない）。越えるのは浮いている間だけ
  if (!(me.airT > 0)) {
    const RL = ctx.rails;
    if ((RL.left && nx < R) || (RL.right && nx > 600 - R)) {
      nx = clamp(nx, R, 600 - R);
      me.kbx = 0;
    }
    if ((RL.top && ny < R) || (RL.bottom && ny > 600 - R)) {
      ny = clamp(ny, R, 600 - R);
      me.kby = 0;
    }
  }
  for (const [cx, cy, cr] of obs) {
    const qx = nx - cx,
      qy = ny - cy,
      od = Math.hypot(qx, qy) || 1;
    if (od < cr + R) {
      nx = cx + (qx / od) * (cr + R);
      ny = cy + (qy / od) * (cr + R);
    }
  }
  me.x = nx;
  me.y = ny;
}

/** 場外: ふちを越えて、体の中心が端の外へ出たら落ちる（その試合は負け）。落ちた場所を出来事に残す */
function checkOut(ctx: World, me: Machine): void {
  if (me.out || (me.x >= 0 && me.x <= 600 && me.y >= 0 && me.y <= 600)) return;
  me.out = true;
  me.hp = 0;
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: me.i, out: true, tx: me.x, ty: me.y });
}
