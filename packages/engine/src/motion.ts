// フェーズ2：引き寄せと位置の更新
import { beyond, clamp } from './geometry';
import { jetTick, jetting, stopJet } from './comet';
import { endLunge, tilting } from './joust';
import { shoveProp } from './loose';
import { pinCheck, pushShare } from './push';
import type { Machine } from './state';
import { gone, sameTeam } from './team';
import type { World } from './world';

/** 引き寄せ・磁石を加え、位置を進めて壁・障害物・相手との重なりを解く */
export function moveMachines(ctx: World): void {
  const { M, dt, obs } = ctx;
  // 引き寄せ（ワイヤー・磁石ブイ）：押されにくい車体は弱く、ホバーは強く引かれる
  const pullMul = (m: Machine) => (m.s.noKB ? 0.6 : m.s.p.legs.hover ? 1.4 : 1);
  for (const me of M) {
    me.px = 0;
    me.py = 0;
  }
  for (const me of M) {
    if (me.airT > 0 || gone(ctx, me)) continue;
    // ほうきぼしロケット（ADR-282）で噴射している間は、引き寄せ（ワイヤー・磁石ブイ）が効かない
    if (jetting(me)) {
      me.pullT = 0;
      continue;
    }
    if (me.pullT > 0) {
      const src = M[me.pullBy],
        ddx = src.x - me.x,
        ddy = src.y - me.y,
        dd = Math.hypot(ddx, ddy) || 1;
      if (dd > me.s.r + src.s.r + 10) {
        // 物としての本来の動き（ADR-229）: ワイヤーが縮む速さを重さの比で分け合う（軽い方が多く動く。同じ重さなら今までどおり相手だけが寄る速さ）。
        // 引いた側も相手へ寄る
        const share = ctx.body ? (2 * src.s.weight) / Math.max(1, src.s.weight + me.s.weight) : 1,
          v = me.pullV * pullMul(me) * share;
        me.px += (ddx / dd) * v;
        me.py += (ddy / dd) * v;
        if (ctx.body && !(src.airT > 0)) {
          const back = me.pullV * pullMul(src) * (2 - share) * 0.5;
          src.px -= (ddx / dd) * back;
          src.py -= (ddy / dd) * back;
        }
      }
      me.pullT -= dt;
    }
    for (const g of ctx.magnets) {
      if (sameTeam(g.o, me.i)) continue;
      const ddx = g.x - me.x,
        ddy = g.y - me.y,
        dd = Math.hypot(ddx, ddy) || 1;
      if (dd < g.dv.mrad && dd > 8) {
        // 磁石は重いほど引かれにくい（ADR-229。押しと同じ重さの倍率）
        const v = g.dv.mpull * (1 - (0.5 * dd) / g.dv.mrad) * pullMul(me) * (ctx.body ? massMul(ctx, me) : 1);
        me.px += (ddx / dd) * v;
        me.py += (ddy / dd) * v;
      }
    }
  }
  // ベルトコンベア：乗っている間、浮いていないマシンを運ぶ（ADR-112）
  for (const me of M)
    if (!(me.airT > 0) && !gone(ctx, me))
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
    if (gone(ctx, me)) continue;
    const R = me.s.r;
    // 槍で突っ込んでいる間（ADR-281）は、車体の前にしか進まない: 壁・ふち・障害物に当たったら、沿ってすべらずに止まり、突っ込みはそこで終わる
    // 噴射で走り抜けている間（ADR-282）も同じ: 曲がれないので、当たった所で止まって噴射が終わる
    if (tilting(me) || jetting(me)) railLimit(ctx, me);
    if (ctx.fall) {
      moveOpen(ctx, me, kbKeep);
      continue;
    }
    // 柵（終盤に場が縮むときは内へ寄った柵。ADR-167）
    const LO = R + ctx.edge,
      HI = 600 - LO;
    let nx = me.x + (me.vx + me.px + me.kbx) * dt,
      ny = me.y + (me.vy + me.py + me.kby) * dt;
    me.kbx *= kbKeep;
    me.kby *= kbKeep;
    // 壁に当たったら回り込みの向きを変える（押し付けられている間に毎フレーム変えて震えないよう、待ちを置く）
    if ((nx < LO || nx > HI || ny < LO || ny > HI) && me.turnCd <= 0) {
      me.dir *= -1;
      me.turnCd = ctx.motion.turnCd;
    }
    // 壁・障害物に当たったら、そちらへ向かう速さを消す（慣性で押し付け続けず、壁沿いに滑る）
    // 押されて壁に当たったら、押しの勢いは壁沿いに逃がす（隅に押し込まれて固まらないよう、中央へ向く側へ。ADR-129）
    const slide = ctx.motion.kbSlide;
    if ((nx < LO && me.vx < 0) || (nx > HI && me.vx > 0) || (nx < LO && me.kbx < 0) || (nx > HI && me.kbx > 0)) {
      if (slide) me.kby += Math.abs(me.kbx) * slide * (me.y < 300 ? 1 : -1);
      me.vx = me.kbx = 0;
    }
    if ((ny < LO && me.vy < 0) || (ny > HI && me.vy > 0) || (ny < LO && me.kby < 0) || (ny > HI && me.kby > 0)) {
      if (slide) me.kbx += Math.abs(me.kby) * slide * (me.x < 300 ? 1 : -1);
      me.vy = me.kby = 0;
    }
    nx = clamp(nx, LO, HI);
    ny = clamp(ny, LO, HI);
    for (const o of obs) {
      // 跳んでいる・浮かされている間は障害物の上を越える（ADR-229。着地で重なっていたら次のフレームで押し出される）
      if (ctx.body && me.airT > 0) break;
      const [cx, cy, cr] = o,
        ox = nx - cx,
        oy = ny - cy;
      if (beyond(ox, oy, cr + R)) continue;
      const od = Math.hypot(ox, oy) || 1;
      if (od < cr + R) {
        const ux = ox / od,
          uy = oy / od,
          into = me.vx * ux + me.vy * uy;
        // 衝撃で動く物（消しゴムなど）は、ぶつかってきた速さ（走り＋押され）のぶんだけ押される
        if (ctx.loose.length)
          shoveProp(ctx, o, -ux, -uy, -(into + me.kbx * ux + me.kby * uy), ctx.body ? 1 / massMul(ctx, me) : 1);
        if (into < 0) {
          me.vx -= into * ux;
          me.vy -= into * uy;
        }
        // 障害物へ向かう押しの勢いも消える（ADR-229。壁と同じ）
        const kin = me.kbx * ux + me.kby * uy;
        if (ctx.body && kin < 0) {
          me.kbx -= kin * ux;
          me.kby -= kin * uy;
        }
        nx = cx + ux * (cr + R);
        ny = cy + uy * (cr + R);
        if (me.act.mv === 'strafe' && me.turnCd <= 0) me.dirT = Math.min(me.dirT, 0.1);
      }
    }
    me.x = nx;
    me.y = ny;
  }
  // マシンどうしの重なりを解く（チーム戦は全部の組。味方どうしも押し合うが、壁ばさみの傷は敵だけ）
  for (let i = 0; i < M.length; i++) for (let j = i + 1; j < M.length; j++) overlap(ctx, M[i], M[j]);
  // 押し合いで壁・障害物にめり込まない（ADR-229）
  if (ctx.body) for (const me of M) if (!gone(ctx, me)) settle(ctx, me);
  if (ctx.fall) for (const me of M) if (!gone(ctx, me)) checkOut(ctx, me);
  // 噴射（ADR-282）の 1 コマを締める: 通った跡に火を置き、時間が切れたら終える
  for (const me of M) jetTick(ctx, me);
}

