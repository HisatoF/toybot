// 動かし方（ADR-115）：作戦の移動が向かいたい向きと、狙う速度へ脚ごとの加速の癖（legs.acc）で近づける速度の決め方。
// 何をするかの判断は think.ts、どう動くかはここ
import type { ActionKey, Obstacle } from '@toybot/types';
import { clamp } from './geometry';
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
  const k = 1 - Math.exp(-ctx.motion.accel * (me.s.p.legs.acc ?? 1) * ctx.dt);
  me.vx += (tx - me.vx) * k;
  me.vy += (ty - me.vy) * k;
}

/** 作戦の移動（詰める・離れる・回り込む・保つ・隠れる）が向かいたい向き。長さは 1 以下 */
export function moveDir(ctx: World, me: Machine, en: Machine, d: number, ux: number, uy: number): [number, number] {
  const { obs, motion: MO } = ctx,
    w = me.s.p.main,
    mv = me.act.mv;
  let vx = 0,
    vy = 0;
  if (mv === 'approach') {
    if (d > me.s.r + en.s.r + 6) {
      vx = ux;
      vy = uy;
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
      over = Math.max(0, Math.abs(e) - MO.keepBand),
      k = clamp((Math.sign(e) * over) / 40, -1, 1),
      side = MO.keepDrift * (1 - Math.abs(k));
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
      vx = (tx - me.x) / tl;
      vy = (ty - me.y) / tl;
    }
  }
  return [vx, vy];
}

/** 離れる・保つで壁に追い詰められたら、壁沿いに逃げる向きに直す */
export function escapeWall(me: Machine, mv: ActionKey | null, vx: number, vy: number): [number, number] {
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
  return [vx, vy];
}
