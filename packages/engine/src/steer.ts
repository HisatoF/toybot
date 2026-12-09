// 動かし方（ADR-115）：作戦の移動が向かいたい向きと、狙う速度へ脚ごとの加速の癖（legs.acc）で近づける速度の決め方。
// 何をするかの判断は think.ts、どう動くかはここ
import type { ActionKey, Obstacle } from '@toybot/types';
import { clamp, segBlocked } from './geometry';
import { losOK } from './queries';
import type { Machine } from './state';
import type { World } from './world';

/**
 * 狙う速度 (tx, ty) に向けて me の速度を1フレーム分進める。
 * 回避・踏み込み・跳躍（burst）は一気に。それ以外は慣性で加速・減速する。
 * 加速の速さは rules.motion.accel × 脚の acc（小さいほど重く滑り、大きいほどきびきび切り返す）。
 */
export function steer(ctx: World, me: Machine, tx: number, ty: number, burst: boolean): void {
  if (burst) {
    me.vx = tx;
    me.vy = ty;
    return;
  }
  // 積んだ重さで加速が変わる（ADR-129）：軽く積むほどきびきび、上限近くまで積むほど重く滑る
  const LA = ctx.motion.loadAcc,
    load = LA ? LA.light - (LA.light - LA.heavy) * Math.min(1, me.s.weight / me.s.wcap) : 1;
  const k = 1 - Math.exp(-ctx.motion.accel * (me.s.p.legs.acc ?? 1) * load * ctx.dt);
  me.vx += (tx - me.vx) * k;
  me.vy += (ty - me.vy) * k;
}

/**
 * 手で動かす向きを、いちばん近い「移動の行動」の名前に直す（相手へ向かう = 接近、離れる = 距離をとる、横 = 回り込む、
 * 入力なし = 留まる）。画面の表示・振り返りの集計・「向かってくる相手は強く押される」の判定を、作戦の移動と同じに扱うため
 */
export function handAct(hand: readonly [number, number], ux: number, uy: number): ActionKey {
  const n = Math.hypot(hand[0], hand[1]);
  if (n < 0.05) return 'hold';
  const f = (hand[0] * ux + hand[1] * uy) / n;
  return f > 0.5 ? 'approach' : f < -0.5 ? 'retreat' : 'strafe';
}

/** 作戦の移動（詰める・離れる・回り込む・保つ・隠れる）が向かいたい向き。長さは 1 以下 */
export function moveDir(ctx: World, me: Machine, en: Machine, d: number, ux: number, uy: number): [number, number] {
  const { obs, motion: MO } = ctx,
    w = me.s.p.main,
    mv = me.act.mv;
  let vx = 0,
    vy = 0;
  // 向きと背後（ADR-169）: 回り込む・くっついて回るときは、相手の砲が向き直るのと逆の側へ回る（背後を取りに行く）
  if (ctx.facing && en.face !== undefined && (mv === 'strafe' || mv === 'approach')) {
    const a = Math.atan2(me.y - en.y, me.x - en.x);
    let df = (a - en.face) % (2 * Math.PI);
    if (df > Math.PI) df -= 2 * Math.PI;
    if (df < -Math.PI) df += 2 * Math.PI;
    // 一度変えたら少しの間は変えない・真正面の近くでは変えない（回る向きが行き来して震えないように。ADR-188）
    const S = MO.steady,
      want = df > 0 ? -1 : 1;
    if (!S) {
      if (Math.abs(df) > 0.17) me.dir = want;
    } else if (Math.abs(df) > S.faceDead && want !== me.dir && (me.sideT ?? 0) <= 0) {
      me.dir = want;
      me.sideT = S.faceHold;
    }
  }
  // 見通しのない相手には、射程を保つ・回り込むは横へ回って見通しを取りに行く（障害物越しに撃てない武器だけ。ADR-128）
  if (
    (mv === 'keep' || mv === 'strafe') &&
    MO.flank &&
    !(w.beam || w.curve || w.bounce || w.radius) &&
    !losOK(ctx, me, en)
  ) {
    const k = d > w.range * 0.6 ? MO.flank : 0;
    return [-uy * me.dir + ux * k, ux * me.dir + uy * k];
  }
  if (mv === 'tail' || mv === 'shove' || mv === 'anchor' || mv === 'hitrun') return trial(ctx, me, en, d, ux, uy, mv);
  if (mv === 'approach') {
    // 押し込み（ADR-171）: 相手より十分重ければ、くっついても回らずに押し続ける
    const shove = !!ctx.push && me.s.weight >= en.s.weight * ctx.push.minRatio;
    if (d > me.s.r + en.s.r + 6 || shove) {
      vx = ux;
      vy = uy;
      // 障害物で相手が見えないときは、真っすぐ押し付けず、障害物の縁を回って近づく（ADR-128）
      if (MO.detour) [vx, vy] = detour(ctx, me, en, ux, uy);
    } else if (MO.closeDrift) {
      // くっついたら押し合って止まらず、相手の周りを横へ回る（張り付いたまま同じ踏み込みを繰り返さない。ADR-128）
      vx = -uy * me.dir * MO.closeDrift;
      vy = ux * me.dir * MO.closeDrift;
    }
  } else if (mv === 'retreat') {
    vx = -ux - uy * me.dir * 0.5;
    vy = -uy + ux * me.dir * 0.5;
  } else if (mv === 'strafe') {
    // 横へ回る速さは rules.motion.strafeSide 倍（回り続けるだけで弾を避け切れないように）
    const k = clamp((d - w.range * 0.8) / 100, -1, 1),
      side = MO.strafeSide ?? 1;
    vx = -uy * me.dir * side + ux * k;
    vy = ux * me.dir * side + uy * k;
  } else if (mv === 'keep') {
    // 遊び幅の内側では前後に動かず、横へゆっくり流れる（止まって撃ち合わない・前後に震えない）
    const e = d - w.range * 0.85,
      over = Math.max(0, Math.abs(e) - MO.keepBand);
    let k = clamp((Math.sign(e) * over) / 40, -1, 1);
    // 下がる先に壁が迫っていたら下がるのを弱め、そのぶん横へ流れる（隅へ下がり続けて固まらない。ADR-142）
    if (k < 0 && MO.keepRoom) k *= clamp(roomBehind(me, ux, uy, ctx.fall + ctx.edge) / MO.keepRoom, 0, 1);
    const side = MO.keepDrift * (1 - Math.abs(k));
    vx = ux * k - uy * me.dir * side;
    vy = uy * k + ux * me.dir * side;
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
      // 障害物の縁に沿って陰を移る間は、周りを見ながらゆっくり動く（柱を挟んで追う側と同じ速さで回り続けないように。ADR-129）
      const slow =
        MO.hideCreep && Math.hypot(best[0] - me.x, best[1] - me.y) < best[2] + me.s.r + 24 ? MO.hideCreep : 1;
      vx = ((tx - me.x) / tl) * slow;
      vy = ((ty - me.y) / tl) * slow;
    }
  }
  return [vx, vy];
}

