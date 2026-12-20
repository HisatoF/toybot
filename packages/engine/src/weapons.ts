// フェーズ3：武器を撃つ
import { jetting } from './comet';
import { techOn } from './tech-dmg';
import { canFireSub } from './chips';
import { hurt, launchUp, spawn } from './combat';
import { justDefense, justInTime } from './just-defense';
import { lobSalvo } from './devices';
import { clamp } from './geometry';
import { aimPoint, bankAim, losOK } from './queries';
import { facingOK, partArc, subAng, turnFace, turnSub } from './facing';
import { qmul } from './quirks';
import { stopIdle, stopShot } from './stops';
import { foe } from './team';
import { takeGlare } from './kai';
import { couchAim, couched, joustMiss, joustMul, lanceParried, tilting } from './joust';
import { dodgeAngle } from './drive';
import type { Machine } from './state';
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
    if (me.burstLeft > 0) me.burstT -= dt;
    const w = p.main,
      reach = w.melee ? w.range + en.s.r : w.range;
    const sb = p.sub;
    // おとり人形があれば狙いがそちらへ向く（なければ相手そのもの）
    // 山なりの砲撃（主武器の radius）は、落ちるまでの時間のぶんだけ先を狙う
    const tgM = aimPoint(ctx, me, en, w.range, w.sh?.spd, w.radius ? w.delay : 0, d),
      tgS = aimPoint(ctx, me, en, sb.range || 0, sb.sh?.spd, 0, d);
    // 向きと背後（ADR-169、発射角の統一はADR-211）: 砲は狙う所へ旋回の速さでしか向き直れず、
    // 撃つ物（主・サブの射撃）は、そのパーツの arc の内に狙いがあるときだけ撃てる
    // 溜めている間は溜め始めの狙いへ向いたまま（溜め終わりの一発はその向きへ出る）
    // 光線（rules.beamLock）: 発射の beamLock 秒前までは狙いが相手を追い、そこで止まる（予測線は砲の向きに付いて動く）
    if (me.windT > 0 && me.windAct === 'fire' && w.beam && me.windT > ctx.beamLock) {
      me.aimX = tgM.x;
      me.aimY = tgM.y;
    }
    if (me.windT > 0 && (me.windAct === 'fire' || me.windAct === 'missile')) turnFace(ctx, me, me.aimX, me.aimY);
    // いっきうちランス（ADR-281）: 踏み込みの溜めの間に、槍をすれ違う側へ構える。突っ込み始めたら、槍の向きは変えない
    else if (couched(me) && me.face !== undefined) {
      if (!tilting(me)) me.face = dodgeAngle(me.face, couchAim(ctx, me, en), dt, me.dir);
    } else turnFace(ctx, me, tgM.x, tgM.y);
    // 背負い物の回転台は、サブ武器の狙いへ回る（ADR-229）。溜めている間は溜め始めの狙いへ
    if (me.windT > 0 && me.windAct === 'missile') turnSub(ctx, me, me.aimX, me.aimY);
    else turnSub(ctx, me, tgS.x, tgS.y);
    // 防御・集中後の休止・打ち上げ中は、溜め終わりの一発も中断する。連射の残弾は保持する。
    if (me.guard || me.dodgeT > 0 || jetting(me) || me.focusRec > 0 || me.launched) {
      me.pendingShot = null;
      continue;
    }
    const busy = me.windT > 0 || me.lungeT > 0;
    // 砲撃態勢（ADR-216）の間は、向きに関係なく撃てる
    const sieging = !!me.tech && techOn(me, 'siege');
    // 撃つ主武器は、砲の線が相手の体（＋弾の大きさ・広がり）に乗ってから撃つ（ADR-229）。近接・山なりは別
    // 旋回は毎フレーム続ける。発射角と砲の線を調べるのは、引き金を引けるときだけ。
    const burst = !busy && me.burstLeft > 0 && me.burstT <= 0;
    let aimed = sieging;
    if (
      !sieging &&
      (burst || (!busy && me.cd <= 0 && d <= reach)) &&
      facingOK(ctx, me, tgM.x, tgM.y, partArc(ctx, w))
    ) {
      if (w.melee) aimed = armTouches(ctx, me, en, w.range);
      else if (w.radius) aimed = true;
      else {
        const tol =
          en.s.r + (w.sh?.size ?? 0) + d * Math.sin(Math.min(Math.PI / 2, (w.spread ?? w.sh?.spread ?? 0) / 2));
        aimed = onBarrel(ctx, me, tgM.x, tgM.y, tol);
      }
    }
    // 近接：当たり判定はそのまま（踏み込みで届く）
    const melee = () => {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      me.shots++;
      if (en.airT > 0) {
        stopShot(me, 'air');
        if (rec) E.push({ f: ctx.fi, from: i, hit: false, kind: 'main', tx: en.x, ty: en.y });
      } else if (r() < 0.95) {
        const dg = en.dodgeT > 0;
        stopShot(me, dg ? 'dodge' : 'hit');
        // いっきうちランス（ADR-281）: 助走が長いほど、傷と押しが大きい。構えた盾にはじかれると助走は無駄になる。
        // よけられるか、はじかれると（読まれると）、次の踏み込みまでが長くなる
        const run = w.joust ? joustMul(me, lanceParried(ctx, me, en)) : 1;
        if (dg) joustMiss(me);
        const blocked = hurt(ctx, me, en, w.dmg * run * (0.9 + r() * 0.2), 'main', w.kb && w.kb * run, !!w.aim);
        if (w.launch && !dg && !blocked) launchUp(ctx, me, en, w.launch);
      } else {
        stopShot(me, 'aim');
        if (rec) E.push({ f: ctx.fi, from: i, hit: false, kind: 'main', tx: en.x, ty: en.y });
      }
    };
    // 溜めのある弾は、溜め始めに相手がいた場所へ撃つ（溜め中に避ければ外れる）
    const dodgedNow = en.evDodge >= me.windStart;
    const justMiss = () => dodgedNow && en.airT <= 0 && en.dodgeX !== undefined && justInTime(ctx, ctx.t - en.evDodge);
    const shoot = (tele: boolean) => {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      if (w.beam) {
        // 狙いが相手を追う規則（beamLock）では、光線は予測線と同じく砲の向きへ出る
        // 物としての本来の動き（ADR-229）では、光線はいつも砲口から砲の向きへ出る
        const byFace = me.face !== undefined,
          [ox, oy] = muzzle(ctx, me),
          ax = byFace ? Math.cos(me.face!) : me.aimX - me.x,
          ay = byFace ? Math.sin(me.face!) : me.aimY - me.y,
          al = Math.hypot(ax, ay) || 1,
          ex = me.x + (ax / al) * w.range,
          ey = me.y + (ay / al) * w.range;
        me.shots++;
        const vx = ex - ox,
          vy = ey - oy,
          L2 = vx * vx + vy * vy || 1;
        const touches = (x: number, y: number) => {
          const k = clamp(((x - ox) * vx + (y - oy) * vy) / L2, 0, 1);
          return Math.hypot(ox + vx * k - x, oy + vy * k - y) < en.s.r + 5;
        };
        if (rec) E.push({ f: ctx.fi, from: i, beam: true, sx: ox, sy: oy, ex, ey });
        const beamHit = touches(en.x, en.y) && !(en.airT > 0);
        stopShot(me, beamHit ? 'hit' : en.airT > 0 ? 'air' : dodgedNow ? 'dodge' : 'aim');
        if (beamHit) hurt(ctx, me, en, w.dmg * (0.9 + r() * 0.2), 'main', 0, true);
        else if (justMiss() && touches(en.dodgeX!, en.dodgeY!)) justDefense(ctx, en, 'dodge');
        return;
      }
      // 山なりの一斉砲撃（ADR-208）: 弾を飛ばさず、狙った所の周りへ落とす
      if (w.radius) {
        lobSalvo(ctx, me, tele ? me.aimX : tgM.x, tele ? me.aimY : tgM.y, w);
        return;
      }
      const [mx, my] = muzzle(ctx, me),
        [px, py] = alongBarrel(ctx, me, tele ? me.aimX : tgM.x, tele ? me.aimY : tgM.y);
      spawn(ctx, me, px, py, w, w.dmg, 'main', tele, mx, my);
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
      const [px, py] = alongBody(ctx, me, tele ? me.aimX : tgS.x, tele ? me.aimY : tgS.y);
      spawn(
        ctx,
        me,
        px,
        py,
        k > 1 && sb.kb ? { ...sb, kb: sb.kb * k } : sb,
        sb.dmg * k,
        sb.slow ? 'net' : sb.pull ? 'wire' : 'missile',
        tele,
        me.x,
        me.y,
      );
    };
    // いっきうちランス（ADR-281）: 突っ込む間に槍先が届いたら、その場で 1 回だけ突く（踏み込みは終えず、そのまま走り抜ける）。
    // 踏み込みは踏み込みの待ちで数えるので、主武器の待ちは問わない
    if (tilting(me) && me.runX !== undefined && d <= reach && armTouches(ctx, me, en, w.range)) {
      me.lungeEnd = ctx.t;
      me.evAtk = ctx.t;
      melee();
      me.runX = undefined;
    }
    // 連射の残弾も発射角を通る（ADR-211）。向きが合うまで残弾は保持する
    if (burst && aimed) {
      const [mx, my] = muzzle(ctx, me),
        [px, py] = alongBarrel(ctx, me, tgM.x, tgM.y);
      spawn(ctx, me, px, py, w, w.dmg, 'main', false, mx, my);
      me.burstLeft--;
      me.burstT = w.sh.bgap!;
    }
    if (me.pendingShot) {
      const ps = me.pendingShot;
      me.pendingShot = null;
      me.evAtk = ctx.t;
      if (ps === 'fire' && w.melee) {
        // 振りかぶりのある近接（ADR-235）: 振り終わりに腕が届いていれば当たる。溜めの間に回避で抜けられたら空振り（読み勝ち）
        if (armTouches(ctx, me, en, w.range)) melee();
        else {
          me.cd = w.cd * 0.5;
          if (justMiss() && armTouches(ctx, me, en, w.range, en.dodgeX, en.dodgeY)) justDefense(ctx, en, 'dodge');
        }
      } else if (ps === 'fire') {
        // 溜め終わりの一発も発射角を通る（ADR-211）。溜め中は狙いへ向き直るので、通常は合っている
        if (
          d <= reach * 1.1 &&
          facingOK(ctx, me, me.aimX, me.aimY, partArc(ctx, w)) &&
          (w.beam || w.radius || losOK(ctx, me, en))
        )
          shoot(true);
        else me.cd = w.cd * 0.5;
      } else {
        if (
          d <= sb.range * 1.1 &&
          facingOK(ctx, me, me.aimX, me.aimY, partArc(ctx, sb), subAng(ctx, me)) &&
          losOK(ctx, me, en)
        )
          fireSub(true);
        else me.scd = sb.cd * 0.5;
      }
    }
    const free = !busy && !(me.burstLeft > 0);
    const bank = w.bounce && !w.melee && me.cd <= 0 && !losOK(ctx, me, en) ? bankAim(ctx, me, en, w.range * 1.6) : null;
    if (
      free &&
      bank &&
      me.cd <= 0 &&
      facingOK(ctx, me, bank[0], bank[1], partArc(ctx, w)) &&
      onBarrel(ctx, me, bank[0], bank[1], (w.sh?.size ?? 0) + 4)
    ) {
      me.cd = w.cd * (me.focusT > 0 ? 0.5 : 1);
      const [mx, my] = muzzle(ctx, me),
        [px, py] = alongBarrel(ctx, me, bank[0], bank[1]);
      spawn(ctx, me, px, py, w, w.dmg, 'main', false, mx, my);
      if (rec) E.push({ f: ctx.fi, from: i, bank: true });
    } else if (
      free &&
      aimed &&
      d <= reach &&
      me.cd <= 0 &&
      (w.melee || w.beam || w.curve || w.radius || losOK(ctx, me, en))
    ) {
      if (w.melee && !w.aim) melee();
      else if (w.aim) {
        me.windT = w.aim + takeGlare(me);
        me.windAct = 'fire';
        me.aimX = tgM.x;
        me.aimY = tgM.y;
        me.windStart = ctx.t;
      } else shoot(false);
    } else if (free && me.cd <= 0 && !bank)
      // 撃てる状態なのに撃てなかった（振り返り、ADR-237）: 射程の外・砲の向き直り・見通しのどれで止まったか
      stopIdle(me, d > reach ? 'far' : !aimed ? 'turn' : 'los', dt);
    // サブの発射とため撃ちは同じ条件。置く・落とす型（radius）は向きも見通しも問わない。
    if (free && me.windT <= 0 && canFireSub(ctx, me, d)) {
      // サブ武器は車体の向きの扇の内で撃つ。まっすぐ飛ぶ物は前の線が相手に乗ってから（ADR-229）
      if (!sb.radius && !sieging) {
        const a = subAng(ctx, me);
        if (!facingOK(ctx, me, tgS.x, tgS.y, partArc(ctx, sb), a)) continue;
        if (!sb.sh?.home && !onLine(ctx, me, a, tgS.x, tgS.y, en.s.r + (sb.sh?.size ?? 0))) continue;
      }
      if (me.subHold && me.subOrder !== 'fire') {
        // 移動前のチップ選択時にも撃てる状態で、あえて待った分だけ加算する。
        if (me.subOrder === 'wait') {
          const next = (me.subCharge ?? 0) + ctx.subCharge.perSec * dt;
          me.subCharge = next + 1e-9 >= ctx.subCharge.max ? ctx.subCharge.max : next;
        }
      } else if (sb.radius) {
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
      } else if (sb.aim) {
        me.windT = sb.aim + takeGlare(me);
        me.windAct = 'missile';
        me.aimX = tgS.x;
        me.aimY = tgS.y;
        me.windStart = ctx.t;
      } else fireSub(false);
    }
  }
  // 弾を動かす
}

