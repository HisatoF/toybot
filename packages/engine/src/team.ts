/**
 * チーム戦（2 対 2）の「相手」の決め方（ADR-196）。
 * マシンの番号の偶数が A チーム、奇数が B チーム（1 対 1 は 0 と 1。2 対 2 は 0・2 と 1・3）。
 * 1 対 1 のとき、ここの関数はどれも「もう 1 台」を返す（今までの計算とまったく同じ結果になる）。
 *
 * チーム戦の決まり:
 * - 狙う相手は、相手チームの場にいるマシンのうち近い方。今の相手より SWITCH 倍より近くなったときだけ乗り換える（行き来しない）。
 *   狙いの札（Build.aims、ADR-201）があれば、その札の狙い方で決める（aim.ts）
 * - 守り（防御のチップ）は、狙っている相手のほかに、自分を狙っているもう 1 台の敵も見る（hunterOf、ADR-207）
 * - 弾・爆風・置いた物は、相手チームの場にいるマシン全員に当たる。味方には当たらない
 * - 倒れたマシン（耐久 0）は場から外れる: 動かず、当たらず、狙われない。置いた物と飛んでいる弾は残る
 */
import type { AimKey } from '@toybot/types';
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

/** i 番の味方（倒れていても返す）。1 対 1 は null */
export const mateOf = (ctx: World, i: number): Machine | null =>
  ctx.team ? (ctx.M.find((m) => m.i !== i && sameTeam(m.i, i)) ?? null) : null;

const dist = (a: Machine, b: Machine): number => Math.hypot(a.x - b.x, a.y - b.y);
const ratio = (m: Machine): number => m.hp / m.s.hp;

/**
 * チーム戦: me を狙っている敵のうち、me がいま狙っている相手 en のほかで、いちばん近い敵（ADR-207）。
 * 守り（防御のチップ）が、狙っている相手とあわせてこの敵も見る。いない・決まり（rules.team.wary）が無いときは null
 */
export function hunterOf(ctx: World, me: Machine, en: Machine): Machine | null {
  if (!ctx.team || !ctx.teamRule.wary?.length) return null;
  let best: Machine | null = null,
    bd = Infinity;
  for (const f of ctx.foes[me.i]) {
    if (f === en || f.hp <= 0 || f.tg !== me.i) continue;
    const d = dist(f, me);
    if (d < bd) {
      bd = d;
      best = f;
    }
  }
  return best;
}

/** 札の狙い方で選んだ相手は、届く範囲（rules.team.reach）のこの倍まで離れても手放さない（行き来しない） */
const KEEP = 1.25;

/**
 * チーム戦: me の狙う相手を、狙い方 how で決め直す（フレームの頭で 1 回。狙い方は aim.ts が狙いの札から決める、ADR-201）。
 * - near: 近い敵。今の相手より SWITCH 倍より近くなったときだけ乗り換える（ADR-196 のまま）
 * - weak: 耐久の割合がいちばん少ない敵。今の相手（いなければ近い敵）より weakBand 以上少ないときだけ替える
 * - mate: 味方が狙っている敵。味方が倒れていれば near
 * - cover: 味方を狙っている敵のうち、自分に近い方。いなければ near
 * near のほかの狙い方で選べるのは、届く範囲の敵だけ（近い敵までの距離 + reach 以内）。遠い敵を追って、近い敵に撃たれ続けないため。
 * 届く範囲に当てはまる敵がいなければ near と同じ
 */
export function retarget(ctx: World, me: Machine, how: AimKey): void {
  const near = nearestFoe(ctx, me.i, me.x, me.y);
  if (!near) return;
  const cur = me.tg === undefined ? null : ctx.M[me.tg],
    live = cur && cur.hp > 0 ? cur : null;
  let want: Machine | null = null;
  if (how !== 'near') {
    const R = ctx.teamRule,
      lim = dist(near, me) + R.reach,
      ok = (f: Machine) => f.hp > 0 && dist(f, me) <= (f === live ? lim + R.reach * (KEEP - 1) : lim),
      mate = mateOf(ctx, me.i),
      up = mate && mate.hp > 0 ? mate : null;
    if (how === 'weak') {
      const base = live && ok(live) ? live : near;
      let best = base;
      for (const f of ctx.foes[me.i]) if (ok(f) && ratio(f) < ratio(best)) best = f;
      want = ratio(best) < ratio(base) - R.weakBand ? best : base;
    } else if (how === 'mate') {
      const t = up?.tg === undefined ? null : ctx.M[up.tg];
      if (t && ok(t)) want = t;
    } else if (up) {
      for (const f of ctx.foes[me.i]) if (f.tg === up.i && ok(f) && (!want || dist(f, me) < dist(want, me))) want = f;
    }
  }
  if (want) me.tg = want.i;
  else if (!live) me.tg = near.i;
  else if (near !== live && dist(near, me) < dist(live, me) * SWITCH) me.tg = near.i;
}

/** i 番を狙っている敵（場にいる）の数 */
const aimedBy = (ctx: World, i: number): number => ctx.foes[i].filter((f) => f.hp > 0 && f.tg === i).length;

/**
 * チーム向けの条件（conditions.json の分類「チーム」、ADR-201）。1 対 1 ではどれも成り立たない。
 * 距離の条件（味方と離れている・敵が 2 台とも近い）は、一度成り立ったら遊び幅（rules.motion.condBand）の分だけ戻るまで成り立ち続ける
 */
export function teamCond(ctx: World, c: string, me: Machine): boolean {
  if (!ctx.team) return false;
  const mate = mateOf(ctx, me.i),
    up = mate && mate.hp > 0 ? mate : null,
    R = ctx.teamRule,
    B = ctx.motion.condBand ?? 0;
  switch (c) {
    case 'mhp50':
      return !!up && ratio(up) <= 0.5;
    case 'mdown':
      return !!mate && mate.hp <= 0;
    case 'edown':
      return ctx.foes[me.i].length > 1 && ctx.foes[me.i].filter((f) => f.hp > 0).length === 1;
    case 'focused':
      return aimedBy(ctx, me.i) >= 2;
    case 'mfocused':
      return !!up && aimedBy(ctx, up.i) >= 2;
    case 'mfar':
      return (me.mfarOn = !!up && dist(up, me) > R.mateFar - (me.mfarOn ? B : 0));
    case 'enear2': {
      const live = ctx.foes[me.i].filter((f) => f.hp > 0),
        lim = R.bothNear + (me.enear2On ? B : 0);
      return (me.enear2On = live.length >= 2 && live.every((f) => dist(f, me) < lim));
    }
  }
  return false;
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