/**
 * 相手との間をふさぐ障害物のうち一番近いものの縁を、相手のいる側へ回り込む向き（長さ 1 以下）。
 * ふさぐものがなければ (ux, uy) をそのまま返す。障害物に近いほど縁に沿う向きが強くなる
 */
export function detour(ctx: World, me: Machine, en: Machine, ux: number, uy: number): [number, number] {
  let best: Obstacle | null = null,
    bd = 1e9;
  // 動かせる障害物は回らずに押しのけて詰める（ADR-181）
  for (const o of ctx.solid) {
    if (!segBlocked(me.x, me.y, en.x, en.y, [o])) continue;
    const dd = Math.hypot(o[0] - me.x, o[1] - me.y) - o[2];
    if (dd < bd) {
      bd = dd;
      best = o;
    }
  }
  if (!best) return [ux, uy];
  const ox = me.x - best[0],
    oy = me.y - best[1],
    ol = Math.hypot(ox, oy) || 1;
  // 縁に沿う向きは2つ。相手のいる側（相手の向きと内積が大きい方）へ、ほぼ同じならいつもの回る向きへ
  let side = Math.sign(-oy * ux + ox * uy) || me.dir;
  if (Math.abs(-oy * ux + ox * uy) / ol < 0.05) side = me.dir;
  const tx = (-oy / ol) * side,
    ty = (ox / ol) * side,
    w = clamp(1 - (bd - me.s.r) / 80, 0, 1),
    vx = ux * (1 - w) + tx * w,
    vy = uy * (1 - w) + ty * w,
    n = Math.hypot(vx, vy) || 1;
  return [vx / n, vy / n];
}

/** 相手から真後ろへ下がったとき、壁（場外のあるステージではふちの内側の線）に当たるまでの距離 */
function roomBehind(me: Machine, ux: number, uy: number, rim = 0): number {
  const R = me.s.r + rim,
    tx = ux > 1e-6 ? (me.x - R) / ux : ux < -1e-6 ? (600 - R - me.x) / -ux : 1e9,
    ty = uy > 1e-6 ? (me.y - R) / uy : uy < -1e-6 ? (600 - R - me.y) / -uy : 1e9;
  return Math.min(tx, ty);
}

/**
 * 離れる・保つで壁に追い詰められたら、壁沿いに逃げる向きに直す。
 * rim = 場外のあるステージの「ふち」の幅。ふちの内側の線を壁として扱い、
 * ふちの中へ押し込まれたら、どの動きでも内へ戻る向きを足す（作戦に関係なく、自分でふちから出ようとする）
 */