/**
 * 砲口（ADR-229）: 弾は車体の中心ではなく、砲の向きへ体の縁まで出た所から出る。向きの決まりがなければ車体の中心
 */
export function muzzle(ctx: World, me: Machine): [number, number] {
  if (!ctx.body || me.face === undefined) return [me.x, me.y];
  return [me.x + Math.cos(me.face) * me.s.r, me.y + Math.sin(me.face) * me.s.r];
}

/**
 * 弾を砲の向きへ出すときの「狙う先」（ADR-229）: 砲口から砲の向きへ、狙う所までの距離だけ先。spawn はこの向きへ撃ち出す。
 * 決まりがなければ狙う所そのもの（相手へまっすぐ）
 */
function alongBarrel(ctx: World, me: Machine, tx: number, ty: number): [number, number] {
  if (!ctx.body || me.face === undefined) return [tx, ty];
  const [mx, my] = muzzle(ctx, me),
    L = Math.max(1, Math.hypot(tx - mx, ty - my));
  return [mx + Math.cos(me.face) * L, my + Math.sin(me.face) * L];
}

/**
 * 砲の線が狙う所を通るか（ADR-229）: 砲口から砲の向きへ伸ばした線と狙う所の隔たりが tol 以内で、狙う所が前にある。
 * 引き金は砲が狙いに乗ってから引く（向いていないのに撃って外さない）。決まりがなければいつも通る
 */
