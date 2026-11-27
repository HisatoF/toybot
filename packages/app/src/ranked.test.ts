import { describe, expect, it } from 'vitest';
import { tierOf } from './ranked';

describe('ランクマッチの階級', () => {
  it('最初のレート 1000 はいちばん下（ねじ級）。レートが上がると階級が上がる', () => {
    expect(tierOf(1000)).toBe(0);
    expect(tierOf(1049)).toBe(0);
    expect(tierOf(1050)).toBe(1);
    expect(tierOf(1150)).toBe(2);
    expect(tierOf(1300)).toBe(3);
    expect(tierOf(5000)).toBe(3);
    expect(tierOf(0)).toBe(0);
  });
});
