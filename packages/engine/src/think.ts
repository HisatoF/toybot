// フェーズ1：判断と移動の向き
import { canFireSub, pick, setRule, updateRangeConds, usable } from './chips';
import { hurt, spawn } from './combat';
import { dodgeBlast } from './just-defense';
import { blastShadow, clamp } from './geometry';
import { qmul } from './quirks';
import { placeDevice } from './devices';
import { avoidBlast } from './avoid-blast';
import { avoidFire } from './fire';
import { blastProps } from './loose';
import { losOK } from './queries';
import { foe, hunterOf } from './team';
import { teamMove } from './team-move';
import { takeGlare } from './kai';
import { endLunge, lungeSpec, markRun, passDir, tilting } from './joust';
import { jetStep, jetting, startJet } from './comet';
import { drive, type DriveMode } from './drive';
import { DODGE_SPEED, DODGE_TIME, dodgeDir, turnsOnDodge } from './dodge';
import { facingOK, partArc, subAng } from './facing';
import { alongBody } from './weapons';
import { escapeWall, handAct, moveDir, steer } from './steer';
import { escapeBlocked } from './escape';
import { techMove, techOn, techTick, techTrigger } from './tech';
import type { PaceRule } from '@toybot/types';
import type { Machine } from './state';
import type { World } from './world';

// 先に動いた機体だけが相手の判断に影響しないよう、全機の判断が済むまで行動を反映しない（ADR-253）。
interface Turn {
  me: Machine;
  en: Machine;
  d: number;
  ux: number;
  uy: number;
  /** 防御の判断に使った相手。動作の途中で新たな判断をしないときは null */
  dfBy: Machine | null;
  /** 振り返り用。選び直した札より直前の移動を優先した。 */
  held?: boolean;
  landed?: boolean;
}

export function thinkAndSteer(ctx: World): void {
  const turns: Turn[] = [];
  for (const me of ctx.M) {
    if (ctx.team && me.hp <= 0) continue;
    const en = foe(ctx, me.i),
      dx = en.x - me.x,
      dy = en.y - me.y,
      d = Math.hypot(dx, dy) || 1;
    const turn = { me, en, d, ux: dx / d, uy: dy / d, dfBy: null };
    advance(ctx, turn);
    turns.push(turn);
  }
  for (const turn of turns) turn.dfBy = choose(ctx, turn);
  if (ctx.onChipDecision) {
    const a = turns[0];
    ctx.onChipDecision(a.d, !a.dfBy ? 'busy' : a.held ? 'held' : 'free');
  }
  for (const turn of turns) {
    if (ctx.team && turn.me.hp <= 0) continue;
    actAndSteer(ctx, turn);
  }
  // 着地の命中も両者がこのコマの防御を始めてから判定する。手番で成否を変えない。
  for (const turn of turns) if (turn.landed) land(ctx, turn.me);
}

function land(ctx: World, me: Machine): void {
  const J = me.s.jump!;
  if (ctx.loose.length) blastProps(ctx, me.x, me.y, J.rad);
  for (const tg of ctx.foes[me.i]) {
    if ((ctx.team && tg.hp <= 0) || tg.airT > 0) continue;
    if (Math.hypot(tg.x - me.x, tg.y - me.y) > J.rad + tg.s.r) {
      dodgeBlast(ctx, tg, me.x, me.y, J.rad);
      continue;
    }
    if (ctx.body && blastShadow(me.x, me.y, tg.x, tg.y, ctx.obs)) continue;
    const save = tg.s.noKB;
    tg.s.noKB = false;
    hurt(ctx, me, tg, J.dmg, 'quake', J.kb, true);
    tg.s.noKB = save;
  }
  if (ctx.rec)
    ctx.E.push({ f: ctx.fi, from: me.i, hit: true, boom: true, kind: 'quake', tx: me.x, ty: me.y, rad: J.rad, dmg: 0 });
}

// 30分の1秒ずつ引いたときの端数で、集中や休止が1フレーム長引かないようにする。
const countdown = (remaining: number, dt: number) => (remaining <= dt + 1e-9 ? 0 : remaining - dt);

