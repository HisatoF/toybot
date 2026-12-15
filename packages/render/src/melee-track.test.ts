import { describe, expect, it } from 'vitest';
import { readMachine } from '@toybot/record';
import type { BattleEvent, FrameRecord } from '@toybot/types';
import { armPose } from './melee-pose';
import { armTrack, indexedArmTrack, type IndexedArmTrack } from './melee-track';
import { PlaybackIndex } from './playback-index';
import type { VehicleRig } from './vehicle';

const rig = {
  R: 17,
  turret: { position: { x: 2, y: 17 } },
  barrel: { position: { y: 4 } },
} as VehicleRig;
const rigs = [rig, rig];

function frame(f: number): FrameRecord {
  const a: unknown[] = [200, 300, 90],
    b: unknown[] = [250, 300, 90];
  a[11] = [1, 2, 6, 7, 9, 10, 13, 15, 17, 18].includes(f);
  if (f === 17 || f === 18) a[4] = 'lunge';
  a[15] = b[15] = 0;
  // 6〜7 は再使用待ちの間に始めたサブ武器の溜め。途中で待ちが明けても主武器には切り替わらない。
  const cd = [3, 4, 6, 8, 11, 14, 16, 19].includes(f) ? 12 : 0;
  return { a, b, cd: [cd], m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
}

describe('近接の振りの追記', () => {
  it.each(['upper', 'pile', 'hammer'])('%s は途中までの一括作成と一致し、巻き戻しても同じ姿になる', (main) => {
    const index = new PlaybackIndex(),
      frames: FrameRecord[] = [],
      events: BattleEvent[] = [];
    let live: IndexedArmTrack | null = null;
    for (const n of [1, 2, 3, 4, 5, 7, 10, 12, 13, 14, 20]) {
      while (frames.length < n) {
        const f = frames.length;
        frames.push(frame(f));
        if ([4, 13, 16].includes(f)) {
          const e = { f, kind: 'main', from: 0, hit: true, dmg: 20 };
          events.push({ ...e, fire: true, dmg: 0 }, { ...e, boom: true }, e, { ...e, dmg: 99 });
        }
      }
      index.extend(frames, events);
      const first = live?.strikes[0];
      live ??= indexedArmTrack(main, 'M', 0, index.snapAt, index.evAt, rigs, frames)!;
      live.extend();
      if (first?.hit) expect(live.strikes[0]).toBe(first);
      const whole = armTrack(main, 'M', 0, index.snapAt, events, rigs, frames)!;
      expect(live.strikes).toEqual(whole.strikes);
      expect(live.wind).toEqual(whole.wind);
      expect(live.cd(n)).toBe(frames[n - 1].cd![0]);
      for (let pos = n - 1; pos >= 0; pos -= 0.5)
        expect(armPose(live, index.snapAt[0], pos)).toEqual(armPose(whole, index.snapAt[0], pos));
      // 3 で仮の空振り。4 の命中が届いたらそれだけを残す。
      if (main === 'upper' && n === 4) expect(live.strikes).toMatchObject([{ f: 3, hit: false }]);
      if (n === 5) expect(live.strikes).toMatchObject([{ f: 4, hit: true, dmg: 20 }]);
    }
    expect(live!.strikes.map((s) => s.f)).toEqual(main === 'upper' ? [4, 11, 13, 16] : [4, 13, 16]);
    if (main === 'upper') expect([...live!.wind!.keys()].filter((f) => live!.wind![f])).toEqual([1, 2, 9, 10, 13, 15]);
  });

  it('1分間を1フレームずつ追記しても、過去の待機中のフレームと出来事を読み直さない', () => {
    let poses = 0,
      events = 0;
    const idle = {
      ...readMachine([200, 300, 90]),
      get windingUp() {
        poses++;
        return false;
      },
    };
    const row = (f: number) => [
      {
        f,
        from: 0,
        get kind() {
          events++;
          return 'sub';
        },
      },
    ];
    const snapAt = [[idle]],
      evAt = [row(0)],
      live = indexedArmTrack('upper', 'M', 0, snapAt, evAt, rigs, [])!;
    for (let f = 1; f < 1800; f++) {
      snapAt[0].push(idle);
      evAt.push(row(f));
      live.extend();
    }
    expect(poses).toBe(1800);
    expect(events).toBe(1800);
    expect(live.wind).toHaveLength(1800);
  });
});
