import { describe, expect, it } from 'vitest';
import type { BattleEvent } from '@toybot/types';
import { PlaybackPace, ringOutAtEnd } from './playback-pace';

const hit = (f: number, dmg: number): BattleEvent => ({ f, from: 0, hit: true, dmg });

function playback(events: BattleEvent[], team = false, ko = false) {
  const pace = new PlaybackPace();
  pace.load(events, 91, ko, team);
  return pace;
}

describe('再生の間（ADR-175・251）', () => {
  it.each([0.25, 0.5])('選択した %s 倍速では大きな被弾の停止やスローを重ねない', (rate) => {
    const p = playback([hit(3, 60)]);
    expect(p.advance(0, 1, rate, false)).toBeCloseTo(30 * rate);
    expect(p.advance(0, 1, rate, true)).toBeCloseTo(30 * rate);
  });
  it('読み勝ちの瞬間を止め、少しのあいだ遅く流し、元の速さに滑らかに戻す', () => {
    const p = playback([{ f: 3, from: 0, read: true }]);
    const held = p.advance(0, 0.16, 1, false);
    expect(held).toBe(3);
    const released = p.advance(held, 0.05, 1, false);
    expect(released).toBeGreaterThan(3);
    expect(released).toBeLessThan(4);
    const late = p.advance(released, 0.4, 1, false);
    expect(p.advance(late, 0.1, 1, false) - late).toBeCloseTo(3);
  });

  it('軽い連射・爆心・ガードは止めない。強打の短い止めと大打撃を分ける', () => {
    const at = (...ev: BattleEvent[]) => playback(ev).advance(0, 0.15, 1, false);
    expect(at(hit(1, 8), { ...hit(2, 60), boom: true }, { ...hit(3, 50), g: true })).toBeCloseTo(4.5);
    expect(at(hit(3, 20))).toBeCloseTo(3.75);
    expect(at(hit(3, 35))).toBe(3);
    expect(at(hit(3, 20), hit(3, 35))).toEqual(at(hit(3, 35)));
  });

  it('連続命中をまとめ、続けて見せ場が来てもスローを繰り返さない', () => {
    const a = playback([hit(3, 50)]);
    const b = playback([hit(3, 50), hit(6, 50)]);
    expect(a.advance(0, 0.65, 1, false)).toEqual(b.advance(0, 0.65, 1, false));
    const two = playback([{ f: 3, from: 0, counter: true }, hit(20, 60)]);
    expect(two.advance(20, 0.1, 1, false)).toBeCloseTo(23);
    expect(playback([hit(20, 60)]).advance(20, 0.1, 1, false)).toBeLessThan(22);
    expect(playback([hit(3, 35)], true).advance(0, 0.3, 1, false)).toBeGreaterThan(
      playback([hit(3, 35)]).advance(0, 0.3, 1, false),
    );
  });

  it('ヒットストップの前後に描画間隔の端数を落とさない', () => {
    function sample(fps: number) {
      const p = playback([hit(2, 25), hit(11, 38), hit(38, 21)]);
      let pos = 0;
      for (let i = 0; i < fps * 2; i++) pos = p.advance(pos, 1 / fps, 1, false);
      return pos;
    }
    for (const fps of [15, 30, 60, 120, 144]) expect(sample(fps)).toBeCloseTo(sample(1), 8);
  });

  it('停止中の早送り・動きの軽減・シークは止まりを持ち越さない', () => {
    const p = playback([hit(3, 50)], false, true);
    expect(p.advance(0, 0.12, 1, false)).toBe(3);
    expect(p.advance(3, 0.1, 2, false)).toBeCloseTo(9);
    expect(p.advance(9, 0.1, 1, false)).toBeCloseTo(12);
    expect(p.advance(0, 0.2, 1, true)).toBeCloseTo(6);
    p.advance(0, 0.12, 1, false);
    p.reset();
    expect(p.advance(70, 0.1, 1, false)).toBeCloseTo(73);
    expect(p.advance(89, 0.05, 1, false)).toBeLessThan(90);
    expect(p.advance(89, 0.05, 1, true)).toBe(90);
    expect(p.advance(89, 0.05, 2, false)).toBe(90);
  });

  it('先に相棒が落ちても場内のKOと時間切れは場外扱いにしない', () => {
    const fall = { f: 10, from: 3, out: true };
    expect(ringOutAtEnd([fall], 15, 0)).toBe(false);
    expect(ringOutAtEnd([fall], 10, 1)).toBe(false);
    expect(ringOutAtEnd([fall], 10, 0)).toBe(true);
  });
});