/** 全機の待ち時間と溜めを同じ時点まで進める。発射待ちの攻撃は武器の処理まで残る。 */
function advance(ctx: World, { me, en, d, ux, uy }: Turn): void {
  const { dt, E } = ctx;
  me.dodgeCd -= dt;
  me.lungeCd -= dt;
  me.jumpCd = (me.jumpCd || 0) - dt;
  me.guardCd -= dt;
  me.placeCd -= dt;
  me.focusCd = countdown(me.focusCd, dt);
  me.turnCd -= dt;
  if (me.tech) techTick(me, dt, ctx.fi, ctx.rec ? E : null, !!ctx.body);
  if (me.sideT) me.sideT = Math.max(0, me.sideT - dt);
  if (me.focusRec > 0) me.focusRec = countdown(me.focusRec, dt);
  if (me.focusT > 0) {
    me.focusT = countdown(me.focusT, dt);
    if (me.focusT <= 0) {
      me.focusRec = Math.max(me.focusRec, 1);
      me.evAtk = ctx.t;
    }
  }
  if (me.hackT) me.hackT = Math.max(0, me.hackT - dt);
  if (me.windT > 0) {
    me.windT -= me.q ? dt * qmul(ctx, me, 'wind') : dt;
    if (me.windT <= 0) {
      if (me.windAct === 'lunge') {
        me.lungeT = 0.5;
        me.lungeCd = lungeSpec(me)[1];
        markRun(me);
      } else if (me.windAct === 'fire' || me.windAct === 'missile') {
        me.pendingShot = me.windAct;
      } else if (me.windAct === 'jump') {
        const J = me.s.jump!;
        me.airT = J.air;
        me.airMax = J.air;
        me.launched = false;
        // 届く距離の外から跳ぶときは跳び込み：遠くまで跳ぶが、次に跳べるまでが長い（ADR-144）
        const far = d >= J.dist + 40;
        me.jumpCd = far ? J.cd * ctx.leap.cd : J.cd;
        me.jx = ux;
        me.jy = uy;
        me.jv = Math.min(far ? d - en.s.r - me.s.r : d, J.dist * (far ? ctx.leap.mul : 1)) / J.air;
      } else if (me.windAct === 'place') {
        placeDevice(ctx, me, en, ux, uy, d);
        me.evAtk = ctx.t;
      }
      me.windAct = null;
    }
  }
  updateRangeConds(ctx, me, d, en);
}

/** 防御 → 攻撃 → 移動。ここでは行動の選択だけを記録し、相手から見える盾・回避・溜めはまだ変えない。 */
function choose(ctx: World, turn: Turn): Machine | null {
  const { me, en, d, ux, uy } = turn;
  const hand = ctx.manual?.[me.i];
  if (me.subHold) me.subOrder = undefined;
  // 溜めは発射フレームまで一つの動作。同時に溜めた両者が直前に盾に替えて撃てなくなるのを防ぐ。
  if (me.dodgeT > 0 || jetting(me) || me.lungeT > 0 || me.windT > 0 || me.pendingShot || me.airT > 0) return null;
  if (me.tech) {
    techTrigger(ctx, me, en, d);
    if (techOn(me, 'siege') || techOn(me, 'drift')) return null;
  }
  // チーム戦の守りは、自分を狙っているもう1台の敵も見る（ADR-207）
  const alt = hunterOf(ctx, me, en);
  let [dfa, dfk, dfBy] = pick(ctx, me, en, d, 'df', alt);
  if (dfa === 'guard' && me.guardT + ctx.dt >= ctx.guardMax) {
    me.guardCd = me.s.p.defense.gcd;
    [dfa, dfk, dfBy] = pick(ctx, me, en, d, 'df', alt);
  }
  setRule(ctx, me, 'df', dfk, dfa);
  if (dfa !== 'guard' && dfa !== 'dodge') {
    const [ata, atk] = pick(ctx, me, en, d, 'at');
    setRule(ctx, me, 'at', atk, ata);
    if (me.subHold) {
      if (ata === 'sub') me.subOrder = 'fire';
      else if (canFireSub(ctx, me, d)) me.subOrder = 'wait';
    }
  } else setRule(ctx, me, 'at', -1, null);
  let [mva, mvk] = hand ? [handAct(hand, ux, uy), -1] : pick(ctx, me, en, d, 'mv');
  // 移動のチップは、切り替わった直後にまた切り替えない（今の行動が使える間だけ。境目で行き来しない。ADR-188）
  // 自動回避の開始時も、実行できない移動を一瞬だけ発動させず、終了後に選び直す（ADR-264）。
  const hold = ctx.motion.steady?.mvHold ?? 0,
    keepMove = me.mvT !== undefined && (me.mvT < hold || (dfa === 'dodge' && turnsOnDodge(ctx, me))),
    cur = me.act.mv;
  // ハッキングで止まった先頭札は保持しない。手を離したら直ちに作戦に戻す。
  if (keepMove && !hand && cur && mvk !== me.rule.mv && !(me.hackT && me.rule.mv === 0) && usable(ctx, me, cur, d)) {
    if (ctx.onChipDecision) turn.held = true;
    [mva, mvk] = [cur, me.rule.mv];
  }
  me.mvT = hand ? undefined : mvk === me.rule.mv ? (me.mvT ?? 0) + ctx.dt : 0;
  setRule(ctx, me, 'mv', mvk, mva);
  return dfBy;
}

