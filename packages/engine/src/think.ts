// フェーズ1：判断と移動の向き
import type { Obstacle } from '@toybot/types';
import { pick, setRule } from './chips';
import { hurt, spawn } from './combat';
import { clamp } from './geometry';
import { isMine } from './queries';
import type { World } from './world';

/** 各マシンが待ち時間を進め、溜めを解決し、チップで行動を選んで速度を決める */
export function thinkAndSteer(ctx: World): void {
  const { M, dt, rec, E, obs, r, guardMax: GUARD_MAX } = ctx;
  for (let i = 0; i < 2; i++) {
    const me = M[i],
      en = M[1 - i],
      dx = en.x - me.x,
      dy = en.y - me.y,
      d = Math.hypot(dx, dy) || 1,
      ux = dx / d,
      uy = dy / d,
      w = me.s.p.main;
    me.dodgeCd -= dt;
    me.lungeCd -= dt;
    me.jumpCd = (me.jumpCd || 0) - dt;
    me.guardCd -= dt;
    me.placeCd -= dt;
    me.focusCd -= dt;
    if (me.focusT > 0) {
      me.focusT -= dt;
      if (me.focusT <= 0) {
        me.focusRec = 1.0;
        me.evAtk = ctx.t;
      }
    }
    if (me.focusRec > 0) me.focusRec -= dt;
    if (me.hackT) me.hackT = Math.max(0, me.hackT - dt);
    if (me.windT > 0) {
      me.windT -= dt;
      if (me.windT <= 0) {
        if (me.windAct === 'lunge') {
          me.lungeT = 0.5;
          me.lungeCd = 3.5;
        } else if (me.windAct === 'fire' || me.windAct === 'missile') {
          me.pendingShot = me.windAct;
        } else if (me.windAct === 'jump') {
          const J = me.s.jump!;
          me.airT = J.air;
          me.airMax = J.air;
          me.launched = false;
          me.jumpCd = J.cd;
          const L = Math.hypot(dx, dy) || 1;
          me.jx = dx / L;
          me.jy = dy / L;
          me.jv = Math.min(d, J.dist) / J.air;
        } else if (me.windAct === 'place') {
          const dv = me.s.p.device;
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
          me.evAtk = ctx.t;
        }
        me.windAct = null;
      }
    }
    const locked = me.dodgeT > 0 || me.lungeT > 0 || me.windT > 0 || me.airT > 0;
    if (!locked) {
      // 防御 → 攻撃 → 移動 の順に、それぞれの役割の中で上から1枚選ぶ（役割どうしは同時に効く）
      const [dfa, dfk] = pick(ctx, me, en, d, 'df');
      setRule(ctx, me, 'df', dfk, dfa);
      const wasG = me.guard;
      me.guard = dfa === 'guard';
      if (me.guard) {
        me.guardT += dt;
        if (me.guardT >= GUARD_MAX) {
          me.guard = false;
          me.guardT = 0;
          me.guardCd = me.s.p.defense.gcd;
        }
      } else me.guardT = 0;
      if (wasG && !me.guard) me.evGuard = ctx.t;
      if (dfa === 'dodge') {
        me.dodgeT = 0.35;
        me.dodgeCd = me.s.p.legs.dodgeCd;
        me.dx = -uy * me.dir;
        me.dy = ux * me.dir;
        me.evDodge = ctx.t;
        me.uses++;
        if (me.s.p.legs.blink) {
          // テレポ：回避の代わりに相手の背後へ瞬間移動し、一瞬だけ当たらない
          const R = me.s.r,
            k = en.s.r + R + 24,
            sx = me.x,
            sy = me.y;
          me.x = clamp(en.x + ux * k, R, 600 - R);
          me.y = clamp(en.y + uy * k, R, 600 - R);
          me.dodgeT = 0.15;
          me.dx = 0;
          me.dy = 0;
          if (rec) E.push({ f: ctx.fi, from: i, blink: true, sx, sy, tx: me.x, ty: me.y });
        }
      }
      if (!me.guard && dfa !== 'dodge') {
        const [ata, atk] = pick(ctx, me, en, d, 'at');
        setRule(ctx, me, 'at', atk, ata);
        if (ata === 'lunge' || ata === 'place' || ata === 'jump') {
          me.windT = ata === 'lunge' ? me.s.p.main.lwind || 0.35 : ata === 'jump' ? me.s.jump!.wind : 0.3;
          me.windAct = ata;
          me.uses++;
        }
        if (ata === 'focus') {
          me.focusT = 2;
          me.focusCd = 6;
          me.uses++;
        }
        if (ata === 'finish') {
          const sb = me.s.p.sub,
            ch = ctx.t - me.lastHit <= 1.5 ? Math.min(me.chainN, sb.maxChain) : 0;
          me.scd = sb.cd;
          me.uses++;
          spawn(ctx, me, en.x, en.y, sb, sb.dmg + sb.perChain * ch, 'finish', false, me.x, me.y);
          me.chainN = 0;
          if (rec) E.push({ f: ctx.fi, from: i, finish: true, n: ch, tx: me.x, ty: me.y });
        }
      } else setRule(ctx, me, 'at', -1, null);
      const [mva, mvk] = pick(ctx, me, en, d, 'mv');
      setRule(ctx, me, 'mv', mvk, mva);
    }
    me.tally[me.act.mv as string] = (me.tally[me.act.mv as string] || 0) + dt;
    if (me.guard) me.tally._guard = (me.tally._guard || 0) + dt;
    me.dirT -= dt;
    if (me.dirT <= 0) {
      me.dir *= -1;
      me.dirT = 1.5 + r();
    }
    if (me.slowT > 0) me.slowT -= dt;
    let vx = 0,
      vy = 0,
      sp = me.s.spd * (me.guard ? 0.5 : 1) * (me.slowT > 0 ? 0.5 : 1);
    const mv = me.act.mv;
    if (me.airT > 0) {
      vx = me.jx;
      vy = me.jy;
      sp = me.jv;
      me.airT -= dt;
      // 着地：衝撃波で周りを押しのける（高さを遊びに入れる最初の一手）
      if (me.airT <= 0 && me.launched) {
        me.launched = false;
      } else if (me.airT <= 0) {
        const J = me.s.jump!,
          dd = Math.hypot(en.x - me.x, en.y - me.y);
        me.evAtk = ctx.t;
        if (dd <= J.rad + en.s.r && en.airT <= 0) {
          const save = en.s.noKB;
          en.s.noKB = false;
          hurt(ctx, me, en, J.dmg, 'quake', J.kb, true);
          en.s.noKB = save;
        }
        if (rec)
          E.push({ f: ctx.fi, from: i, hit: true, boom: true, kind: 'quake', tx: me.x, ty: me.y, rad: J.rad, dmg: 0 });
      }
    } else if (me.dodgeT > 0) {
      vx = me.dx;
      vy = me.dy;
      sp = me.s.spd * 3;
      me.dodgeT -= dt;
    } else if (me.lungeT > 0) {
      vx = ux;
      vy = uy;
      sp = me.s.spd * 2.5;
      me.lungeT -= dt;
      if (d < me.s.r + en.s.r + 8) {
        vx = 0;
        vy = 0;
      }
      if (me.lungeT <= 0) me.evAtk = ctx.t;
    } else {
      if (me.windT > 0) sp *= 0.25;
      if (mv === 'approach') {
        if (d > me.s.r + en.s.r + 6) {
          vx = ux;
          vy = uy;
        }
      } else if (mv === 'retreat') {
        vx = -ux - uy * me.dir * 0.5;
        vy = -uy + ux * me.dir * 0.5;
      } else if (mv === 'strafe') {
        const k = clamp((d - w.range * 0.8) / 100, -1, 1);
        vx = -uy * me.dir + ux * k;
        vy = ux * me.dir + uy * k;
      } else if (mv === 'keep') {
        const k = clamp((d - w.range * 0.85) / 40, -1, 1);
        vx = ux * k;
        vy = uy * k;
      } else if (mv === 'hide') {
        let best: Obstacle | null = null,
          bd = 1e9;
        for (const o of obs) {
          const dd = Math.hypot(o[0] - me.x, o[1] - me.y);
          if (dd < bd) {
            bd = dd;
            best = o;
          }
        }
        // hide はステージに障害物があるときだけ選べる（usable）ので best は必ずある
        best = best!;
        const ex = best[0] - en.x,
          ey = best[1] - en.y,
          el = Math.hypot(ex, ey) || 1,
          tx = best[0] + (ex / el) * (best[2] + me.s.r + 6),
          ty = best[1] + (ey / el) * (best[2] + me.s.r + 6),
          tl = Math.hypot(tx - me.x, ty - me.y);
        if (tl > 6) {
          vx = (tx - me.x) / tl;
          vy = (ty - me.y) / tl;
        }
      }
    }
    // 壁に追い詰められたら壁沿いに逃げる（速いマシンが隅で捕まらないように）
    if (mv === 'retreat' || mv === 'keep') {
      const W = me.s.r + 50;
      if ((me.x < W && vx < 0) || (me.x > 600 - W && vx > 0)) {
        vy += (vy >= 0 ? 1 : -1) * Math.abs(vx);
        vx = 0;
      }
      if ((me.y < W && vy < 0) || (me.y > 600 - W && vy > 0)) {
        vx += (vx >= 0 ? 1 : -1) * Math.abs(vy);
        vy = 0;
      }
    }
    const n = Math.hypot(vx, vy);
    if (n > 1) {
      vx /= n;
      vy /= n;
    }
    me.vx = vx * sp;
    me.vy = vy * sp;
  }
}
