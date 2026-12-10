import { describe, expect, it } from 'vitest';
import type { MachineSnapshot } from '@toybot/record';
import { koTarget } from './relay-cam';
import { foeOf, hitOf, nearFoe } from './team';

const snap = (x: number, y: number, hp: number, target?: number) => ({ x, y, hp, target }) as MachineSnapshot;

describe('マシンの番号の読み方（1 対 1 とチーム戦）', () => {
  it('狙う相手: 1 対 1 は相手、チーム戦は記録にある狙い先', () => {
    const duel = [snap(0, 0, 10), snap(9, 0, 10)];
    expect([foeOf(duel, 0), foeOf(duel, 1)]).toEqual([1, 0]);
    const team = [snap(0, 0, 10, 3), snap(9, 0, 10, 2), snap(0, 9, 10, 1), snap(9, 9, 10, 0)];
    expect(team.map((_, k) => foeOf(team, k))).toEqual([3, 2, 1, 0]);
  });

  it('当たった相手: 1 対 1 は撃った側でない方。チーム戦は出来事の to（なければ誰でもない）', () => {
    expect(hitOf({ from: 0 }, 2)).toBe(1);
    expect(hitOf({ from: 1 }, 2)).toBe(0);
    expect(hitOf({ from: 2, to: 3 }, 4)).toBe(3);
    expect(hitOf({ from: 2 }, 4)).toBe(-1);
  });

  it('置き砲台は、いちばん近い動いている敵を向く', () => {
    const team = [snap(0, 0, 10), snap(100, 0, 10), snap(0, 50, 10), snap(20, 0, 10)];
    // 持ち主 0（A チーム）の砲台が (10, 0) にある: 近い敵は 3
    expect(nearFoe(team, 0, 10, 0)).toBe(team[3]);
    // 3 が倒れたら 1
    team[3].hp = 0;
    expect(nearFoe(team, 2, 10, 0)).toBe(team[1]);
    // 1 対 1 は相手
    const duel = [snap(0, 0, 10), snap(9, 0, 0)];
    expect(nearFoe(duel, 0, 5, 5)).toBe(duel[1]);
  });

  it('決着で寄る先: 1 対 1 は倒れた方。チーム戦は全員倒れたチームの、最後に倒れたマシン', () => {
    const duel = [snap(0, 0, 10), snap(9, 0, 0)];
    expect(koTarget(duel, [Infinity, Infinity], 0)).toBeNull();
    expect(koTarget(duel, [Infinity, Infinity], 1)).toBe(duel[1]);
    const team = [snap(0, 0, 10), snap(9, 0, 0), snap(0, 9, 0), snap(9, 9, 0)];
    // B チーム（1 と 3）が全員倒れた。後で倒れたのは 1。A チームの 2 は倒れているが、0 が残っているので寄らない
    expect(koTarget(team, [Infinity, 300, 100, 200], 1)).toBe(team[1]);
    // 時間切れ（どのチームも全員は倒れていない）は寄らない
    team[3].hp = 5;
    expect(koTarget(team, [Infinity, 300, 100, Infinity], 1)).toBeNull();
  });
});