function actAndSteer(ctx: World, turn: Turn): void {
  const { me, en, d, ux, uy, dfBy } = turn;
  const { dt, rec, E, r, motion: MO } = ctx,
    i = me.i,
    hand = ctx.manual?.[i];
  if (dfBy) {
    const dfa = me.act.df,
      ata = me.act.at;
    const wasG = me.guard;
    me.guard = dfa === 'guard';
    me.guardT = me.guard ? me.guardT + dt : 0;
    if (wasG && !me.guard) me.evGuard = ctx.t;
    if (dfa === 'dodge') {
      me.dodgeT = DODGE_TIME;
      me.dodgeCd = me.s.p.legs.dodgeCd;
      // 回避の目標方向。自動なら反応した相手の横を抜け、手動なら入力方向へ向き直る（ADR-261）。
      const hn = hand ? Math.hypot(hand[0], hand[1]) : 0,
        bd = Math.hypot(dfBy.x - me.x, dfBy.y - me.y) || 1,
        [sx, sy] = dfBy === en ? [ux, uy] : [(dfBy.x - me.x) / bd, (dfBy.y - me.y) / bd];
      if (hn > 0.05) [me.dx, me.dy] = [hand![0] / hn, hand![1] / hn];
      else if (!hand && turnsOnDodge(ctx, me)) [me.dx, me.dy] = dodgeDir(ctx, me, sx, sy);
      else [me.dx, me.dy] = [-sy * me.dir, sx * me.dir];
      me.evDodge = ctx.t;
      me.dodgeX = me.x;
      me.dodgeY = me.y;
      me.uses++;
      // ほうきぼしロケット（ADR-282）: 回避の代わりに、車体の前へまっすぐ噴射して走り抜ける
      if (me.s.p.legs.comet) startJet(ctx, me);
      if (me.s.p.legs.blink) {
        // テレポ：回避の代わりに相手の背後へ瞬間移動し、一瞬だけ当たらない
        // 瞬間移動の行き先も、ふち（場外のあるステージ）には入らない
        const R = me.s.r + ctx.fall + ctx.edge,
          k = en.s.r + me.s.r + 24,
          sx = me.x,
          sy = me.y;
        // 行き先は相手の車体の後ろ（ADR-229）。壁の外・障害物の中になるときは、自分から見た相手の向こう側
        const [bx, by] = ctx.body ? blinkSpot(ctx, me, en, ux, uy, k, R) : [en.x + ux * k, en.y + uy * k];
        me.x = clamp(bx, R, 600 - R);
        me.y = clamp(by, R, 600 - R);
        me.dodgeT = 0.15;
        me.dx = 0;
        me.dy = 0;
        if (rec) E.push({ f: ctx.fi, from: i, blink: true, sx, sy, tx: me.x, ty: me.y });
      }
    }
    if (ata === 'lunge' || ata === 'place' || ata === 'jump') {
      me.windT = (ata === 'lunge' ? me.s.p.main.lwind || 0.35 : ata === 'jump' ? me.s.jump!.wind : 0.3) + takeGlare(me);
      me.windAct = ata;
      me.uses++;
    }
    if (ata === 'focus') {
      me.focusT = 2;
      me.focusCd = 6;
      me.uses++;
    }
    // 締めの一発も発射角を通る（ADR-211）。向きが合っていない間は撃たず、連鎖も再使用待ちも消費しない
    // 締めの一発はサブ武器（背負い物）から出る: 車体の向きで撃つ（ADR-229）
    if (ata === 'finish' && facingOK(ctx, me, en.x, en.y, partArc(ctx, me.s.p.sub), subAng(ctx, me))) {
      const sb = me.s.p.sub,
        ch = ctx.t - me.lastHit <= 1.5 ? Math.min(me.chainN, sb.maxChain) : 0;
      me.scd = sb.cd;
      me.uses++;
      const [fx, fy] = alongBody(ctx, me, en.x, en.y);
      spawn(ctx, me, fx, fy, sb, sb.dmg + sb.perChain * ch, 'finish', false, me.x, me.y);
      // 見通しがないときは山なり：障害物を越えるが遅い（ADR-144）
      if (!losOK(ctx, me, en)) {
        const q = ctx.shots[ctx.shots.length - 1];
        q.lob = true;
        q.vx *= ctx.lob.spd;
        q.vy *= ctx.lob.spd;
      }
      me.chainN = 0;
      if (rec) E.push({ f: ctx.fi, from: i, finish: true, n: ch, tx: me.x, ty: me.y });
    }
  } else if (me.tech && (techOn(me, 'siege') || techOn(me, 'drift'))) {
    if (me.guard) me.evGuard = ctx.t;
    me.guard = false;
    me.guardT = 0;
  }
  me.tally[me.act.mv as string] = (me.tally[me.act.mv as string] || 0) + dt;
  if (me.guard) me.tally._guard = (me.tally._guard || 0) + dt;
  me.dirT -= dt;
  if (me.dirT <= 0) {
    me.dir *= -1;
    me.dirT = (MO.dirHold ?? 1.5) + r() * (MO.dirSpan ?? 1);
    me.turnCd = MO.turnCd;
  }
  if (me.slowT > 0) me.slowT -= dt;
  let vx = 0,
    vy = 0,
    sp = me.s.spd * (me.guard ? 0.5 : 1) * (me.mudK ?? (me.slowT > 0 ? 0.5 : 1));
  const mv = me.act.mv;
  // 車体の向きの扱い（ADR-205・261）。打ち上げ・テレポの間は車体を回さない。
  let mode: DriveMode = 'go';
  // いっきうちランス（ADR-281）で突っ込んでいる間か（車体の向きを変えない）
  let tilt = false;
  // ほうきぼしロケット（ADR-282）で噴射している間か（同じく曲がれない）
  const jet = jetting(me);
  const tm = me.tech && me.airT <= 0 ? techMove(ctx, me, en, d, ux, uy) : null;
  if (tm) [vx, vy, sp, mode] = tm;
  else if (me.airT > 0) {
    mode = me.launched ? 'slip' : 'dash';
    vx = me.jx;
    vy = me.jy;
    sp = me.jv;
    me.airT -= dt;
    // 着地：衝撃波で周りを押しのける（高さを遊びに入れる最初の一手）
    if (me.airT <= 0 && me.launched) {
      me.launched = false;
    } else if (me.airT <= 0) {
      me.evAtk = ctx.t;
      turn.landed = true;
    }
  } else if (jet) {
    mode = 'slip';
    [vx, vy, sp] = jetStep(ctx, me);
  } else if (me.dodgeT > 0) {
    mode = turnsOnDodge(ctx, me) ? 'dodge' : 'slip';
    vx = me.dx;
    vy = me.dy;
    sp = me.s.spd * DODGE_SPEED;
    me.dodgeT -= dt;
    // ブースターで間合いが大きく変わる。次の判断で回避前の移動を強制せず、今の距離で選び直す。
    if (mode === 'dodge' && me.dodgeT <= 0) me.mvT = MO.steady?.mvHold;
  } else if (me.lungeT > 0) {
    mode = 'dash';
    // いっきうちランス（ADR-281）は車体の前へまっすぐ突っ込み、相手の横を走り抜ける（曲がれない・手前で止まらない）
    tilt = tilting(me) && me.head !== undefined;
    vx = tilt ? Math.cos(me.head!) : ux;
    vy = tilt ? Math.sin(me.head!) : uy;
    sp = me.s.spd * lungeSpec(me)[0];
    me.lungeT -= dt;
    if (!tilt && d < me.s.r + en.s.r + 8) {
      vx = 0;
      vy = 0;
    }
    if (me.lungeT <= 0) endLunge(ctx, me);
  } else {
    if (me.windT > 0) {
      sp *= 0.25;
      // 踏み込み・跳躍の溜めの間に、車体を相手へ向け直す
      if (me.windAct === 'lunge' || me.windAct === 'jump') mode = 'brace';
    } else if (!hand) sp *= paceMul(ctx.pace, me, en, d);
    // 盾は車体の前に付いている（ADR-229）: 構えている間は、車体を相手へ向けたまま動く（後ろへ動くならバックの速さ）
    if (ctx.body && me.guard) mode = 'brace';
    [vx, vy] = hand ? [hand[0], hand[1]] : moveDir(ctx, me, en, d, ux, uy);
    if (!hand && mode === 'go' && me.windT <= 0) {
      if (ctx.team) [vx, vy] = teamMove(ctx, me, en, vx, vy);
      const exit = escapeBlocked(ctx, me, en, d, vx, vy);
      if (exit) [vx, vy] = exit;
    }
    // 燃える地面（ADR-208）: 作戦で動くマシンは、敵の火を避けて通り、中にいたら出る
    // 浮いているホバーには火が効かないので避けない（ADR-229）
    if (!hand && ctx.fires.length && !(ctx.body && me.s.p.legs.hover)) [vx, vy] = avoidFire(ctx, me, en, vx, vy);
    // 時間差の爆弾（ADR-235）: 敵の爆弾の輪の中にいたら外へ出る
    if (!hand && ctx.bombs.length) [vx, vy] = avoidBlast(ctx, me, vx, vy);
  }
  if (hand || tm || mode !== 'go' || me.windT > 0) me.escape = undefined;
  // 手で動かしていても、ふち（場外のあるステージ）には自分からは入らない。壁沿いに逃げる直しは、作戦の移動だけ
  // 回避専用の進路を、回避前の通常走行の壁沿い補正で曲げない。場外からは常に戻る。
  // 槍で突っ込んでいる間は、壁ぎわ・ふちでも向きを変えない（壁やふちの線で止まって、突っ込みが終わるだけ。向きは溜めで決めたまま）
  if (!tilt && !jet)
    [vx, vy] = escapeWall(me, hand || mode === 'dodge' ? null : mv, vx, vy, ctx.fall + ctx.edge, !!MO.steady && !hand);
  const n = Math.hypot(vx, vy);
  if (n > 1) {
    vx /= n;
    vy /= n;
  }
  // 車体の向きとバック（ADR-205）: 進む向きへ車体を回し、車体の後ろへ進む間は遅くなる
  const h0 = me.head;
  // 副目標の攻撃に反応した盾は、その相手へ車体を向ける。攻撃用の目標は替えない。
  const shield = me.guard && dfBy && dfBy !== en ? dfBy : null;
  // いっきうちランス（ADR-281）の溜めは、相手の真ん中ではなく、すれ違う向きへ向き直る
  const [bx, by] =
    mode === 'brace' && me.windAct === 'lunge' && me.s.p.main.joust
      ? passDir(ctx, me, en)
      : [shield ? shield.x - me.x : ux, shield ? shield.y - me.y : uy];
  sp *= drive(ctx, me, vx, vy, mode, bx, by);
  // 壁際で避ける方向が変わっても、噴射で進むのは車体の正面だけ。向きが揃うほど加速し、逆向きなら先に旋回する。
  if (mode === 'dodge') {
    const c = Math.cos(me.head!),
      s = Math.sin(me.head!),
      forward = Math.max(0, vx * c + vy * s);
    vx = c * forward;
    vy = s * forward;
  }
  // 車輪・履帯は横へは進めない（ADR-229）: 進むのは車体の前か後ろだけ。ホバーは浮いているのでどの向きへも滑れる。
  // 走る間は車体の前へ進みながら向きを変え（曲がる）、バックの間は後ろへ。構えの間は前後の分だけ
  if (ctx.body && (mode === 'go' || mode === 'brace') && !me.s.p.legs.hover && me.head !== undefined && (vx || vy)) {
    const n2 = Math.hypot(vx, vy),
      c = Math.cos(me.head),
      s = Math.sin(me.head),
      along = vx * c + vy * s,
      k = mode === 'brace' ? along : (me.backT ?? 0) > 0 ? -n2 : n2;
    vx = c * k;
    vy = s * k;
  }
  // 踏み込みは車体の前へ突っ込む（ADR-229）。車体は相手へ切りながら（drive の dash）、進むのはいつも車体の前
  if (ctx.body && me.lungeT > 0 && mode === 'dash' && me.head !== undefined && (vx || vy)) {
    const n2 = Math.hypot(vx, vy);
    vx = Math.cos(me.head) * n2;
    vy = Math.sin(me.head) * n2;
  }
  // 腕（砲）は車体に乗っている（ADR-228）: 車体が回ったぶん、腕も一緒に回る（腕の旋回はその上に足される）
  if (ctx.facing?.carry && me.face !== undefined && h0 !== undefined && me.head !== undefined)
    me.face += Math.atan2(Math.sin(me.head - h0), Math.cos(me.head - h0));
  // 背負い物の回転台も車体に乗っている（ADR-229）
  if (me.sface !== undefined && h0 !== undefined && me.head !== undefined)
    me.sface += Math.atan2(Math.sin(me.head - h0), Math.cos(me.head - h0));
  // 慣性と脚の癖：回避・踏み込み・跳躍は一気に、それ以外は狙う速度へ加速・減速して近づく
  steer(
    ctx,
    me,
    vx * sp,
    vy * sp,
    mode === 'dodge' ||
      jet ||
      me.airT > 0 ||
      me.dodgeT > 0 ||
      me.lungeT > 0 ||
      (!!me.tech && (techOn(me, 'drift') || techOn(me, 'siege'))),
  );
}

