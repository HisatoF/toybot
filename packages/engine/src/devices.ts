// 置く装置（地雷・ばね床・磁石・チャフ・タレット・おとり）とボムの処理をここに集める（ADR-110）。
// 種類の判定・置く・フェーズ5で動かす、のどれもこのファイルだけで済むようにする
import type { Part } from '@toybot/types';
import { hurt, launchUp, spawn } from './combat';
import { blastShadow, clamp, segBlocked } from './geometry';
import { blastProps } from './loose';
import { blastBreak } from './breakable';
import { fireOn, ignite } from './fire';
import type { Bomb, Machine } from './state';
import { decoyOf } from './queries';
import { foe, sameTeam } from './team';
import { mudStep, placeMud } from './kai';
import type { ResolvedPart } from './stats';
import type { World } from './world';

/** 足元に置いて踏ませる型（地雷・ばね床） */
export const isMine = (dv: ResolvedPart) => !!dv.max && !dv.rate && !dv.magnet && !dv.chaff && !dv.decoy && !dv.mud;
/** その装置を置いた物の一覧（置ける数の判定に使う） */
export const devList = (ctx: World, dv: ResolvedPart) =>
  isMine(dv)
    ? ctx.mines
    : dv.mud
      ? ctx.muds
      : dv.magnet
        ? ctx.magnets
        : dv.chaff
          ? ctx.chaffs
          : dv.decoy
            ? ctx.decoys
            : ctx.turrets;

/** 置く溜めが終わったときに装置を置く。en は相手、ux・uy は相手への向き、d は相手までの距離 */
export function placeDevice(ctx: World, me: Machine, en: Machine, ux: number, uy: number, d: number): void {
  const dv = me.s.p.device,
    i = me.i;
  me.placeCd = dv.cd;
  if (isMine(dv)) ctx.mines.push({ x: me.x, y: me.y, o: i, arm: 0.6 });
  else if (dv.mud) placeMud(ctx, me, en);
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
  } else {
    // 砲台は車体の後ろへ降ろす（ADR-229。自分の体と重ねない）。場の外・障害物の中になるときは足元
    let tx = me.x,
      ty = me.y;
    if (ctx.body && me.head !== undefined) {
      const L = me.s.r + 10,
        bx = me.x - Math.cos(me.head) * L,
        by = me.y - Math.sin(me.head) * L;
      if (
        bx >= 20 &&
        bx <= 580 &&
        by >= 20 &&
        by <= 580 &&
        !ctx.obs.some(([cx, cy, cr]) => Math.hypot(bx - cx, by - cy) < cr + 6)
      )
        [tx, ty] = [bx, by];
    }
    ctx.turrets.push({
      x: tx,
      y: ty,
      o: i,
      life: dv.dur,
      cd: 0.3,
      dv,
      // 砲台は旋回の速さを持つ（ADR-229）。置いたときは相手の方を向く
      ...(ctx.body?.turretTurn ? { face: Math.atan2(en.y - ty, en.x - tx) } : {}),
    });
  }
  if (me.contribution) me.contribution.placed++;
}

/**
 * 山なりの一斉砲撃（主武器、ADR-208）: 狙った所の周りへ、salvo 発を少しずつ遅らせて落とす。障害物を越える。
 * 1 発目は狙った所へ、2 発目からは散らばりの円（scatter）の中のどこかへ落ちる
 */
export function lobSalvo(ctx: World, me: Machine, tx: number, ty: number, w: ResolvedPart): void {
  for (let k = 0; k < (w.salvo || 1); k++) {
    const a = ctx.r() * Math.PI * 2,
      q = k ? Math.sqrt(ctx.r()) * (w.scatter || 0) : 0,
      t = w.delay + k * SALVO_GAP;
    ctx.bombs.push({
      x: clamp(tx + Math.cos(a) * q, 0, 600),
      y: clamp(ty + Math.sin(a) * q, 0, 600),
      o: me.i,
      t,
      t0: t,
      sb: w,
      follow: 0,
      main: true,
      sx: me.x,
      sy: me.y,
    });
    me.shots++;
  }
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: me.i, fire: true, kind: 'main' });
}
/** 一斉砲撃の 1 発ごとの遅れ（秒） */
const SALVO_GAP = 0.12;

