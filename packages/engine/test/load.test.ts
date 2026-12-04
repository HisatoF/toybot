// 重量と出力の超過（ADR-184）: 重量の超過は出撃できない、出力の超過は出られるが速さと連射が鈍る
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS, validateBuild } from '@toybot/data';
import type { Build } from '@toybot/types';
import { stats } from '../src';

const base = NPCS.find((n) => n.name === 'バネバネ')!;

describe('重量と出力の超過', () => {
  it('重量を超えると出撃できず、サーバーの検証も止める', () => {
    const b: Build = { ...base, defense: 'armor', legs: 'dash' };
    const s = stats(GAME_DATA, b);
    expect(s.weight).toBeGreaterThan(s.wcap);
    expect(s.valid).toBe(false);
    expect(validateBuild(b).some((e) => e.includes('重量'))).toBe(true);
  });

  it('出力を超えても出撃でき、上限÷出力の倍率で速さが落ち再使用待ちが伸びる（威力はそのまま）', () => {
    const b: Build = { ...base, legs: 'blink', sub: 'hack' };
    const s0 = stats(GAME_DATA, { ...b, legs: 'hover', sub: 'aa' }),
      s = stats(GAME_DATA, b);
    expect(s.output).toBeGreaterThan(s.ocap);
    expect(s.valid).toBe(true);
    expect(s.pow).toBeCloseTo(s.ocap / s.output);
    expect(s.p.main.cd).toBeCloseTo(s0.p.main.cd / s.pow);
    expect(s.p.main.dmg).toBeCloseTo(s0.p.main.dmg);
    const hover = stats(GAME_DATA, { ...b, legs: 'hover' });
    expect(s.spd).toBeLessThan(hover.spd);
  });
});