/**
 * 押し合いで動いたあと、壁（柵のあるステージ）と障害物から押し出す（ADR-229）。浮いている間は障害物を越える。
 * 場外のあるステージのふちは overlap の inside が見ている
 */
function settle(ctx: World, me: Machine): void {
  const R = me.s.r;
  if (!ctx.fall) {
    const LO = R + ctx.edge;
    me.x = clamp(me.x, LO, 600 - LO);
    me.y = clamp(me.y, LO, 600 - LO);
  }
  if (me.airT > 0) return;
  for (const [cx, cy, cr] of ctx.obs) {
    const qx = me.x - cx,
      qy = me.y - cy;
    if (beyond(qx, qy, cr + R)) continue;
    const od = Math.hypot(qx, qy) || 1;
    if (od < cr + R) {
      me.x = cx + (qx / od) * (cr + R);
      me.y = cy + (qy / od) * (cr + R);
    }
  }
}

/**
 * 槍で突っ込んでいる間の走り: 壁・ふち・障害物に当たる所までだけ進める（当たったら、沿ってすべらずに止まり、突っ込みはそこで終わる）。
 * 位置を進める前に、このコマの走りの速さを「当たらずに進める分」まで縮める。押し・引き寄せは、いつもどおり後の処理が扱う。
 * 衝撃で動く物（消しゴムなど）は、これまでどおり押しのける
 */
