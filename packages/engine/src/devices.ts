// フェーズ5：ボム・地雷・タレット
import { hurt, launchUp, spawn } from './combat';
import { segBlocked } from './geometry';
import type { World } from './world';

/** ボム・地雷・タレットを進める */
export function updateDevices(ctx: World): void {
  const { M, dt, rec, E, obs, r } = ctx;
  ctx.bombs = ctx.bombs.filter((bo) => {
    const tg0 = M[1 - bo.o];
    if (bo.follow > 0) {
      bo.follow -= dt;
      bo.x = tg0.x;
      bo.y = tg0.y;
      return true;
    }
    bo.t -= dt;
    if (bo.t > 0) return true;
    const src = M[bo.o],
      tg = M[1 - bo.o];
    if (bo.sb.sky && !(Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r) && !(tg.airT > 0)) {
      tg.reads++;
      if (rec) E.push({ f: ctx.fi, from: tg.i, read: true, tx: tg.x, ty: tg.y });
    }
    if (!(tg.airT > 0) && Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r)
      hurt(ctx, src, tg, bo.sb.dmg * (0.9 + r() * 0.2), 'bomb');
    if (rec)
      E.push({
        f: ctx.fi,
        from: bo.o,
        hit: true,
        boom: true,
        kind: 'bomb',
        tx: bo.x,
        ty: bo.y,
        rad: bo.sb.radius,
        dmg: 0,
      });
    return false;
  });
  ctx.mines = ctx.mines.filter((m) => {
    m.arm -= dt;
    if (m.arm > 0) return true;
    const tg = M[1 - m.o];
    if (
      !tg.s.p.legs.hover &&
      !(tg.airT > 0) &&
      Math.hypot(tg.x - m.x, tg.y - m.y) <= tg.s.r + (M[m.o].s.p.device.trig || 14)
    ) {
      const dv = M[m.o].s.p.device;
      hurt(ctx, M[m.o], tg, dv.dmg, 'mine');
      // ばね床：踏んだ相手を浮かせる（癖パーツ）
      if (dv.spring && tg.dodgeT <= 0) launchUp(ctx, M[m.o], tg, dv.spring);
      if (rec)
        E.push({
          f: ctx.fi,
          from: m.o,
          hit: true,
          boom: true,
          kind: dv.spring ? 'spring' : 'mine',
          tx: m.x,
          ty: m.y,
          rad: 30,
          dmg: 0,
        });
      return false;
    }
    return true;
  });
  if (ctx.decoys.length) ctx.decoys = ctx.decoys.filter((dc) => (dc.life -= dt) > 0);
  ctx.turrets = ctx.turrets.filter((tu) => {
    tu.life -= dt;
    if (tu.life <= 0) return false;
    tu.cd -= dt;
    const tg = M[1 - tu.o];
    if (tu.cd <= 0 && Math.hypot(tg.x - tu.x, tg.y - tu.y) <= tu.dv.range && !segBlocked(tu.x, tu.y, tg.x, tg.y, obs)) {
      tu.cd = tu.dv.rate;
      spawn(ctx, M[tu.o], tg.x, tg.y, tu.dv, tu.dv.dmg, 'turret', false, tu.x, tu.y);
    }
    return true;
  });
}
