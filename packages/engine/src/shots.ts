// フェーズ4：弾の移動と当たり
import { blast, hurt, piercesDodge } from './combat';
import { dodgedArea, justDefense, justInTime } from './just-defense';
import { beyond, clamp } from './geometry';
import { hitProp } from './loose';
import { hurtProp } from './breakable';
import { qmul } from './quirks';
import type { Machine, Shot } from './state';
import { foe, nearestFoe, sameTeam } from './team';
import { decoyOf } from './queries';
import { stopBullet } from './stops';
import type { World } from './world';

/** 弾が止まった位置と、接触面から火花が散る向き。機体への命中・回避とは別の出来事。 */
function recordContact(
  ctx: World,
  p: Shot,
  blockedAt: 'obstacle' | 'wall',
  tx: number,
  ty: number,
  dx: number,
  dy: number,
) {
  const d = Math.hypot(dx, dy) || 1;
  ctx.E.push({ f: ctx.fi, from: p.o, blockedAt, shape: p.shape, tx, ty, nx: dx / d, ny: dy / d });
}

/** 跳弾は跳ね返った直後、射程切れは消える直前の進行方向を使う。 */
function recordFlight(ctx: World, p: Shot, action: 'bounce' | 'expire') {
  const speed = Math.hypot(p.vx, p.vy) || 1;
  const nx = p.vx / speed,
    ny = p.vy / speed;
  if (action === 'bounce') ctx.E.push({ f: ctx.fi, from: p.o, bounceAt: true, tx: p.x, ty: p.y, nx, ny });
  else ctx.E.push({ f: ctx.fi, from: p.o, expired: true, shape: p.shape, size: p.size, tx: p.x, ty: p.y, nx, ny });
}

/** 入れ替えビーコン：撃った側と当たった側の位置を入れ替える */
function swapPlaces(ctx: World, a: Machine, b: Machine) {
  const ax = a.x,
    ay = a.y;
  a.x = b.x;
  a.y = b.y;
  b.x = ax;
  b.y = ay;
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: a.i, swap: true, sx: b.x, sy: b.y, tx: a.x, ty: a.y });
}