/** テレポの行き先（ADR-229）: 相手の車体の後ろ k の所。場の外・障害物と重なるなら、自分から見た向こう側。そこも塞がっていれば、その手前の空き */
function blinkSpot(
  ctx: World,
  me: Machine,
  en: Machine,
  ux: number,
  uy: number,
  k: number,
  R: number,
): [number, number] {
  const free = (x: number, y: number) =>
    x >= R &&
    x <= 600 - R &&
    y >= R &&
    y <= 600 - R &&
    !ctx.obs.some(([cx, cy, cr]) => Math.hypot(x - cx, y - cy) < cr + me.s.r);
  const h = en.head ?? Math.atan2(uy, ux) + Math.PI,
    cands: [number, number][] = [
      [en.x - Math.cos(h) * k, en.y - Math.sin(h) * k],
      [en.x + ux * k, en.y + uy * k],
    ];
  for (const [x, y] of cands) if (free(x, y)) return [x, y];
  return cands[1];
}

/** 動きの緩急（rules.pace、ADR-175）: 主武器の待ちが長く残る間はじりじり、撃てるのに届かない間は一気に */
function paceMul(P: PaceRule, me: Machine, en: Machine, d: number): number {
  const w = me.s.p.main,
    mv = me.act.mv;
  // じりじりは詰める・間合いを保つときだけ（回り込み・下がるは身をかわす動きなので緩めない）
  // 相手が溜めている間は緩めない（狙われているときに足を止めると、ただの的になる）
  if (me.cd > P.cdMin && (mv === 'approach' || mv === 'keep') && !(en.windT > 0)) return P.creep;
  if (me.cd <= 0 && d > (w.melee ? w.range + en.s.r : w.range)) return P.rush;
  return 1;
}
