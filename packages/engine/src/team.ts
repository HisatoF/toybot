/**
 * チーム戦（2 対 2）の「相手」の決め方（ADR-196）。
 * マシンの番号の偶数が A チーム、奇数が B チーム（1 対 1 は 0 と 1。2 対 2 は 0・2 と 1・3）。
 * 1 対 1 のとき、ここの関数はどれも「もう 1 台」を返す（今までの計算とまったく同じ結果になる）。
 *
 * チーム戦の決まり:
 * - 狙う相手は、相手チームの場にいるマシンのうち近い方。今の相手より SWITCH 倍より近くなったときだけ乗り換える（行き来しない）
 * - 弾・爆風・置いた物は、相手チームの場にいるマシン全員に当たる。味方には当たらない
 * - 倒れたマシン（耐久 0）は場から外れる: 動かず、当たらず、狙われない。置いた物と飛んでいる弾は残る
 */
import type { Machine } from './state';
import type { World } from './world';

/** 狙いを乗り換える線: 別の敵までの距離が、今の相手までの距離のこの倍より近いとき */
const SWITCH = 0.8;

/** 同じチームか（番号の偶奇が同じ） */
export const sameTeam = (a: number, b: number): boolean => ((a ^ b) & 1) === 0;

/** 場にいないマシンか（チーム戦で倒れた）。1 対 1 は倒れた瞬間に試合が終わるので、いつも false */
export const gone = (ctx: World, m: Machine): boolean => ctx.team && m.hp <= 0;

/** x, y にいちばん近い、i 番の敵（場にいるマシン）。いなければ null */
export function nearestFoe(ctx: World, i: number, x: number, y: number): Machine | null {
  let best: Machine | null = null,
    bd = Infinity;
  for (const m of ctx.foes[i]) {
    if (m.hp <= 0) continue;
    const d = Math.hypot(m.x - x, m.y - y);
    if (d < bd) {
      bd = d;
      best = m;
    }
  }
  return best;
}

/** i 番のマシン（と、その置いた物）がいま相手にしているマシン。1 対 1 はもう 1 台 */
export function foe(ctx: World, i: number): Machine {
  const M = ctx.M;
  if (!ctx.team) return M[1 - i];
  const me = M[i],
    cur = M[me.tg ?? ctx.foes[i][0].i];
  if (cur.hp > 0) return cur;
  return nearestFoe(ctx, i, me.x, me.y) ?? cur;
}

/** チーム戦: フレームの頭で、場にいるマシンそれぞれの狙う相手を決める */
export function pickTargets(ctx: World): void {
  for (const me of ctx.M) {
    if (me.hp <= 0) continue;
    const near = nearestFoe(ctx, me.i, me.x, me.y);
    if (!near) continue;
    const cur = me.tg === undefined ? null : ctx.M[me.tg];
    if (!cur || cur.hp <= 0) me.tg = near.i;
    else if (near !== cur) {
      const dn = Math.hypot(near.x - me.x, near.y - me.y),
        dc = Math.hypot(cur.x - me.x, cur.y - me.y);
      if (dn < dc * SWITCH) me.tg = near.i;
    }
  }
}

/** t 番のチーム（0 = A、1 = B）が全員倒れたか */
export const teamDown = (ctx: World, t: number): boolean => ctx.M.every((m) => (m.i & 1) !== t || m.hp <= 0);

/** t 番のチームの残り耐久の割合（0〜1。全員の割合の平均） */
export function teamHp(ctx: World, t: number): number {
  let sum = 0,
    n = 0;
  for (const m of ctx.M)
    if ((m.i & 1) === t) {
      sum += Math.max(0, m.hp) / m.s.hp;
      n++;
    }
  return n ? sum / n : 0;
}
