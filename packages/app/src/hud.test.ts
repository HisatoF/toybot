import { describe, expect, it } from 'vitest';
import { belowBand, clearClock, unstack } from './hud';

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

describe('時計との重なりよけ', () => {
  const clock = { l: 600, r: 680, b: 70 };
  it('時計に重なる札は、時計の下へずらす', () => {
    const at = [{ x: 640, y: 60 }];
    expect(clearClock(at, clock)).toEqual([true]);
    expect(at[0].y).toBe(70 + 44 + 6);
  });
  it('2 台とも時計の下なら、縦に並べる（札どうしも重ならない）', () => {
    const at = [
      { x: 650, y: 66 },
      { x: 630, y: 58 },
    ];
    expect(clearClock(at, clock)).toEqual([true, true]);
    expect(at.map((p) => p.y)).toEqual([70 + 6 + 88, 70 + 6 + 44]);
  });
  it('札は時計より下でも、上に出る行動名が重なる高さなら、行動名を下に出す（札は動かさない）', () => {
    const at = [{ x: 640, y: 130 }];
    expect(clearClock(at, clock)).toEqual([true]);
    expect(at[0].y).toBe(130);
  });
  it('横に離れている札・時計より下の札は動かさない', () => {
    const at = [
      { x: 300, y: 60 },
      { x: 640, y: 200 },
      { x: 760, y: 60 },
    ];
    expect(clearClock(at, clock)).toEqual([false, false, false]);
    expect(at.map((p) => p.y)).toEqual([60, 200, 60]);
  });
});
