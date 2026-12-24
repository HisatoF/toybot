import { expect, it } from 'vitest';
import type { FrameRecord } from '@toybot/types';
import { LowTrack } from './hud-low';
import { placeHeads, type Head } from './hud-layout';

const machine = (x: number, y: number, hp = 90) => [x, y, hp, ...Array<number>(16).fill(0)];
const frame = (a: number[], b: number[]) =>
  ({ a, b, x: [], m: [], tu: [], bo: [], cf: [], pr: [], mg: [] }) as unknown as FrameRecord;
const stay = (n: number, a: number[], b: number[]) => Array.from({ length: n }, () => frame(a, b));
const apart = [machine(150, 300), machine(450, 300)] as const;
const rear = machine(300, 260),
  front = machine(300, 320);

function track(frames: FrameRecord[], radii = [17, 17]) {
  const low = new LowTrack(radii);
  low.extend(frames);
  return low;
}

it('奥の機体を隠す手前の札だけを足もとへ下げ、横並びや撃破後は頭上に置く', () => {
  const low = track(stay(2, front, rear));
  expect([low.at(0, 1), low.at(1, 1)]).toEqual([1, 0]);
  const side = track(stay(2, machine(240, 300), machine(360, 300)));
  expect([side.at(0, 1), side.at(1, 1)]).toEqual([0, 0]);
  expect(track(stay(2, front, machine(300, 260, 0))).at(0, 1)).toBe(0);
});

it('なめらかに下がり、離れてもしばらく残り、前後が入れ替わればすぐ頭上へ戻る', () => {
  const frames = [...stay(10, ...apart), ...stay(30, front, rear), ...stay(80, ...apart)];
  const low = track(frames);
  expect(low.at(0, 9)).toBe(0);
  expect(low.at(0, 12)).toBeGreaterThan(0);
  expect(low.at(0, 12)).toBeLessThan(1);
  expect(low.at(0, 30)).toBe(1);
  expect(low.at(0, 60)).toBe(1);
  expect(low.at(0, 119)).toBe(0);
  const swap = track([...stay(30, front, rear), ...stay(10, rear, front)]);
  expect([swap.at(0, 39), swap.at(1, 39)]).toEqual([0, 1]);
});

it('記録を分けて足しても、一度に渡したときと同じ位置になる。チーム戦では下げない', () => {
  const frames = [...stay(10, ...apart), ...stay(30, front, rear)];
  const live = new LowTrack([17, 17]);
  live.extend(frames.slice(0, 13));
  live.extend(frames);
  const whole = track(frames);
  for (const pos of [5, 12.5, 14, 39]) expect(live.at(0, pos)).toBe(whole.at(0, pos));
  expect(track(frames, [17, 17, 17, 17]).at(0, 39)).toBe(0);
});

it('足もとの札の行動名は、車体に重ねず札の横に出す', () => {
  const head = (x: number, y: number, low: boolean): Head => ({
    ...{ x, y, low, hw: 70, h: 24 },
    ...{ tagWidth: low ? 60 : 0, tagHeight: low ? 22 : 0 },
  });
  const body = { l: 460, r: 540, t: 300, b: 380 };
  const at = [head(500, 420, true), head(500, 180, false)];
  placeHeads(at, [{ l: 450, r: 550, b: 50 }], 1000, 600, [body]);
  const tag = at[0].tag!;
  expect(at[0].y).toBe(420);
  expect(tag.t).toBeGreaterThan(body.b);
  expect(tag.r <= 430 || tag.l >= 570).toBe(true);
});
