import { describe, expect, it } from 'vitest';
import type { Build, GameData } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { createBattle, stepBattle } from '../src/index';
import { escapeWall } from '../src/steer';
import type { Machine } from '../src/state';

/** 動きを落ち着かせる仕組み（rules.motion.steady、ADR-188）を外したデータ */
const OFF: GameData = {
  ...GAME_DATA,
  rules: { ...GAME_DATA.rules, motion: { ...GAME_DATA.rules.motion, steady: undefined } },
};
const npc = (name: string) => NPCS.find((n) => n.name === name)!;

/** 速度の向きが 0.6 秒以内に 120 度以上変わった回数（1 秒あたり）と、移動のチップがいちばん短く続いた秒 */
function wobble(data: GameData, a: Build, b: Build, seeds: number[]) {
  let rev = 0,
    t = 0,
    short = 9;
  for (const seed of seeds) {
    const bt = createBattle(data, a, b, 'open', seed, false);
    const st = [0, 1].map(() => ({ hx: 0, hy: 0, hT: 0, rule: -2, since: 0 }));
    while (stepBattle(bt)) {
      const c = bt.ctx;
      c.M.forEach((m, i) => {
        const s = st[i],
          sp = Math.hypot(m.vx, m.vy);
        t += c.dt;
        if (m.rule.mv !== s.rule) {
          if (s.rule !== -2 && c.t - s.since > 1e-6) short = Math.min(short, c.t - s.since);
          s.rule = m.rule.mv;
          s.since = c.t;
        }
        if (sp <= 20 || m.dodgeT > 0 || m.lungeT > 0 || m.airT > 0) return;
        if (s.hT && c.t - s.hT < 0.6 && (m.vx * s.hx + m.vy * s.hy) / sp < -0.5) {
          rev++;
          s.hT = 0;
        }
        if (!s.hT || c.t - s.hT >= 0.3) {
          s.hx = m.vx / sp;
          s.hy = m.vy / sp;
          s.hT = c.t;
        }
      });
    }
  }
  return { rev: rev / t, short };
}

describe('動きを落ち着かせる（ADR-188）', () => {
  it('近づかれたら下がって回る相手（ピョンタ）の切り返しが減る', () => {
    const seeds = [1, 2, 3, 4, 5, 6];
    const on = wobble(GAME_DATA, npc('ピョンタ'), DEFAULT_BUILD, seeds),
      off = wobble(OFF, npc('ピョンタ'), DEFAULT_BUILD, seeds);
    // 砲の旋回を遅くしてから（ADR-213）、回る向きの元になる相手の砲の向きがゆっくり動くので、
    // 仕組みを外したときの切り返しも 0.43→0.29 回/秒に減った（腕が車体に乗ってからは約 0.41）
    console.log('REV', on.rev, off.rev);
    // S の砲の旋回を 120→150 度/秒にしてから（ADR-230）、相手の砲が早く向き直って振れが減り、外したときも約 0.16 回/秒（仕組みありは約 0.11）
    expect(off.rev).toBeGreaterThan(0.14);
    // 腕が車体に乗ってから（ADR-228）は、相手の砲の向きが車体と一緒に振れるので、仕組みありでも約 0.25 回/秒
    // （乗せる前は約 0.145 回/秒でほぼ半分だった）。仕組みを外したときの 7 割ほどに収まっていることを見る
    expect(on.rev).toBeLessThan(off.rev * 0.75);
  });
  it('移動のチップは、切り替わってから mvHold 秒は切り替わらない', () => {
    const hold = GAME_DATA.rules.motion.steady!.mvHold;
    const on = wobble(GAME_DATA, npc('ハネカエシ'), npc('バラバラ改'), [1, 2, 3, 4]);
    // 行動が使えなくなって替わる場合を除き、いちばん短い続きも mvHold 以上（1 フレームぶんの誤差を見る）
    expect(on.short).toBeGreaterThanOrEqual(hold - 1 / 30 - 1e-6);
    expect(wobble(OFF, npc('ハネカエシ'), npc('バラバラ改'), [1, 2, 3, 4]).short).toBeLessThan(hold - 1 / 30);
  });
  it('壁沿いに逃げる向きは、壁から離れるまで変えない', () => {
    const me = { x: 30, y: 300, s: { r: 12 } } as unknown as Machine;
    // 左の壁へ下がろうとして、縦の向きが少し上・少し下と揺れても、最初に決めた向きへ逃げ続ける
    const a = escapeWall(me, 'retreat', -1, 0.1, 0, true),
      b = escapeWall(me, 'retreat', -1, -0.1, 0, true);
    expect(a[0]).toBe(0);
    expect(Math.sign(a[1])).toBe(1);
    expect(Math.sign(b[1])).toBe(1);
    // 仕組みなしだと、揺れに合わせて向きが変わる
    expect(Math.sign(escapeWall(me, 'retreat', -1, -0.1)[1])).toBe(-1);
    // 壁から離れたら忘れる
    me.x = 300;
    escapeWall(me, 'retreat', -1, -0.1, 0, true);
    expect(me.slideY).toBeUndefined();
  });
  it('隅では、もう一方の壁から離れる向きへ逃げる', () => {
    const me = { x: 30, y: 30, s: { r: 12 } } as unknown as Machine;
    const [vx, vy] = escapeWall(me, 'retreat', -0.7, -0.7, 0, true);
    expect(vx > 0 || vy > 0).toBe(true);
    expect(vx >= 0 && vy >= 0).toBe(true);
  });
});
