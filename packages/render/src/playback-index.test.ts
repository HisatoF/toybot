import { describe, expect, it } from 'vitest';
import type { BattleEvent, FrameRecord } from '@toybot/types';
import { PlaybackIndex } from './playback-index';

/** 前進・後退、向きの折り返し、溜め・跳躍・被弾を含む短い記録。向きのない古い記録も作る。 */
function frame(i: number, team: boolean, legacy: boolean): FrameRecord {
  const row = (k: number) => {
    const a: unknown[] = new Array(19).fill(0);
    a[0] = 130 + k * 60 + 22 * Math.sin(i * 0.65 + k);
    a[1] = 200 + Math.cos(i * 0.21) * 35;
    a[2] = k === 2 && i >= 11 ? 0 : 90;
    a[4] = 'lunge';
    a[11] = i > 0 && i < 10;
    a[15] = i === 8 ? 0.4 : 0;
    if (!legacy) a[20] = i < 5 ? 3.1 : -3.1;
    return a;
  };
  return {
    a: row(0),
    b: row(1),
    ...(team ? { x: [row(2), row(3)], tg: [3, 2, 1, 0] } : {}),
    m: [],
    tu: [],
    bo: [],
    cf: [],
    pr: [],
    mg: [],
  };
}

describe('対戦の再生用の索引', () => {
  for (const team of [true, false])
    for (const legacy of [true, false])
      it(`${team ? '2対2' : '1対1'}・向き${legacy ? 'なし' : 'あり'}で追記と一括作成が全フレーム一致する`, () => {
        const index = new PlaybackIndex();
        const frames: FrameRecord[] = [],
          events: BattleEvent[] = [];
        for (const n of [1, 2, 5, 6, 11, 12, 14, 22]) {
          while (frames.length < n) {
            const f = frames.length;
            frames.push(frame(f, team, legacy));
            if (f === 4 || f === 10)
              for (const dmg of [6, 30, 3])
                events.push({ f, from: 1, ...(team ? { to: 2 } : {}), hit: true, dmg, sx: 40, sy: 280 });
            if (f === 11) events.push({ f, from: team ? 2 : 0, out: true });
          }
          const previous = index.pose[0]?.poses[0];
          const settled = index.frames.length >= 2;
          index.extend(frames, events);
          const reference = new PlaybackIndex();
          reference.extend(frames, events);
          expect(index).toEqual(reference);
          if (settled) expect(index.pose[0].poses[0]).toBe(previous);
          expect(index.frames[n - 1][1]).toBe(index.snapAt[1][n - 1]);
        }
        expect(index.down).toEqual(team ? [Infinity, Infinity, 11, Infinity] : [Infinity, Infinity]);
        expect(index.fell[team ? 2 : 0]).toBe(11);
        expect(index.evAt[4]).toHaveLength(3);
      });

  it('次の位置が届いたら直前の仮の姿勢を更新し、被弾は受けた機体だけに反映する', () => {
    const ix = new PlaybackIndex();
    const frames = [frame(0, false, false), frame(1, false, false)];
    ix.extend(frames, []);
    const before = ix.pose[0].poses[1].pitch;
    frames.push(frame(2, false, false));
    ix.extend(frames, [{ f: 2, from: 1, hit: true, dmg: 20, sx: 0, sy: 0 }]);
    expect(ix.pose[0].poses[1].pitch).not.toEqual(before);
    const noHit = new PlaybackIndex();
    noHit.extend(frames, []);
    expect(ix.pose[0].poses[2]).not.toEqual(noHit.pose[0].poses[2]);
    expect(ix.pose[1].poses[2]).toEqual(noHit.pose[1].poses[2]);
  });
});