/**
 * クラスター爆弾（ADR-209）: 爆発した所から、子爆弾を輪に散らす。輪の向きは毎回変わり、1 個ずつ少し遅れて爆発する。
 * 子爆弾は、傷と半径だけが違う爆弾として扱う（もう一度ばらまかない・火も残さない）
 */
function bomblets(ctx: World, bo: Bomb): Bomb[] {
  const c = bo.sb.bomblets!,
    a0 = ctx.r() * Math.PI * 2,
    part: Part = { ...bo.sb, dmg: bo.sb.dmg * c.k, radius: c.radius, bomblets: undefined, burn: undefined },
    sb = part as ResolvedPart,
    out: Bomb[] = [];
  for (let k = 0; k < c.n; k++) {
    const a = a0 + (k * Math.PI * 2) / c.n,
      q = c.ring * (0.85 + ctx.r() * 0.3),
      t = c.delay + k * BOMBLET_GAP;
    out.push({
      x: clamp(bo.x + Math.cos(a) * q, 0, 600),
      y: clamp(bo.y + Math.sin(a) * q, 0, 600),
      o: bo.o,
      t,
      t0: t,
      sb,
      follow: 0,
      k: bo.k,
      main: bo.main,
      sx: bo.x,
      sy: bo.y,
      child: true,
    });
  }
  return out;
}
/** 子爆弾の 1 個ごとの遅れ（秒） */
const BOMBLET_GAP = 0.05;

