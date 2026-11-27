import { describe, expect, it } from 'vitest';
import type { League } from '@toybot/types';
import { START, afterMatch, nextOpponent, sanitizeProgress } from './league';

const L: League[] = [
  { key: 'a', name: 'A', npcs: ['x', 'y'], stage: 'open' },
  { key: 'b', name: 'B', npcs: ['z'], stage: 'open' },
];

describe('リーグの勝ち抜き', () => {
  it('勝つと次の相手、全員倒すと昇格、最後は制覇', () => {
    let o = afterMatch(START, L, 0);
    expect(nextOpponent(o.progress, L)).toBe('y');
    o = afterMatch(o.progress, L, 0);
    expect(o.promotedTo?.key).toBe('b');
    expect(nextOpponent(o.progress, L)).toBe('z');
    o = afterMatch(o.progress, L, 0);
    expect(o.champion).toBe(true);
    expect(nextOpponent(o.progress, L)).toBeNull();
  });
  it('負けや引き分けでは進まず、同じ相手に再挑戦', () => {
    for (const w of [1, -1] as const) {
      const o = afterMatch(START, L, w);
      expect(nextOpponent(o.progress, L)).toBe('x');
      expect(o.progress.lostTo).toBe('x');
    }
  });
  it('壊れた保存は最初から', () => {
    expect(sanitizeProgress(null, L)).toEqual(START);
    expect(sanitizeProgress({ league: 0, beaten: 5 }, L)).toEqual(START);
    expect(sanitizeProgress({ league: 1, beaten: 0, lostTo: 'z' }, L)).toEqual({ league: 1, beaten: 0, lostTo: 'z' });
  });
});