function railLimit(ctx: World, me: Machine): void {
  const sx = me.vx * ctx.dt,
    sy = me.vy * ctx.dt,
    R = me.s.r,
    lim = R + ctx.edge + (ctx.fall || 0);
  const solid = me.airT > 0 ? [] : ctx.obs.filter((o) => !ctx.loose.some((L) => L.o === o));
  // 当たらずに進める所: 壁（ふち）の内で、障害物に重ならない。もう外にいるときは、今より外へ出ない
  const free = (x: number, y: number) =>
    inside(x, me.x, lim) === x &&
    inside(y, me.y, lim) === y &&
    // もう重なっている障害物からは、離れる向きなら進める
    !solid.some(
      ([cx, cy, cr]) =>
        !beyond(x - cx, y - cy, cr + R) &&
        Math.hypot(x - cx, y - cy) < Math.min(cr + R, Math.hypot(me.x - cx, me.y - cy)),
    );
  if (free(me.x + sx, me.y + sy)) return;
  let lo = 0,
    hi = 1;
  for (let i = 0; i < 8; i++) {
    const f = (lo + hi) / 2;
    if (free(me.x + sx * f, me.y + sy * f)) lo = f;
    else hi = f;
  }
  me.vx *= lo;
  me.vy *= lo;
  if (jetting(me)) stopJet(me);
  else endLunge(ctx, me);
}

/** 重さで変わる動かされやすさ（被弾の押しと同じ: 基準の重さ ÷ 重さ、上下の限りあり） */
function massMul(ctx: World, m: Machine): number {
  const K = ctx.motion.knock;
  return K ? clamp(K.refWeight / Math.max(1, m.s.weight), K.minMul, K.maxMul) : 1;
}

/** 2 台の重なりを解く。浮いている・場にいないマシンとは重ならない */
function overlap(ctx: World, a: Machine, b: Machine): void {
  if (!(a.airT > 0 || b.airT > 0) && !gone(ctx, a) && !gone(ctx, b)) {
    const dx = b.x - a.x,
      dy = b.y - a.y,
      d = Math.hypot(dx, dy) || 1,
      mn = a.s.r + b.s.r;
    if (d < mn + 2 && !sameTeam(a.i, b.i)) pinCheck(ctx, a, b);
    if (d < mn) {
      // 押し込み（ADR-171）: 重なりは重さの比で分けて解く（重い方が進み、軽い方が下がる）。規則がなければ半分ずつ
      const k = pushShare(ctx, a, b),
        p = mn - d,
        ux = dx / d,
        uy = dy / d;
      const was = [a.x, a.y, b.x, b.y];
      // 槍で突っ込んでいる側（ADR-281）は、ぶつかっても横へそれない: 自分がゆずるのは車体の前後の分だけで、横の分は相手がゆずる
      const ta = tilting(a) && a.head !== undefined,
        tb = tilting(b) && b.head !== undefined;
      if (ta !== tb) {
        const t = ta ? a : b,
          hx = Math.cos(t.head!),
          hy = Math.sin(t.head!),
          c = ux * hx + uy * hy,
          own = ta ? 1 - k : k,
          // 突っ込んでいる側は、ゆずる分のうち前後の成分だけ動く。相手は、自分の分と、突っ込んでいる側が動かなかった横の分
          mine = c * p * own * (ta ? -1 : 1),
          other = p * (1 - own + own * (1 - c * c)) * (ta ? 1 : -1);
        t.x += hx * mine;
        t.y += hy * mine;
        const o = ta ? b : a;
        o.x += ux * other;
        o.y += uy * other;
      } else {
        a.x -= ux * p * (1 - k);
        a.y -= uy * p * (1 - k);
        b.x += ux * p * k;
        b.y += uy * p * k;
      }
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
}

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
  const lim = me.s.r + ctx.fall + ctx.edge,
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
    if (ctx.body && me.airT > 0) break;
    const qx = nx - cx,
      qy = ny - cy;
    if (beyond(qx, qy, cr + R)) continue;
    const od = Math.hypot(qx, qy) || 1;
    if (od < cr + R) {
      const ux = qx / od,
        uy = qy / od;
      nx = cx + ux * (cr + R);
      ny = cy + uy * (cr + R);
      // 障害物へ向かう速さと押しの勢いは消える（ADR-229。柵のあるステージと同じ）
      if (ctx.body) {
        const vin = me.vx * ux + me.vy * uy,
          kin = me.kbx * ux + me.kby * uy;
        if (vin < 0) {
          me.vx -= vin * ux;
          me.vy -= vin * uy;
        }
        if (kin < 0) {
          me.kbx -= kin * ux;
          me.kby -= kin * uy;
        }
      }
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
