// 燃える地面（ADR-208）: 着弾した所がしばらく燃え、触れた敵が傷を受ける。火を付ける・中にいるかを見る・避けて動く。
// 傷を入れるのは devices.ts（置いた物を進めるフェーズ）
import type { BurnSpec } from '@toybot/types';
import { bodyBlocked, walls } from './nav';
import type { Fire, Machine } from './state';
import { sameTeam } from './team';
import type { World } from './world';

/** 傷の種類（kind）から、どの枠の武装かを決める（主武器・装置のほかはサブ武器） */
export const viaOf = (kind: string): Fire['via'] =>
  kind === 'main' || kind === 'mortar' ? 'main' : kind === 'turret' ? 'device' : 'sub';

/** (x, y) に火を付ける。o = 撃ったマシンの番号。燃やさない弾のときは何もしない */
export function ignite(ctx: World, o: number, x: number, y: number, b: BurnSpec | undefined, via: Fire['via']): void {
  if (!b) return;
  ctx.fires.push({ x, y, o, life: b.t, rad: b.r, dmg: b.dmg, via });
  if (ctx.rec) ctx.E.push({ f: ctx.fi, from: o, ignite: true, tx: x, ty: y, rad: b.r });
}

/** m が触れている敵の火（重なっていたら、傷のいちばん大きい物）。なければ null */
export function fireOn(ctx: World, m: Machine): Fire | null {
  let best: Fire | null = null;
  for (const f of ctx.fires)
    if (!sameTeam(f.o, m.i) && Math.hypot(m.x - f.x, m.y - f.y) <= f.rad + m.s.r && (!best || f.dmg > best.dmg))
      best = f;
  return best;
}

/**
 * 進みたい向き (vx, vy) を、敵の火を避ける向きに直す（作戦の移動だけ。回避・踏み込み・跳躍はそのまま突っ切る）。
 * 中にいたら、いちばん近い縁へ出る（その先が壁なら、壁に沿って場の真ん中の側へ出る）。
 * 外にいて縁が近いときは、中へ入る分を消して縁に沿って回り、近いほど外へ押し戻す。
 * 近接で詰めていて、狙う相手がその火のそばにいるときは避けない（炎を踏んででも殴りに行く）
 */
export function avoidFire(ctx: World, me: Machine, en: Machine, vx: number, vy: number): [number, number] {
  let inside = false;
  const w = me.s.p.main,
    rush = !!w.melee && me.act.mv === 'approach',
    // 横へ進めない車輪・履帯（ADR-229）は、曲がり切れるよう早めに避け始める（旋回半径＋体の大きさの分だけ遠くから）
    WR = ctx.body?.wheelR?.[me.b.legs],
    B = ctx.burn.margin + (ctx.body && !me.s.p.legs.hover ? me.s.r * (1 + (WR && me.s.size !== 'L' ? WR : 0)) : 0),
    lim = me.s.r + ctx.fall + ctx.edge + 1;
  for (const f of ctx.fires) {
    if (sameTeam(f.o, me.i)) continue;
    const dx = me.x - f.x,
      dy = me.y - f.y,
      d = Math.hypot(dx, dy),
      R = f.rad + me.s.r;
    if (d >= R + B) continue;
    if (rush && Math.hypot(en.x - f.x, en.y - f.y) <= f.rad + en.s.r + w.range) continue;
    // 火の真ん中にいて外向きが決まらないときは、いま進んでいる向きを外向きとみなす
    const sp = Math.hypot(me.vx, me.vy);
    let nx = d > 1e-6 ? dx / d : sp > 1e-6 ? me.vx / sp : 1,
      ny = d > 1e-6 ? dy / d : sp > 1e-6 ? me.vy / sp : 0;
    if (d < R) {
      inside = true;
      // 外へ出た先が壁の外になるときは、縁に沿って場の真ん中の側へ回る
      const ex = me.x + nx * (R - d),
        ey = me.y + ny * (R - d);
      if (ex < lim || ex > 600 - lim || ey < lim || ey > 600 - lim) {
        const s = Math.sign(-ny * (300 - me.x) + nx * (300 - me.y)) || me.dir;
        [nx, ny] = [-ny * s + nx * 0.3, nx * s + ny * 0.3];
      }
      // 中にいる: 外へ出る向きを主に、進みたかった向きを少しだけ残す
      vx = nx + vx * 0.3;
      vy = ny + vy * 0.3;
    } else {
      const dot = vx * nx + vy * ny,
        near = 1 - (d - R) / B;
      if (dot < 0) {
        // 中へ入る分を消し、消した分だけ縁に沿って回る（真っすぐ向かっていても止まらない）。
        // 回る側は、もう寄っている側。真っすぐなら、いつもの回る向き
        const tv = -vx * ny + vy * nx,
          side = Math.abs(tv) > 0.05 ? Math.sign(tv) : me.dir;
        vx += -dot * nx + -ny * side * -dot;
        vy += -dot * ny + nx * side * -dot;
      }
      // 縁に近いほど外へ押し戻す（慣性で流れて触れないように）
      vx += nx * near * 0.6;
      vy += ny * near * 0.6;
    }
    const n = Math.hypot(vx, vy);
    if (n > 1) {
      vx /= n;
      vy /= n;
    }
  }
  if (inside && ctx.motion.detour) {
    const { x, y } = me;
    const exit = me.escape?.exit;
    // 火の縁へまっすぐ出ようとすると柱を押し続ける場合は、車体が通れる迂回路を使う。
    const reach = me.s.r * 2;
    if (exit && bodyBlocked(x, y, x + vx * reach, y + vy * reach, walls(ctx), me.s.r)) return [exit.dx, exit.dy];
    // ベルトで柵に押しつけられているときは、ベルトからも離れるよう場の内側へ斜めに抜ける。
    for (const [bx, by, bw, bh, ux, uy] of ctx.belts) {
      if (x < bx || x > bx + bw || y < by || y > by + bh) continue;
      const sx = Math.sign(300 - x) * Math.SQRT1_2,
        sy = Math.sign(300 - y) * Math.SQRT1_2;
      const stuckX = Math.min(x, 600 - x) <= lim && ux * sx < 0 && me.px * sx < 0 && (me.vx + me.px) * sx <= 0;
      const stuckY = Math.min(y, 600 - y) <= lim && uy * sy < 0 && me.py * sy < 0 && (me.vy + me.py) * sy <= 0;
      if ((stuckX || stuckY) && !bodyBlocked(x, y, x + sx * reach, y + sy * reach, walls(ctx), me.s.r)) return [sx, sy];
    }
  }
  return [vx, vy];
}
