import { describe, expect, it } from 'vitest';
import { CheerMeter } from './cheer';

describe('観戦中の応援（結果は変えない見せ方だけの関与）', () => {
  it('押すと盛り上がりとコンボが溜まり、間を空けるとコンボが切れて冷める', () => {
    const c = new CheerMeter();
    c.press(null);
    c.tick(0.5);
    c.press(null);
    expect(c.combo).toBe(2);
    expect(c.total).toBe(2);
    expect(c.hype).toBeGreaterThan(0);
    c.tick(2);
    expect(c.combo).toBe(0);
    expect(c.hype).toBeLessThan(20);
  });
  it('山場の間の応援は合った応援になり、ふだんより大きく溜まる', () => {
    const plain = new CheerMeter();
    plain.press(null);
    const synced = new CheerMeter();
    const r = synced.press('turn');
    expect(r.synced).toBe(true);
    expect(synced.syncedCount).toBe(1);
    expect(synced.hype).toBeGreaterThan(plain.hype);
  });
  it('盛り上がりは上限で止まり、段は 0〜4', () => {
    const c = new CheerMeter();
    for (let k = 0; k < 30; k++) c.press('clutch');
    expect(c.hype).toBe(100);
    expect(c.level).toBe(4);
  });
  it('リセットで全部戻る', () => {
    const c = new CheerMeter();
    c.press('first');
    c.reset();
    expect([c.hype, c.combo, c.total, c.syncedCount, c.level]).toEqual([0, 0, 0, 0, 0]);
  });
});