export function escapeWall(
  me: Machine,
  mv: ActionKey | null,
  vx: number,
  vy: number,
  rim = 0,
  steady = false,
): [number, number] {
  if (rim > 0) {
    // ふちの深くにいるほど強く、内へ戻る向きを足す（深さ 0〜1）
    const lim = me.s.r + rim,
      bx = me.x < lim ? (lim - me.x) / rim : me.x > 600 - lim ? -(me.x - (600 - lim)) / rim : 0,
      by = me.y < lim ? (lim - me.y) / rim : me.y > 600 - lim ? -(me.y - (600 - lim)) / rim : 0;
    if (bx || by) {
      vx += clamp(bx, -1, 1) * 1.5;
      vy += clamp(by, -1, 1) * 1.5;
      const n = Math.hypot(vx, vy);
      if (n > 1) {
        vx /= n;
        vy /= n;
      }
    }
  }
  // 壁に追い詰められたら壁沿いに逃げる（速いマシンが隅で捕まらないように）
  if (mv === 'retreat' || mv === 'keep') {
    const W = me.s.r + 50 + rim,
      px = (me.x < W && vx < 0) || (me.x > 600 - W && vx > 0),
      py = (me.y < W && vy < 0) || (me.y > 600 - W && vy > 0);
    // 壁に沿って逃げる向きは、その壁から離れるまで変えない（壁際で行ったり来たりしない。ADR-188）。
    // 隅では、もう一方の壁から離れる向きへ逃げる
    if (px) {
      const sy = steady ? (me.slideY ??= me.y < W ? 1 : me.y > 600 - W ? -1 : vy >= 0 ? 1 : -1) : vy >= 0 ? 1 : -1;
      vy = steady ? sy * (Math.abs(vy) + Math.abs(vx)) : vy + sy * Math.abs(vx);
      vx = 0;
    } else if (steady) me.slideY = undefined;
    const py2 = steady ? (me.y < W && vy < 0) || (me.y > 600 - W && vy > 0) : py;
    if (py2) {
      const sx = steady ? (me.slideX ??= me.x < W ? 1 : me.x > 600 - W ? -1 : vx >= 0 ? 1 : -1) : vx >= 0 ? 1 : -1;
      vx = steady ? sx * (Math.abs(vx) + Math.abs(vy)) : vx + sx * Math.abs(vy);
      vy = 0;
    } else if (steady) me.slideX = undefined;
  } else if (steady) me.slideX = me.slideY = undefined;
  return [vx, vy];
}

/** 試し（サイズ専用チップの案）: 背後に張り付く・壁へ押し込む・壁を背にする・撃ったら離れる */
function trial(ctx: World, me: Machine, en: Machine, d: number, ux: number, uy: number, mv: string): [number, number] {
  const to = (px: number, py: number, stop = 6): [number, number] => {
    const L = Math.hypot(px - me.x, py - me.y);
    return L < stop ? [0, 0] : [(px - me.x) / L, (py - me.y) / L];
  };
  const rs = me.s.r + en.s.r;
  if (mv === 'hitrun') {
    const w = me.s.p.main;
    if (me.cd > 0.25) return [-ux - uy * me.dir * 0.6, -uy + ux * me.dir * 0.6];
    return d > (w.melee ? rs + 4 : w.range * 0.6) ? [ux, uy] : [-uy * me.dir, ux * me.dir];
  }
  if (mv === 'tail') {
    const f = en.face ?? Math.atan2(-uy, -ux);
    const px = en.x - Math.cos(f) * (rs + 24),
      py = en.y - Math.sin(f) * (rs + 24);
    let [vx, vy] = to(px, py, 8);
    // 相手の体を突き抜けないよう、近いときは横へ逃がす
    if (d < rs + 30) {
      vx += -ux * 0.8 - uy * me.dir * 0.6;
      vy += -uy * 0.8 + ux * me.dir * 0.6;
    }
    return [vx, vy];
  }
  const E = ctx.fall + ctx.edge;
  // 相手にいちばん近い壁の外向き
  const walls: [number, number, number][] = [
    [en.x - E, -1, 0],
    [600 - E - en.x, 1, 0],
    [en.y - E, 0, -1],
    [600 - E - en.y, 0, 1],
  ];
  if (mv === 'shove') {
    walls.sort((a, b) => a[0] - b[0]);
    const [, nx, ny] = walls[0];
    if (ux * nx + uy * ny > 0.75) return [ux, uy];
    const px = en.x - nx * (rs + 10),
      py = en.y - ny * (rs + 10);
    let [vx, vy] = to(px, py, 4);
    if (d < rs + 20) {
      vx += -uy * me.dir;
      vy += ux * me.dir;
    }
    return [vx, vy];
  }
  // anchor: 自分にいちばん近い壁へ下がり、背を付ける
  const mw: [number, number, number][] = [
    [me.x - E, -1, 0],
    [600 - E - me.x, 1, 0],
    [me.y - E, 0, -1],
    [600 - E - me.y, 0, 1],
  ];
  mw.sort((a, b) => a[0] - b[0]);
  const [dist, nx, ny] = mw[0];
  if (dist > me.s.r + 8) return [nx, ny];
  return [-uy * me.dir * 0.3, ux * me.dir * 0.3];
}
