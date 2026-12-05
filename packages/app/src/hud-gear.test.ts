// 名札の装備のアイコンの再使用待ち（hud-gear.ts）
import { describe, expect, it } from 'vitest';
import type { FrameRecord } from '@toybot/types';
import { coolRatio } from './hud-gear';

/** k = 0・slot = 0（主武器）の待ちだけを持つフレームの並び */
const frames = (main: number[]): FrameRecord[] =>
  main.map((v) => ({ cd: [v, 0, 0, 0, 0, 0, 0, 0] }) as unknown as FrameRecord);

describe('再使用待ちの残りの割合', () => {
  it('待ちが始まった時の長さで割る（使った直後は 1、使えるときは 0）', () => {
    const F = frames([0, 0, 20, 20, 19, 15, 10, 5, 1, 0]);
    expect(coolRatio(F, 1, 0, 0)).toBe(0);
    expect(coolRatio(F, 2, 0, 0)).toBe(1);
    expect(coolRatio(F, 6, 0, 0)).toBe(0.5);
    expect(coolRatio(F, 9, 0, 0)).toBe(0);
  });

  it('続けて撃ったときは、いちばん新しい待ちの長さで割る', () => {
    const F = frames([30, 20, 10, 1, 12, 12, 9, 6]);
    expect(coolRatio(F, 4, 0, 0)).toBe(1);
    expect(coolRatio(F, 7, 0, 0)).toBe(0.5);
  });

  it('ごく短い待ち（0.5 秒未満）と、待ちの無い記録は出さない', () => {
    expect(coolRatio(frames([0, 3, 3, 2, 1]), 2, 0, 0)).toBe(0);
    const old = [{}, {}, {}] as unknown as FrameRecord[];
    expect(coolRatio(old, 2, 0, 0)).toBe(0);
  });

  it('ほかのマシン・ほかの装備の待ちは混ざらない', () => {
    const F = [{ cd: [0, 40, 0, 0, 25, 0, 0, 0] }, { cd: [0, 20, 0, 0, 25, 0, 0, 0] }] as unknown as FrameRecord[];
    expect(coolRatio(F, 1, 0, 0)).toBe(0);
    expect(coolRatio(F, 1, 0, 1)).toBe(0.5);
    expect(coolRatio(F, 1, 1, 0)).toBe(1);
  });
});
