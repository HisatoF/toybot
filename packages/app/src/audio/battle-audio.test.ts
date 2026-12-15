import { beforeEach, expect, it, vi } from 'vitest';
import type { FrameRecord } from '@toybot/types';
import { DEFAULT_BUILD } from '@toybot/data';
import { BattleAudio } from './battle-audio';
import { sound } from './player';

vi.mock('./player', () => ({ sound: { ambience: vi.fn(), play: vi.fn() } }));

function frame(x: number): FrameRecord {
  return {
    a: [100, 300, 90],
    b: [500, 300, 90],
    x: [
      [x, 300, 90],
      [300, 300, 90],
    ],
    tu: [[420, 300, 2]],
    m: [],
    bo: [],
    cf: [],
    pr: [],
    mg: [],
  };
}
const pan = (x: number) => (x - 300) / 300;
const audio = new BattleAudio();
beforeEach(() => {
  vi.clearAllMocks();
  const last = frame(550);
  last.a[11] = true;
  last.b[10] = true;
  audio.load(Array(4).fill(DEFAULT_BUILD), [frame(50), last], 'open', 0);
});

it('座標のない発射は記録時の機体か置き砲台、光線は発射点、命中は着弾点から鳴る', () => {
  for (const [e, x] of [
    [{ fire: true, f: 0, from: 2 }, 50],
    [{ fire: true, f: 1, from: 2, kind: 'turret' }, 420],
    [{ beam: true, sx: 30, sy: 300 }, 30],
    [{ hit: true, dmg: 8, sx: 30, sy: 300, tx: 450, ty: 300 }, 450],
  ] as const) {
    audio.listen(-1, 1, [{ e }], true, pan);
    expect(sound.play).toHaveBeenLastCalledWith(expect.any(String), pan(x), expect.any(Number));
  }
  expect(sound.play).toHaveBeenCalledTimes(4);
});

it('座標のないチップ音は発動したコマの機体から鳴らし、座標つきの技は記録を優先する', () => {
  audio.listen(
    -1,
    0,
    [{ e: { f: 0, from: 2, special: 'opening' } }, { e: { f: 0, from: 1, special: 'brace', quiet: true } }],
    false,
    pan,
  );
  expect(sound.play).toHaveBeenCalledExactlyOnceWith('chipWind', pan(50), 1);
  audio.listen(
    0,
    1,
    [
      { e: { f: 1, from: 2, special: 'rewind', sub: true } },
      { e: { f: 1, from: 0, special: 'siege', tx: 400, ty: 300 } },
    ],
    false,
    pan,
  );
  expect(sound.play).toHaveBeenCalledWith('chipHeal', pan(550), 0.6);
  expect(sound.play).toHaveBeenCalledWith('chipFlame', pan(400), 1);
});

it('移動の音を含めて同時に4音まで。早送りでは命中などの2音まで', () => {
  const events = [{ e: { hit: true, dmg: 35, crit: true } }, { e: { fire: true, f: 1, from: 2 } }];
  audio.listen(0, 1, events, false, pan);
  expect(vi.mocked(sound.play).mock.calls.map(([k]) => k)).toEqual(['hitHuge', 'crit', 'charge', 'dodge']);
  vi.clearAllMocks();
  audio.listen(0, 1, events, true, pan);
  expect(vi.mocked(sound.play).mock.calls.map(([k]) => k)).toEqual(['hitHuge', 'crit']);
});
