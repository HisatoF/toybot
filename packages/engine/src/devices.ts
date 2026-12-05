// 置く装置（地雷・ばね床・磁石・チャフ・タレット・おとり）とボムの処理をここに集める（ADR-110）。
// 種類の判定・置く・フェーズ5で動かす、のどれもこのファイルだけで済むようにする
import { hurt, launchUp, spawn } from './combat';
import { clamp, segBlocked } from './geometry';
import { blastProps } from './loose';
import { blastBreak } from './breakable';
import type { Machine } from './state';
import { foe } from './team';
import type { ResolvedPart } from './stats';
import type { World } from './world';

/** 足元に置いて踏ませる型（地雷・ばね床） */
export const isMine = (dv: ResolvedPart) => !!dv.max && !dv.rate && !dv.magnet && !dv.chaff && !dv.decoy;
/** その装置を置いた物の一覧（置ける数の判定に使う） */
export const devList = (ctx: World, dv: ResolvedPart) =>
  isMine(dv) ? ctx.mines : dv.magnet ? ctx.magnets : dv.chaff ? ctx.chaffs : dv.decoy ? ctx.decoys : ctx.turrets;

/** 置く溜めが終わったときに装置を置く。ux・uy は相手への向き、d は相手までの距離 */
export function placeDevice(ctx: World, me: Machine, ux: number, uy: number, d: number): void {
  const dv = me.s.p.device,
    i = me.i;
  me.placeCd = dv.cd;
  if (isMine(dv)) ctx.mines.push({ x: me.x, y: me.y, o: i, arm: 0.6 });
  else if (dv.chaff) ctx.chaffs.push({ x: me.x, y: me.y, o: i, life: dv.dur, rad: dv.crad });
  else if (dv.magnet) {
    const L = Math.min(d * 0.5, 140);
    ctx.magnets.push({
      x: clamp(me.x + ux * L, 20, 580),
      y: clamp(me.y + uy * L, 20, 580),
      o: i,
      life: dv.dur,
      dv,
    });
  } else if (dv.decoy) {
    // おとり人形：相手との間、少し横に置く
    const L = Math.min(d * 0.4, 110);
    ctx.decoys.push({
      x: clamp(me.x + ux * L - uy * me.dir * 40, 20, 580),
      y: clamp(me.y + uy * L + ux * me.dir * 40, 20, 580),
      o: i,
      life: dv.dur,
    });
  } else ctx.turrets.push({ x: me.x, y: me.y, o: i, life: dv.dur, cd: 0.3, dv });
}

/** フェーズ5：ボム・地雷・タレット・おとりを進める */
export function updateDevices(ctx: World): void {
  const { M, dt, rec, E, r } = ctx;
  ctx.bombs = ctx.bombs.filter((bo) => {
    const tg0 = foe(ctx, bo.o);
    if (bo.follow > 0) {
      bo.follow -= dt;
      // 追う速さがある弾（ねばねばボム）は、その速さでしか追えない（速い相手は振り切れる）。ないものは真上に付いて回る
      const ch = bo.sb.chase;
      if (ch) {
        const dx = tg0.x - bo.x,
          dy = tg0.y - bo.y,
          d = Math.hypot(dx, dy),
          k = d > 0 ? Math.min(1, (ch * dt) / d) : 0;
        bo.x += dx * k;
        bo.y += dy * k;
      } else {
        bo.x = tg0.x;
        bo.y = tg0.y;
      }
      return true;
    }
    bo.t -= dt;
    if (bo.t > 0) return true;
    const src = M[bo.o];
    // 爆発は、届く所にいる敵の全員に当たる（味方には当たらない）
    for (const tg of ctx.foes[bo.o]) {
      if (ctx.team && tg.hp <= 0) continue;
      if (bo.sb.sky && !(Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r) && !(tg.airT > 0)) {
        // 空からの弾の「読み勝ち」は、狙われていた相手だけ
        if (!ctx.team || tg === tg0) {
          tg.reads++;
          if (rec) E.push({ f: ctx.fi, from: tg.i, read: true, tx: tg.x, ty: tg.y });
        }
      }
      if (!(tg.airT > 0) && Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r)
        hurt(ctx, src, tg, bo.sb.dmg * (bo.k ?? 1) * (0.9 + r() * 0.2), 'bomb', 0, false, false, [bo.x, bo.y]);
    }
    if (ctx.loose.length) blastProps(ctx, bo.x, bo.y, bo.sb.radius);
    if (ctx.brk.length) blastBreak(ctx, bo.x, bo.y, bo.sb.radius, bo.sb.dmg * (bo.k ?? 1), bo.o);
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
    // 踏むのは敵だけ（味方は踏まない）
    const tg = ctx.foes[m.o].find(
      (t) =>
        !(ctx.team && t.hp <= 0) &&
        !t.s.p.legs.hover &&
        !(t.airT > 0) &&
        Math.hypot(t.x - m.x, t.y - m.y) <= t.s.r + (M[m.o].s.p.device.trig || 14),
    );
    if (tg) {
      const dv = M[m.o].s.p.device;
      hurt(ctx, M[m.o], tg, dv.dmg, 'mine', 0, false, false, [m.x, m.y]);
      if (ctx.loose.length) blastProps(ctx, m.x, m.y, 30);
      // ばね床：踏んだ相手を浮かせる（癖パーツ）
      if (dv.spring && tg.dodgeT <= 0) launchUp(ctx, M[m.o], tg, dv.spring, true);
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
    // 射程と見通しの中にいる敵を撃つ
    const tg =
      tu.cd <= 0 &&
      ctx.foes[tu.o].find(
        (t) =>
          !(ctx.team && t.hp <= 0) &&
          Math.hypot(t.x - tu.x, t.y - tu.y) <= tu.dv.range &&
          !segBlocked(tu.x, tu.y, t.x, t.y, ctx.solid),
      );
    if (tg) {
      tu.cd = tu.dv.rate;
      spawn(ctx, M[tu.o], tg.x, tg.y, tu.dv, tu.dv.dmg, 'turret', false, tu.x, tu.y);
    }
    return true;
  });
}
