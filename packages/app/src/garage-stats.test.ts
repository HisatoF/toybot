import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import { loadReading } from './garage-stats';

describe('ガレージでの付け替え比較', () => {
  const base = { weight: 44, wcap: 55, output: 40, ocap: 80 };

  it('上限が下がる場合は元の数値を残し、重量超過と出力不足を別々に示す', () => {
    const preview = { ...base, wcap: 40, ocap: 32 };
    expect(loadReading('weight', base, preview)).toEqual({
      value: 44,
      cap: 40,
      prior: '44 / 55',
      percent: 100,
      warning: 'exceed',
    });
    expect(loadReading('output', base, preview)).toEqual({
      value: 40,
      cap: 32,
      prior: '40 / 80',
      percent: 100,
      warning: 'strain',
    });
  });

  it('超過を解消する候補のときは警告を消し、変わらない数値は一度だけ示す', () => {
    const over = { ...base, wcap: 30, ocap: 40 };
    expect(loadReading('weight', over, base)).toMatchObject({ cap: 55, percent: 80, warning: '' });
    expect(loadReading('output', over)).toMatchObject({ prior: '', percent: 100, warning: '' });
  });

  it('初期装備で全ての車体に載せ替え、出撃可否や出力低下の表示がシミュレーションに合う', () => {
    const current = stats(GAME_DATA, DEFAULT_BUILD);
    for (const { frame, legs, defense } of Object.values(GAME_DATA.chassis)) {
      const next = stats(GAME_DATA, { ...DEFAULT_BUILD, frame, legs, defense });
      const weight = loadReading('weight', current, next),
        output = loadReading('output', current, next);
      expect(weight.warning === 'exceed').toBe(!next.valid);
      expect(output.warning === 'strain').toBe(next.overO);
      expect(weight.cap).toBe(next.wcap);
      expect(output.cap).toBe(next.ocap);
    }
  });
});
