import { describe, expect, it } from 'vitest';
import { belowBand, unstack } from './hud';

describe('頭上の札の重なりよけ', () => {
  it('離れていれば動かさない', () => {
    const at = [
      { x: 100, y: 300 },
      { x: 400, y: 300 },
    ];
    unstack(at);
    expect(at.map((p) => p.y)).toEqual([300, 300]);
  });
  it('近い札は上の方をさらに上へ（3台でも重ならない）', () => {
    const at = [
      { x: 200, y: 300 },
      { x: 220, y: 290 },
      { x: 240, y: 296 },
    ];
    unstack(at);
    for (let p = 0; p < 3; p++)
      for (let q = p + 1; q < 3; q++) expect(Math.abs(at[p].y - at[q].y)).toBeGreaterThanOrEqual(44);
  });
});

describe('上の名札・時間の下に札を潜らせない', () => {
  const bands = [{ l: 600, r: 680, b: 76 }];
  it('帯と重ならなければそのまま', () => {
    expect(belowBand(300, 60, 150, 30, bands)).toBe(60);
    expect(belowBand(640, 200, 150, 30, bands)).toBe(200);
  });
  it('時間の真下に来た札は帯の下まで下げる', () => {
    expect(belowBand(640, 60, 150, 30, bands)).toBe(106);
  });
});
