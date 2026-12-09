// フェーズ3：武器を撃つ
import { hurt, launchUp, spawn } from './combat';
import { lobSalvo } from './devices';
import { clamp } from './geometry';
import { aimPoint, bankAim, losOK } from './queries';
import { facingOK, partArc, turnFace } from './facing';
import { qmul } from './quirks';
import { foe } from './team';
import type { World } from './world';

/** 各マシンの武器（近接・射撃・副武器）を撃つ */
export function fireWeapons(ctx: World): void {
  const { M, dt, rec, E, r } = ctx;
  for (let i = 0; i < M.length; i++) {
    const me = M[i],
      en = foe(ctx, i),
      p = me.s.p,
      d = Math.hypot(en.x - me.x, en.y - me.y);
    if (me.hp <= 0 || (ctx.team && en.hp <= 0)) continue;
    // 癖：再使用待ちの減る速さ（ADR-120、癖がなければ 1 倍）
    const cdk = me.q ? qmul(ctx, me, 'cd') : 1;
    me.cd -= dt * cdk;
    me.scd -= dt * cdk;
    const w = p.main,
      reach = w.melee ? w.range + en.s.r : w.range,
      busy = (((me as unknown as { siegeT?: number }).siegeT ?? 0) > 0 && !(globalThis as unknown as { TRIAL?: Record<string, number> }).TRIAL?.siegeFire) || ((me as unknown as { parryT?: number }).parryT ?? 0) > 0 || me.guard || me.dodgeT > 0 || me.windT > 0 || me.focusRec > 0 || me.launched;
    const sb = p.sub;
    // おとり人形があれば狙いがそちらへ向く（なければ相手そのもの）
    // 山なりの砲撃（主武器の radius）は、落ちるまでの時間のぶんだけ先を狙う
    const tgM = aimPoint(ctx, me, en, w.range, w.sh?.spd, w.radius ? w.delay : 0),
      tgS = aimPoint(ctx, me, en, sb.range || 0, sb.sh?.spd);
    // 向きと背後（ADR-169、発射角の統一はADR-211）: 砲は狙う所へ旋回の速さでしか向き直れず、
    // 撃つ物（主・サブの射撃）は、そのパーツの arc の内に狙いがあるときだけ撃てる
    // 溜めている間は溜め始めの狙いへ向いたまま（溜め終わりの一発はその向きへ出る）
    // 光線（rules.beamLock）: 発射の beamLock 秒前までは狙いが相手を追い、そこで止まる（予測線は砲の向きに付いて動く）
    if (me.windT > 0 && me.windAct === 'fire' && w.beam && ctx.beamLock !== null && me.windT > ctx.beamLock) {
      me.aimX = tgM.x;
      me.aimY = tgM.y;
    }
    if (me.windT > 0 && (me.windAct === 'fire' || me.windAct === 'missile')) turnFace(ctx, me, me.aimX, me.aimY);
    else turnFace(ctx, me, tgM.x, tgM.y);
    const sieging = ((me as unknown as { siegeT?: number }).siegeT ?? 0) > 0;
    const aimed = sieging || facingOK(ctx, me, tgM.x, tgM.y, partArc(ctx, w));
    const subAimed = sieging || facingOK(ctx, me, tgS.x, tgS.y, partArc(ctx, sb));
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
        // 狙いが相手を追う規則（beamLock）では、光線は予測線と同じく砲の向きへ出る
        const byFace = ctx.beamLock !== null && me.face !== undefined,
          ax = byFace ? Math.cos(me.face!) : me.aimX - me.x,
          ay = byFace ? Math.sin(me.face!) : me.aimY - me.y,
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
      // 山なりの一斉砲撃（ADR-208）: 弾を飛ばさず、狙った所の周りへ落とす
      if (w.radius) {
        lobSalvo(ctx, me, tele ? me.aimX : tgM.x, tele ? me.aimY : tgM.y, w);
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
    // ため撃ち: 撃てるのに待った分だけ、次の一発の傷と押す距離が増える（使いどころを作戦で決めている構成だけ）
    const charge = (): number => {
      const k = 1 + (me.subCharge ?? 0);
      me.subCharge = 0;
      if (k >= 1.5 && rec) E.push({ f: ctx.fi, from: i, charged: Math.round(k * 10) / 10 });
      return k;
    };
    const fireSub = (tele: boolean) => {
      me.scd = sb.cd;
      const k = charge();
      spawn(
        ctx,
        me,
        tele ? me.aimX : tgS.x,
        tele ? me.aimY : tgS.y,
        k > 1 && sb.kb ? { ...sb, kb: sb.kb * k } : sb,
        sb.dmg * k,
        sb.slow ? 'net' : sb.pull ? 'wire' : 'missile',
        tele,
        me.x,
        me.y,
        tele && dodgedNow,
      );
    };
    if (me.burstLeft > 0) {
      me.burstT -= dt;
      // 連射の残弾も発射角を通る（ADR-211）。向きが合うまで残弾は保持する
      if (me.burstT <= 0 && !me.guard && me.dodgeT <= 0 && aimed) {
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
        // 溜め終わりの一発も発射角を通る（ADR-211）。溜め中は狙いへ向き直るので、通常は合っている
        if (
          d <= reach * 1.1 &&
          facingOK(ctx, me, me.aimX, me.aimY, partArc(ctx, w)) &&
          (w.beam || w.radius || losOK(ctx, me, en))
        )
          shoot(true);
        else me.cd = w.cd * 0.5;
      } else {
        if (d <= sb.range * 1.1 && facingOK(ctx, me, me.aimX, me.aimY, partArc(ctx, sb)) && losOK(ctx, me, en))
          fireSub(true);
        else me.scd = sb.cd * 0.5;
      }
    }
    const free = !busy && !(me.dodgeT > 0 || me.lungeT > 0) && !(me.burstLeft > 0);
    const bank = w.bounce && !w.melee && me.cd <= 0 && !losOK(ctx, me, en) ? bankAim(ctx, me, en, w.range * 1.6) : null;
    if (free && bank && me.cd <= 0 && facingOK(ctx, me, bank[0], bank[1], partArc(ctx, w))) {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      spawn(ctx, me, bank[0], bank[1], w, w.dmg, 'main', false, me.x, me.y);
      if (rec) E.push({ f: ctx.fi, from: i, bank: true });
    } else if (
      free &&
      aimed &&
      d <= reach &&
      me.cd <= 0 &&
      (w.melee || w.beam || w.curve || w.radius || losOK(ctx, me, en))
    ) {
      if (w.melee) melee();
      else if (w.aim) {
        me.windT = w.aim;
        me.windAct = 'fire';
        me.aimX = tgM.x;
        me.aimY = tgM.y;
        me.windStart = ctx.t;
      } else shoot(false);
    }
    // ため撃ち: 撃てる状態で待っている間、たまっていく
    if (me.subHold && ctx.subCharge && me.scd <= 0 && sb.range && !sb.noAuto)
      me.subCharge = Math.min(ctx.subCharge.max, (me.subCharge ?? 0) + ctx.subCharge.perSec * dt);
    // サブ武器: ふだんは射程に入ると自動で撃つ。使いどころを作戦で決める構成（行動 sub のチップがある）は、そのチップが選ばれたときだけ撃つ
    const subGo = !me.subHold || me.act.at === 'sub';
    // サブの射撃も発射角を通る（ADR-211）。置く・落とす型（radius）は向きの決まりの外
    if (
      sb.range &&
      !sb.noAuto &&
      subGo &&
      free &&
      me.windT <= 0 &&
      me.scd <= 0 &&
      d <= sb.range &&
      (sb.radius || subAimed)
    ) {
      if (sb.radius) {
        me.scd = sb.cd;
        me.shots++;
        ctx.bombs.push({
          x: tgS.x,
          y: tgS.y,
          o: i,
          t: sb.delay,
          sb,
          follow: sb.follow || 0,
          k: charge(),
          // 火を残す爆弾・クラスター爆弾は投げ込む（山なりに飛ぶ姿を描くために、投げた所を覚える）
          ...(sb.burn || sb.bomblets ? { sx: me.x, sy: me.y, t0: sb.delay } : {}),
        });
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
