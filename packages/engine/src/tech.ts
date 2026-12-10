// サイズの技（ADR-216）: そのサイズにだけ付けられる特殊チップ。S クイックドリフト・L 砲撃態勢・M 適応。付けていないマシンには何もしない
import type { Build, GameData, TechSpec } from '@toybot/types';
import { cond } from './chips';
import { backAng } from './facing';
import type { DriveMode } from './drive';
import type { Machine } from './state';
import { techOn } from './tech-dmg';

export { techDmg, techOn } from './tech-dmg';
import type { World } from './world';

/** 構成の特殊チップがサイズの技なら、その中身と名前。車体の大きさが合わないときは付いていない扱い */
export function techOf(data: GameData, b: Build): (TechSpec & { key: string }) | undefined {
  const sp = b.special !== undefined ? data.specials?.[b.special] : undefined;
  return sp?.tech && sp.frame === b.frame ? { ...sp.tech, key: b.special! } : undefined;
}

/** 待ち時間と出ている残りを進める */
export function techTick(me: Machine, dt: number, fi: number, rec: World['E'] | null, bodyRule = false): void {
  if (!me.tech) return;
  if ((me.techT ?? 0) > 0) {
    me.techT! -= dt;
    // 出終わった時から待ち時間が始まる
    if (me.techT! <= 0) {
      me.techT = 0;
      me.techCd = me.tech.cd;
      if (rec) rec.push({ f: fi, from: me.i, spEnd: me.tech.key });
      // クイックドリフトの終わりに、砲を相手へ向け直す（物としての本来の動き ADR-229 では、砲は旋回の速さでしか回らないので一瞬では向かない）
      if (me.tech.eff === 'drift' && me.face !== undefined && me.techTo && !bodyRule) me.face = me.techTo;
    }
  } else if ((me.techCd ?? 0) > 0) me.techCd! -= dt;
}

/** きっかけが成り立ったら技を出す（ほかの一気の動きの最中は出さない） */
export function techTrigger(ctx: World, me: Machine, en: Machine, d: number): void {
  const tc = me.tech;
  if (!tc || (me.techT ?? 0) > 0 || (me.techCd ?? 0) > 0) return;
  if (!cond(ctx, tc.when, me, en, d)) return;
  me.techT = tc.dur;
  me.uses++;
  // 画面の合図と、出ている間の演出（特殊チップと同じ出来事。どの技かは tech）
  if (ctx.rec)
    ctx.E.push({
      f: ctx.fi,
      from: me.i,
      special: tc.key,
      tech: tc.eff,
      dur: Math.round(tc.dur / ctx.dt),
      tx: me.x,
      ty: me.y,
    });
}

/**
 * 技が動きを決めている間の [向き x, 向き y, 速さ, 車体の扱い]。決めていなければ null。
 * ドリフト: 相手の背後の、自分の射程の range 倍の距離へ回る。砲撃態勢: その場に止まる
 */
export function techMove(
  ctx: World,
  me: Machine,
  en: Machine,
  d: number,
  ux: number,
  uy: number,
): [number, number, number, DriveMode] | null {
  const tc = me.tech;
  if (!tc || !((me.techT ?? 0) > 0)) return null;
  if (tc.eff === 'siege') return [0, 0, 0, 'go'];
  if (tc.eff !== 'drift') return null;
  const w = me.s.p.main,
    f = backAng(ctx, en) ?? Math.atan2(-uy, -ux),
    near = me.s.r + en.s.r + 20,
    rs = Math.max(near, w.melee ? 0 : w.range * (tc.range ?? 0.8)),
    px = en.x - Math.cos(f) * rs,
    py = en.y - Math.sin(f) * rs,
    L = Math.hypot(px - me.x, py - me.y) || 1;
  let vx = (px - me.x) / L,
    vy = (py - me.y) / L;
  // 相手の体を突き抜けないよう、近いときは横へ逃がす
  if (d < near) {
    vx += -uy * me.dir;
    vy += ux * me.dir;
  }
  me.techTo = Math.atan2(en.y - me.y, en.x - me.x);
  return [vx, vy, me.s.spd * (tc.spd ?? 2), 'slip'];
}
