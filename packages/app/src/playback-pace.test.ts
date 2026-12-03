import { describe, expect, it } from 'vitest';
import { PlaybackPace } from './playback-pace';

const ev = (x: Record<string, unknown>) => ({ e: { f: 0, from: 0, ...x } });

describe('再生の間（見せ場のスロー、ADR-175）', () => {
  it('読み勝ちのあとは少しのあいだ遅く流し、すぐ元に戻る', () => {
    const p = new PlaybackPace();
    p.feed([ev({ read: true })]);
    expect(p.stop).toBeGreaterThan(0);
    expect(p.rate(0.1)).toBeLessThan(1);
    for (let k = 0; k < 5; k++) p.rate(0.1);
    expect(p.rate(0.1)).toBe(1);
  });
  it('続けて見せ場が来ても、間をあけるまでは次のスローを入れない', () => {
    const p = new PlaybackPace();
    p.feed([ev({ counter: true })]);
    for (let k = 0; k < 5; k++) p.rate(0.1);
    p.feed([ev({ hit: true, dmg: 60 })]);
    expect(p.rate(0.1)).toBe(1);
  });
  it('小さな当たりではスローにしない', () => {
    const p = new PlaybackPace();
    p.feed([ev({ hit: true, dmg: 8 })]);
    expect(p.rate(0.1)).toBe(1);
  });
});
