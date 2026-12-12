// 時間差で爆発する物を避ける（ADR-235）: 置かれた爆弾・山なりの弾は、落ちた所に爆発の輪が見えている。
// 作戦で動くマシンは、その輪の中にいたら外へ出ようとする。速い S は爆発の前に出られ、遅い L・履帯は出きれない
// （ころころボム・クラスター爆弾・火の爆弾の「速い相手には離れられる」を挙動で成り立たせる）
import type { Machine } from './state';
import { sameTeam } from './team';
import type { World } from './world';

/** 輪の外へ出きったとみなすまでの余白 */
const MARGIN = 6;

/**
 * 進みたい向き (vx, vy) を、敵の爆弾の輪の外へ出る向きに直す（作戦の移動だけ。回避・踏み込み・跳躍はそのまま）。
 * 相手を追いかけている間の爆弾（ねばねばボムなど）は、まだ落ちる所が決まっていないので見ない
 */
export function avoidBlast(ctx: World, me: Machine, vx: number, vy: number): [number, number] {
  for (const bo of ctx.bombs) {
    if (bo.follow > 0 || bo.t <= 0 || sameTeam(bo.o, me.i)) continue;
    const dx = me.x - bo.x,
      dy = me.y - bo.y,
      d = Math.hypot(dx, dy),
      R = bo.sb.radius + me.s.r + MARGIN;
    if (d >= R) continue;
    // 真ん中にいて外向きが決まらないときは、いま進んでいる向き（止まっていれば回る向き）を外向きとみなす
    const sp = Math.hypot(me.vx, me.vy);
    const nx = d > 1e-6 ? dx / d : sp > 1e-6 ? me.vx / sp : me.dir,
      ny = d > 1e-6 ? dy / d : sp > 1e-6 ? me.vy / sp : 0;
    // 外へ出る向きを主に、進みたかった向きを少しだけ残す
    vx = nx + vx * 0.3;
    vy = ny + vy * 0.3;
    const n = Math.hypot(vx, vy);
    if (n > 1) {
      vx /= n;
      vy /= n;
    }
  }
  return [vx, vy];
}
