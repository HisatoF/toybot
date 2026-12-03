import { describe, expect, it } from 'vitest';
import type { MachineSnapshot } from '@toybot/record';
import { DEFAULT_BUILD } from '@toybot/data';
import { fireSoundOf, stateCues } from './battle-cues';

const snap = (o: Partial<MachineSnapshot>): MachineSnapshot =>
  ({ x: 0, y: 0, hp: 100, windingUp: false, lunging: false, dodging: false, ...o }) as MachineSnapshot;

describe('試合の音', () => {
  it('撃つ音は武器の弾の形で決まる（主武器・サブ武器・置き砲台）', () => {
    const b = { ...DEFAULT_BUILD, main: 'cannon', sub: 'missile', device: 'turret' };
    const f = fireSoundOf([b, { ...b, main: 'blaster', sub: 'net' }]);
    expect(f(0, 'main')).toEqual(['fireCannon', 1]);
    expect(f(0, 'missile')).toEqual(['fireRocket', 1]);
    expect(f(0, 'turret')[0]).toBe('fire');
    expect(f(0, 'turret')[1]).toBeLessThan(1);
    expect(f(1, 'main')).toEqual(['fire', 1]);
    expect(f(1, 'net')).toEqual(['throw', 1]);
  });
  it('溜め・踏み込み・回避の始まりと、弱って煙を吹き始めた所で鳴らす', () => {
    expect(stateCues(snap({}), snap({ windingUp: true }), 100)).toEqual(['charge']);
    expect(stateCues(snap({ windingUp: true }), snap({ windingUp: true }), 100)).toEqual([]);
    expect(stateCues(snap({}), snap({ lunging: true, dodging: true }), 100)).toEqual(['dash']);
    expect(stateCues(snap({}), snap({ dodging: true }), 100)).toEqual(['dodge']);
    expect(stateCues(snap({ hp: 31 }), snap({ hp: 29 }), 100)).toEqual(['sputter']);
    expect(stateCues(snap({ hp: 29 }), snap({ hp: 20 }), 100)).toEqual([]);
    expect(stateCues(snap({ hp: 31 }), snap({ hp: 0 }), 100)).toEqual([]);
  });
});