function onBarrel(ctx: World, me: Machine, tx: number, ty: number, tol: number): boolean {
  if (!ctx.body || me.face === undefined) return true;
  const [mx, my] = muzzle(ctx, me),
    dx = tx - mx,
    dy = ty - my,
    c = Math.cos(me.face),
    s = Math.sin(me.face);
  return dx * c + dy * s > 0 && Math.abs(-dx * s + dy * c) <= tol;
}

/**
 * 近接の腕が相手の体に触れているか（ADR-229）: 腕は車体の縁から砲の向きへ、中心から reach の所まで伸びる棒。
 * 相手の体（円）がその棒に触れたら当たる（腕がよそを向いていれば、近くても当たらない）。決まりがなければいつも通る
 */
function armTouches(ctx: World, me: Machine, en: Machine, reach: number, x = en.x, y = en.y): boolean {
  if (!ctx.body || me.face === undefined) return true;
  const c = Math.cos(me.face),
    s = Math.sin(me.face),
    dx = x - me.x,
    dy = y - me.y,
    t = clamp(dx * c + dy * s, me.s.r, reach),
    qx = dx - c * t,
    qy = dy - s * t;
  return Math.hypot(qx, qy) <= en.s.r;
}

/** サブ武器（背負い物）を、背負い物の向き（回転台か車体）へ出すときの「狙う先」（ADR-229）。決まりがなければ狙う所そのもの */
export function alongBody(ctx: World, me: Machine, tx: number, ty: number): [number, number] {
  const a = ctx.body ? subAng(ctx, me) : undefined;
  if (a === undefined) return [tx, ty];
  const L = Math.max(1, Math.hypot(tx - me.x, ty - me.y));
  return [me.x + Math.cos(a) * L, me.y + Math.sin(a) * L];
}

/** 車体の中心から向き a へ伸ばした線が、狙う所から tol 以内を通るか（ADR-229）。決まり・向きがなければいつも通る */
function onLine(ctx: World, me: Machine, a: number | undefined, tx: number, ty: number, tol: number): boolean {
  if (!ctx.body || a === undefined) return true;
  const dx = tx - me.x,
    dy = ty - me.y,
    c = Math.cos(a),
    s = Math.sin(a);
  return dx * c + dy * s > 0 && Math.abs(-dx * s + dy * c) <= tol;
}