/** フェーズ5：ボム・地雷・タレット・おとり・燃える地面を進める */
export function updateDevices(ctx: World): void {
  const { M, dt, rec, E, r } = ctx;
  mudStep(ctx);
  // 爆発で生まれた子爆弾（一覧を回している間は足さず、回し終えてから足す）
  const born: Bomb[] = [];
  ctx.bombs = ctx.bombs.filter((bo) => {
    const tg0 = foe(ctx, bo.o);
    if (bo.follow > 0) {
      // 追う爆弾の目当ては、おとり人形があればそちら（ADR-212）
      const tgF = decoyOf(ctx, tg0) ?? tg0;
      bo.follow -= dt;
      // 追う速さがある弾（ねばねばボム）は、その速さでしか追えない（速い相手は振り切れる）。ないものは真上に付いて回る
      const ch = bo.sb.chase;
      if (ch) {
        const dx = tgF.x - bo.x,
          dy = tgF.y - bo.y,
          d = Math.hypot(dx, dy),
          k = d > 0 ? Math.min(1, (ch * dt) / d) : 0;
        bo.x += dx * k;
        bo.y += dy * k;
      } else {
        bo.x = tgF.x;
        bo.y = tgF.y;
      }
      return true;
    }
    bo.t -= dt;
    if (bo.t > 0) return true;
    const src = M[bo.o],
      // 主武器の山なりの弾は、主武器の傷に数える（傷の種類は mortar）。置く爆弾と同じく、回避の無敵でかわせる
      kind = bo.main ? 'mortar' : 'bomb';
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
      if (
        !(tg.airT > 0) &&
        Math.hypot(tg.x - bo.x, tg.y - bo.y) <= bo.sb.radius + tg.s.r &&
        !(ctx.body && blastShadow(bo.x, bo.y, tg.x, tg.y, ctx.obs))
      )
        hurt(ctx, src, tg, bo.sb.dmg * (bo.k ?? 1) * (0.9 + r() * 0.2), kind, 0, false, false, [bo.x, bo.y]);
    }
    if (ctx.loose.length) blastProps(ctx, bo.x, bo.y, bo.sb.radius);
    if (ctx.brk.length) blastBreak(ctx, bo.x, bo.y, bo.sb.radius, bo.sb.dmg * (bo.k ?? 1), bo.o);
    if (rec)
      E.push({
        f: ctx.fi,
        from: bo.o,
        hit: true,
        boom: true,
        kind,
        tx: bo.x,
        ty: bo.y,
        rad: bo.sb.radius,
        dmg: 0,
      });
    // 燃やす爆弾は、爆発した所に火を残す（ADR-208）
    ignite(ctx, bo.o, bo.x, bo.y, bo.sb.burn, bo.main ? 'main' : 'sub');
    if (bo.sb.bomblets) born.push(...bomblets(ctx, bo));
    return false;
  });
  if (born.length) ctx.bombs.push(...born);
  // 燃える地面（ADR-208）: 触れている敵は、まず 1 回、そのあと決まった間隔で傷を受ける。
  // 回避の無敵の間・浮いている間は受けない。装甲と構えでは減らない（combat.ts の hurt）
  if (ctx.fires.length) {
    // 間隔はフレームの数で数える（秒の足し算の誤差で、間隔が 1 フレームずれないように）
    const gap = Math.max(1, Math.round(ctx.burn.every / dt));
    for (const m of M) {
      if (m.hp <= 0 || m.dodgeT > 0 || m.airT > 0 || ctx.fi < (m.burnAt ?? 0)) continue;
      // 浮いているホバーは燃える地面の上を通れる（ぬかるみ・地雷と同じ。ADR-229）
      if (ctx.body && m.s.p.legs.hover) continue;
      const f = fireOn(ctx, m);
      if (!f) continue;
      m.burnAt = ctx.fi + gap;
      hurt(ctx, M[f.o], m, f.dmg, 'burn', 0, false, true, undefined, false, f.via);
      // どの枠の武装が付けた火か（振り返りの「何にやられたか」に使う）
      if (rec) E[E.length - 1].via = f.via;
    }
    ctx.fires = ctx.fires.filter((f) => (f.life -= dt) > 0);
  }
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
      if (dv.spring && tg.dodgeT <= 0) launchUp(ctx, M[m.o], tg, dv.spring, true, ctx.body ? [m.x, m.y] : undefined);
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
    // タレットの狙いは、おとり人形が射程と見通しの中にあればそちら（ADR-212）
    const dc =
      (tu.cd <= 0 || tu.face !== undefined) &&
      ctx.decoys.find(
        (o) =>
          ctx.foes[tu.o].some((t) => sameTeam(o.o, t.i)) &&
          Math.hypot(o.x - tu.x, o.y - tu.y) <= tu.dv.range &&
          !segBlocked(tu.x, tu.y, o.x, o.y, ctx.solid),
      );
    const tg =
      dc ||
      ((tu.cd <= 0 || tu.face !== undefined) &&
        ctx.foes[tu.o].find(
          (t) =>
            !(ctx.team && t.hp <= 0) &&
            Math.hypot(t.x - tu.x, t.y - tu.y) <= tu.dv.range &&
            !segBlocked(tu.x, tu.y, t.x, t.y, ctx.solid),
        ));
    if (tg && tu.face !== undefined) {
      // 旋回の速さで狙いへ回り、砲の線が相手に乗ってから、砲の向きへ撃つ（ADR-229）
      const want = Math.atan2(tg.y - tu.y, tg.x - tu.x),
        step = ctx.body!.turretTurn! * (Math.PI / 180) * dt;
      let dd = want - tu.face;
      dd = Math.atan2(Math.sin(dd), Math.cos(dd));
      tu.face = Math.abs(dd) <= step ? want : tu.face + Math.sign(dd) * step;
      const off = Math.atan2(Math.sin(want - tu.face), Math.cos(want - tu.face)),
        dist = Math.hypot(tg.x - tu.x, tg.y - tu.y),
        r = 's' in tg ? tg.s.r : 12;
      if (tu.cd <= 0 && Math.abs(Math.sin(off)) * dist <= r + (tu.dv.sh?.size ?? 0) && Math.cos(off) > 0) {
        tu.cd = tu.dv.rate;
        spawn(
          ctx,
          M[tu.o],
          tu.x + Math.cos(tu.face) * dist,
          tu.y + Math.sin(tu.face) * dist,
          tu.dv,
          tu.dv.dmg,
          'turret',
          false,
          tu.x,
          tu.y,
        );
      }
    } else if (tg) {
      tu.cd = tu.dv.rate;
      spawn(ctx, M[tu.o], tg.x, tg.y, tu.dv, tu.dv.dmg, 'turret', false, tu.x, tu.y);
    }
    return true;
  });
}
