import { beforeEach, expect, it, vi } from 'vitest';
import type { FrameRecord } from '@toybot/types';
import { DEFAULT_BUILD } from '@toybot/data';
import { CONFETTI_AT, FALL_LAND, KO_PARTS_AT } from '@toybot/render';
import { BattleAudio } from './battle-audio';
import { sound } from './player';
import { SOUNDS } from './sounds';

vi.mock('./player', () => ({ sound: { ambience: vi.fn(), play: vi.fn(), preload: vi.fn() } }));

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

it('チーム戦でも1回に1台だけ走行音を鳴らし、早送りでは省く', () => {
  const wheels = { ...DEFAULT_BUILD, legs: 'dash', frame: 'M' as const };
  const frames = Array.from({ length: 17 }, (_, i) => {
    const current = frame(200 + 2 * i);
    current.a[0] = 100 + 2 * i;
    return current;
  });
  audio.load([wheels, wheels, { ...wheels, legs: 'hover' }, wheels], frames, 'open', 0);
  expect(sound.preload).toHaveBeenLastCalledWith(expect.arrayContaining(['wheels', 'hover', 'ko', 'fall', 'applause']));
  audio.listen(0, 8, [], false, pan);
  expect(sound.play).toHaveBeenCalledExactlyOnceWith('wheels', pan(116), expect.any(Number), expect.any(Number));
  audio.listen(8, 16, [], false, pan);
  expect(sound.play).toHaveBeenLastCalledWith('hover', pan(232), expect.any(Number), expect.any(Number));
  vi.clearAllMocks();
  audio.listen(0, 16, [], true, pan);
  expect(sound.play).not.toHaveBeenCalled();
});

it('KOの光・歯車・紙吹雪を段階ごとに一度だけ鳴らす。止めた間は進まない', () => {
  const finish = (a: number, b: number) => audio.finish(true, false, 0, a, b);
  finish(-1, 0.001);
  expect(sound.play).toHaveBeenCalledExactlyOnceWith('ko');
  finish(0.001, KO_PARTS_AT);
  expect(sound.play).toHaveBeenLastCalledWith('koParts');
  finish(KO_PARTS_AT, KO_PARTS_AT);
  finish(KO_PARTS_AT, CONFETTI_AT - 0.001);
  expect(sound.play).toHaveBeenCalledTimes(2);
  finish(CONFETTI_AT - 0.001, CONFETTI_AT);
  finish(CONFETTI_AT, 1.4);
  expect(vi.mocked(sound.play).mock.calls.map(([key]) => key)).toEqual(['ko', 'koParts', 'applause']);
});

it('場外は落下側で机に着く音を鳴らし、爆発はしない。途中退場は一続きの音', () => {
  audio.load(Array(4).fill(DEFAULT_BUILD), [frame(50), frame(50)], 'open', 0);
  const out = [{ e: { out: true, tx: 590, ty: 260 } }];
  audio.listen(0, 1, out, false, pan);
  expect(sound.play).toHaveBeenCalledExactlyOnceWith('fall', pan(590), 1);
  vi.clearAllMocks();
  audio.listen(0, 1, out, false, pan, true);
  audio.finish(true, true, 1, -1, FALL_LAND - 0.01);
  expect(sound.play).toHaveBeenCalledExactlyOnceWith('fallStart', pan(590), 1);
  audio.finish(true, true, 1, FALL_LAND - 0.01, FALL_LAND);
  expect(sound.play).toHaveBeenLastCalledWith('land', pan(590));
  audio.finish(true, true, 1, FALL_LAND, 1.1);
  expect(vi.mocked(sound.play).mock.calls.map(([key]) => key)).toEqual(['fallStart', 'land', 'applause']);
});

it('時間切れは拍手だけ。引き分けと末尾へのシークは鳴らさない', () => {
  audio.finish(false, false, -1, -1, 2);
  audio.finish(true, false, 0, Infinity, 2);
  expect(sound.play).not.toHaveBeenCalled();
  audio.finish(false, false, 0, -1, 2);
  expect(sound.play).toHaveBeenCalledExactlyOnceWith('applause');
});

it('勝利印の着地は既存の打音を短く重ねる。勝利ジングルは鳴らし直さない', () => {
  expect(sound.preload).toHaveBeenCalledWith(expect.arrayContaining(['stamp', 'stampWood']));
  expect(SOUNDS.stamp.files).toEqual(SOUNDS.hitBig.files);
  expect(SOUNDS.stampWood.files).toEqual(SOUNDS.tap.files);
  expect(SOUNDS.stamp.tail).toBe(0.17);
  expect(SOUNDS.stampWood.tail).toBeLessThan(0.1);
  audio.stamp();
  expect(vi.mocked(sound.play).mock.calls).toEqual([['stamp', 0, 1, 1.32], ['stampWood']]);
});
