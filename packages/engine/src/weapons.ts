// フェーズ3：武器を撃つ
import { hurt, launchUp, spawn } from './combat';
import { clamp } from './geometry';
import { aimPoint, bankAim, losOK } from './queries';
import { qmul } from './quirks';
import type { World } from './world';

/** 各マシンの武器（近接・射撃・副武器）を撃つ */
export function fireWeapons(ctx: World): void {
  const { M, dt, rec, E, r } = ctx;
  for (let i = 0; i < 2; i++) {
    const me = M[i],
      en = M[1 - i],
      p = me.s.p,
      d = Math.hypot(en.x - me.x, en.y - me.y);
    if (me.hp <= 0) continue;
    // 癖：再使用待ちの減る速さ（ADR-120、癖がなければ 1 倍）
    const cdk = me.q ? qmul(ctx, me, 'cd') : 1;
    me.cd -= dt * cdk;
    me.scd -= dt * cdk;
    const w = p.main,
      reach = w.melee ? w.range + en.s.r : w.range,
      busy = me.guard || me.dodgeT > 0 || me.windT > 0 || me.focusRec > 0 || me.launched;
    const sb = p.sub;
    // おとり人形があれば狙いがそちらへ向く（なければ相手そのもの）
    const tgM = aimPoint(ctx, me, en, w.range, w.sh?.spd),
      tgS = aimPoint(ctx, me, en, sb.range || 0, sb.sh?.spd);
    // 近接：当たり判定はそのまま（踏み込みで届く）
    const melee = () => {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      me.shots++;
      if (en.airT > 0) {
        if (rec) E.push({ f: ctx.fi, from: i, hit: false, kind: 'main', tx: en.x, ty: en.y });
      } else if (r() < 0.95) {
        const dg = en.dodgeT > 0;
        hurt(ctx, me, en, w.dmg * (0.9 + r() * 0.2), 'main', w.kb);
        if (w.launch && !dg) launchUp(ctx, me, en, w.launch);
      } else if (rec) E.push({ f: ctx.fi, from: i, hit: false, kind: 'main', tx: en.x, ty: en.y });
    };
    // 溜めのある弾は、溜め始めに相手がいた場所へ撃つ（溜め中に避ければ外れる）
    const dodgedNow = en.evDodge >= me.windStart;
    const shoot = (tele: boolean) => {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      if (w.beam) {
        const ax = me.aimX - me.x,
          ay = me.aimY - me.y,
          al = Math.hypot(ax, ay) || 1,
          ex = me.x + (ax / al) * w.range,
          ey = me.y + (ay / al) * w.range;
        me.shots++;
        const vx = ex - me.x,
          vy = ey - me.y,
          L2 = vx * vx + vy * vy,
          k = clamp(((en.x - me.x) * vx + (en.y - me.y) * vy) / L2, 0, 1),
          qx = me.x + vx * k - en.x,
          qy = me.y + vy * k - en.y;
        if (rec) E.push({ f: ctx.fi, from: i, beam: true, sx: me.x, sy: me.y, ex, ey });
        if (Math.hypot(qx, qy) < en.s.r + 5 && !(en.airT > 0))
          hurt(ctx, me, en, w.dmg * (0.9 + r() * 0.2), 'main', 0, true);
        else if (dodgedNow) {
          en.reads++;
          if (rec) E.push({ f: ctx.fi, from: en.i, read: true, tx: en.x, ty: en.y });
        }
        return;
      }
      spawn(
        ctx,
        me,
        tele ? me.aimX : tgM.x,
        tele ? me.aimY : tgM.y,
        w,
        w.dmg,
        'main',
        tele,
        me.x,
        me.y,
        tele && dodgedNow,
      );
      if (w.sh.burst! > 1) {
        me.burstLeft = w.sh.burst! - 1;
        me.burstT = w.sh.bgap!;
      }
    };
    const fireSub = (tele: boolean) => {
      me.scd = sb.cd;
      spawn(
        ctx,
        me,
        tele ? me.aimX : tgS.x,
        tele ? me.aimY : tgS.y,
        sb,
        sb.dmg,
        sb.slow ? 'net' : sb.pull ? 'wire' : 'missile',
        tele,
        me.x,
        me.y,
        tele && dodgedNow,
      );
    };
    if (me.burstLeft > 0) {
      me.burstT -= dt;
      if (me.burstT <= 0 && !me.guard && me.dodgeT <= 0) {
        spawn(ctx, me, tgM.x, tgM.y, w, w.dmg, 'main', false, me.x, me.y);
        me.burstLeft--;
        me.burstT = w.sh.bgap!;
      }
    }
    if (me.pendingShot) {
      const ps = me.pendingShot;
      me.pendingShot = null;
      me.evAtk = ctx.t;
      if (ps === 'fire') {
        if (d <= reach * 1.1 && (w.beam || losOK(ctx, me, en))) shoot(true);
        else me.cd = w.cd * 0.5;
      } else {
        if (d <= sb.range * 1.1 && losOK(ctx, me, en)) fireSub(true);
        else me.scd = sb.cd * 0.5;
      }
    }
    const free = !busy && !(me.dodgeT > 0 || me.lungeT > 0) && !(me.burstLeft > 0);
    const bank = w.bounce && !w.melee && me.cd <= 0 && !losOK(ctx, me, en) ? bankAim(ctx, me, en, w.range * 1.6) : null;
    if (free && bank && me.cd <= 0) {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      spawn(ctx, me, bank[0], bank[1], w, w.dmg, 'main', false, me.x, me.y);
      if (rec) E.push({ f: ctx.fi, from: i, bank: true });
    } else if (free && d <= reach && me.cd <= 0 && (w.melee || w.beam || w.curve || losOK(ctx, me, en))) {
      if (w.melee) melee();
      else if (w.aim) {
        me.windT = w.aim;
        me.windAct = 'fire';
        me.aimX = tgM.x;
        me.aimY = tgM.y;
        me.windStart = ctx.t;
      } else shoot(false);
    }
    if (sb.range && !sb.noAuto && free && me.windT <= 0 && me.scd <= 0 && d <= sb.range) {
      if (sb.radius) {
        me.scd = sb.cd;
        me.shots++;
        ctx.bombs.push({ x: tgS.x, y: tgS.y, o: i, t: sb.delay, sb, follow: sb.follow || 0 });
      } else if (losOK(ctx, me, en)) {
        if (sb.aim) {
          me.windT = sb.aim;
          me.windAct = 'missile';
          me.aimX = tgS.x;
          me.aimY = tgS.y;
          me.windStart = ctx.t;
        } else fireSub(false);
      }
    }
  }
  // 弾を動かす
}