/** 弾を進め、当たり・跳ね返り・分裂・チャフでの消滅を処理する */
export function updateShots(ctx: World): void {
  if (!ctx.shots.length && !ctx.extra.length) return;
  const { M, dt, rec, E, obs, r } = ctx;
  ctx.shots = ctx.shots.filter((p) => {
    // 弾が向かう相手（割れる・追尾するときの目当て）。チーム戦は、弾にいちばん近い敵
    const tg = ctx.team && (p.cluster || p.home) ? (nearestFoe(ctx, p.o, p.x, p.y) ?? foe(ctx, p.o)) : M[p.o ^ 1];
    // クラスター：相手に近づくか射程の端で割れて、子弾を前方へばらまく
    if (p.cluster && (Math.hypot(tg.x - p.x, tg.y - p.y) < p.split! || p.dist >= p.max * 0.95)) {
      const c = p.cluster,
        base = Math.atan2(p.vy, p.vx);
      for (let k = 0; k < c.n; k++) {
        const a = base + (r() - 0.5) * 2.4,
          v = c.spd * (0.6 + r() * 0.8);
        ctx.extra.push({
          x: p.x,
          y: p.y,
          vx: Math.cos(a) * v,
          vy: Math.sin(a) * v,
          o: p.o,
          dmg: p.dmg,
          kind: 'missile',
          size: c.size,
          shape: 'bomblet',
          splash: c.splash,
          home: 0,
          dist: 0,
          max: c.life * (0.7 + r() * 0.6),
          tele: false,
          dodged: false,
          slow: 0,
          cluster: null,
        });
      }
      if (rec)
        E.push({ f: ctx.fi, from: p.o, hit: true, boom: true, kind: 'split', tx: p.x, ty: p.y, rad: 10, dmg: 0 });
      return false;
    }
    // チャフ：雲の中では敵味方どちらの弾も消える
    // ふたごニードル（ADR-282）の針は、弾を止める置き物（チャフ・磁石ブイ・おとり人形）に止められず、吸い寄せられない
    for (const cf of ctx.chaffs)
      if (!p.thread && Math.hypot(p.x - cf.x, p.y - cf.y) < cf.rad) {
        // 消えた弾は全部見せる。従来の打ち消し音の頻度と、記録なしの再計算の乱数列を保つ。
        const audible = r() < 0.3;
        if (rec) {
          if (audible)
            E.push({ f: ctx.fi, from: cf.o, hit: true, boom: true, kind: 'chaff', tx: p.x, ty: p.y, rad: 5, dmg: 0 });
          else E.push({ f: ctx.fi, from: cf.o, kind: 'chaff', tx: p.x, ty: p.y });
        }
        stopBullet(M[p.o], p, 'prop');
        return false;
      }
    // 磁石ブイ：近くを通る相手の弾を吸い寄せ、ぶつかったら止める
    for (const g of ctx.magnets) {
      if (sameTeam(g.o, p.o) || p.shape === 'hook' || p.thread) continue;
      const gx = g.x - p.x,
        gy = g.y - p.y,
        gd = Math.hypot(gx, gy);
      if (gd < 12) {
        if (rec)
          E.push({ f: ctx.fi, from: g.o, hit: true, boom: true, kind: 'absorb', tx: g.x, ty: g.y, rad: 8, dmg: 0 });
        stopBullet(M[p.o], p, 'prop');
        return false;
      }
      if (gd < g.dv.mrad * 0.7) {
        const want = Math.atan2(gy, gx),
          cur = Math.atan2(p.vy, p.vx);
        let dd = want - cur;
        while (dd > Math.PI) dd -= 2 * Math.PI;
        while (dd < -Math.PI) dd += 2 * Math.PI;
        const na = cur + clamp(dd, -6 * dt, 6 * dt),
          sp = Math.hypot(p.vx, p.vy);
        p.vx = Math.cos(na) * sp;
        p.vy = Math.sin(na) * sp;
      }
    }
    // おとり人形：相手の弾がぶつかると止まる
    for (const dc of ctx.decoys)
      if (!p.thread && !sameTeam(dc.o, p.o) && Math.hypot(p.x - dc.x, p.y - dc.y) < 12 + p.size) {
        if (rec)
          E.push({ f: ctx.fi, from: dc.o, hit: true, boom: true, kind: 'decoy', tx: dc.x, ty: dc.y, rad: 8, dmg: 0 });
        stopBullet(M[p.o], p, 'prop');
        return false;
      }
    if (p.home) {
      const homeTg = decoyOf(ctx, tg) ?? tg; // 追尾弾の目当ては、おとり人形があればそちら（ADR-212）
      const want = Math.atan2(homeTg.y - p.y, homeTg.x - p.x),
        cur = Math.atan2(p.vy, p.vx);
      let dd = want - cur;
      while (dd > Math.PI) dd -= 2 * Math.PI;
      while (dd < -Math.PI) dd += 2 * Math.PI;
      const na = cur + clamp(dd, -p.home * dt, p.home * dt),
        sp = Math.hypot(p.vx, p.vy);
      p.vx = Math.cos(na) * sp;
      p.vy = Math.sin(na) * sp;
    }
    const travel = Math.hypot(p.vx, p.vy) * dt,
      steps = Math.max(1, Math.ceil(travel / 8)),
      through = piercesDodge(ctx, p),
      // 縮む柵（ADR-167）の内では、弾も寄った柵で止まる・跳ね返る（ADR-229）
      lo = ctx.body && !ctx.fall ? ctx.edge : 0,
      hi = 600 - lo;
    let bounced = false,
      stride = travel / steps;
    for (let k = 0; k < steps; k++) {
      p.x += (p.vx * dt) / steps;
      p.y += (p.vy * dt) / steps;
      p.dist += stride;
      if (p.x < lo || p.x > hi || p.y < lo || p.y > hi) {
        // 跳ね返るのは壁かガードレールのある辺だけ（場外のあるステージの柵のない辺では、そのまま外へ飛んでいく）
        const RL = ctx.rails,
          wall =
            !ctx.fall ||
            ((p.x >= 0 || RL.left) && (p.x <= 600 || RL.right) && (p.y >= 0 || RL.top) && (p.y <= 600 || RL.bottom));
        if ((p.bounce ?? 0) > 0 && wall) {
          p.bounce!--;
          if (p.x < lo || p.x > hi) {
            p.vx = -p.vx;
            p.x = clamp(p.x, lo, hi);
          }
          if (p.y < lo || p.y > hi) {
            p.vy = -p.vy;
            p.y = clamp(p.y, lo, hi);
          }
          bounced = true;
          if (rec) recordFlight(ctx, p, 'bounce');
          continue;
        }
        if (rec && wall) {
          const x = clamp(p.x, lo, hi),
            y = clamp(p.y, lo, hi);
          recordContact(ctx, p, 'wall', x, y, x - p.x, y - p.y);
        }
        stopBullet(M[p.o], p, 'out');
        return false;
      }
      let hitObs = false;
      if (!p.lob)
        for (const o of obs) {
          const [cx, cy, cr] = o;
          if (!beyond(p.x - cx, p.y - cy, cr + p.size) && Math.hypot(p.x - cx, p.y - cy) < cr + p.size) {
            // 衝撃で動く物（消しゴムなど）は、弾が当たった勢いで少し滑る
            if (ctx.loose.length) hitProp(ctx, o, p.vx, p.vy, p.dmg);
            // 壊れる物（積み木の塔など）は、弾の傷で削れる（爆発する弾は、爆風の側で削る。ADR-181）
            if (ctx.brk.length && !p.splash) hurtProp(ctx, o, p.dmg, p.o, p.x, p.y);
            if ((p.bounce ?? 0) > 0) {
              p.bounce!--;
              const dist = Math.hypot(p.x - cx, p.y - cy) || 1,
                nx = (p.x - cx) / dist,
                ny = (p.y - cy) / dist,
                dot = p.vx * nx + p.vy * ny;
              p.vx -= 2 * dot * nx;
              p.vy -= 2 * dot * ny;
              // 反射の丸め誤差も含め、次の小刻み移動から新しい速さで積算する。
              stride = (Math.hypot(p.vx, p.vy) * dt) / steps;
              p.x = cx + nx * (cr + p.size + 0.5);
              p.y = cy + ny * (cr + p.size + 0.5);
              bounced = true;
              if (rec) recordFlight(ctx, p, 'bounce');
              continue;
            }
            // 爆風弾はこの後の blast が爆心を記録するため二重に出さない。
            if (rec && !p.splash) recordContact(ctx, p, 'obstacle', p.x, p.y, p.x - cx, p.y - cy);
            hitObs = true;
            break;
          }
        }
      if (hitObs) {
        // 爆風が届いて当たれば「当たり」、届かなければ「障害物」
        stopBullet(M[p.o], p, p.splash && blast(ctx, p, p.x, p.y) ? 'hit' : 'wall');
        return false;
      }
      // 当たり: 敵の全員を見る（味方には当たらない）。回避でかわされた弾は、そのまま飛び続ける
      let hit: Machine | null = null,
        slipped = false;
      for (const m of ctx.foes[p.o]) {
        if ((ctx.team && m.hp <= 0) || p.hitOn?.includes(m.i) || (p.avoided && p.avoided & (1 << m.i))) continue;
        if (m.airT > 0 && !p.aa) continue;
        if (beyond(m.x - p.x, m.y - p.y, m.s.r + p.size) || Math.hypot(m.x - p.x, m.y - p.y) >= m.s.r + p.size) {
          // 回避前の位置に弾が届いたときだけ成功。壁やおとりで消えても加点しない。
          if (p.tele && !through && dodgedArea(ctx, m, p.x, p.y, p.size)) {
            p.dodged = true;
            p.avoided = (p.avoided ?? 0) | (1 << m.i);
            justDefense(ctx, m, 'dodge');
          }
          continue;
        }
        if (m.dodgeT > 0 && !through) {
          const just = p.tele && justInTime(ctx, ctx.t - m.evDodge);
          if (!p.dodged || just) {
            p.dodged = true;
            if (just) p.avoided = (p.avoided ?? 0) | (1 << m.i);
            hurt(ctx, M[p.o], m, 0, p.kind, 0, p.tele);
          }
          slipped = true;
          continue;
        }
        hit = m;
        break;
      }
      if (hit) {
        const tg = hit;
        stopBullet(M[p.o], p, 'hit');
        // 突き抜ける針は、当たっても止まらない。同じ相手に当たるのは 1 回
        if (p.thread) (p.hitOn ??= []).push(tg.i);
        if (p.splash) blast(ctx, p, p.x, p.y);
        else {
          hurt(
            ctx,
            M[p.o],
            tg,
            p.dmg * (0.9 + r() * 0.2) * (p.aa && tg.airT > 0 ? 1.6 : 1),
            p.kind === 'reflect' ? 'reflected' : p.kind,
            // 押す距離: 押し出し用の弾（スーパーボール）は決まった距離。ほかは傷の大きさで決まる
            p.kb ?? 0,
            p.tele,
            through,
            // 弾の来た向き（向きと背後、ADR-169）
            [p.x - p.vx, p.y - p.vy],
          );
          if (p.kind === 'net') tg.slowT = p.slow * (M[p.o].q ? qmul(ctx, M[p.o], 'slow') : 1);
          // もくもくスプレー: 装甲のない相手は霧を浴びると足がもつれて少しの間鈍る（装甲があれば霧ははじかれる、ADR-224）
          else if (p.mist && p.slow && !(tg.s.armor > 0)) tg.slowT = Math.max(tg.slowT, p.slow);
          if (p.swap) swapPlaces(ctx, M[p.o], tg);
          if (p.glare) tg.glare = p.glare;
          if (p.hack) {
            tg.hackT = p.hack;
            if (rec) E.push({ f: ctx.fi, from: p.o, hack: true, tx: tg.x, ty: tg.y, t: p.hack });
          }
          if (p.kind === 'wire' && !tg.dead) {
            tg.pullT = 0.3;
            tg.pullV = p.pull! / 0.3;
            tg.pullBy = p.o;
            tg.evPulled = ctx.t;
            tg.slowT = Math.max(tg.slowT, 0.8);
          }
        }
        if (p.thread) continue;
        return false;
      }
      if (slipped) continue;
      if (p.dist >= p.max) {
        stopBullet(M[p.o], p, p.splash && blast(ctx, p, p.x, p.y) ? 'hit' : 'range');
        if (!p.splash) {
          // 同じコマで反射した弾には、反射点の光だけを残す。
          if (rec && !bounced) recordFlight(ctx, p, 'expire');
        }
        return false;
      }
    }
    return true;
  });
  if (ctx.extra.length) {
    ctx.shots = ctx.shots.concat(ctx.extra);
    ctx.extra = [];
  }
}
