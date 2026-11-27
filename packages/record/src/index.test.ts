import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import {
  createRecord,
  decodeRecord,
  encodeRecord,
  HAND_MAX,
  readMachine,
  RecordFormatError,
  RECORD_VERSION,
} from './index';

const input = { engineVersion: ENGINE_VERSION, a: NPCS[7], b: NPCS[2], stage: 'blocks', seed: 12345 };

describe('対戦記録', () => {
  it('入力だけの記録から再計算すると同じ結果になる', () => {
    const x = sim(GAME_DATA, input.a, input.b, input.stage, input.seed, false);
    const text = encodeRecord(createRecord(input, x));
    expect(text.length).toBeLessThan(4000);
    const back = decodeRecord(text);
    const y = sim(GAME_DATA, back.input.a, back.input.b, back.input.stage, back.input.seed, true);
    expect({ win: y.win, t: y.t, ko: y.ko }).toEqual(back.result);
  });

  it('フレームを添えた記録も読み書きでき、マシンの状態を名前付きで読める', () => {
    const x = sim(GAME_DATA, input.a, input.b, input.stage, input.seed, true);
    const back = decodeRecord(encodeRecord(createRecord(input, x, { frames: x.F, events: x.E })));
    expect(back.frames?.length).toBe(x.F.length);
    const m = readMachine(back.frames![0].a);
    expect(m.hp).toBe(x.M[0].s.hp);
    expect(typeof m.x).toBe('number');
    expect(m.rule).toEqual({ mv: expect.any(Number), at: expect.any(Number), df: expect.any(Number) });
  });

  it('壊れた記録や新しすぎる版を拒む', () => {
    expect(() => decodeRecord('not json')).toThrow(RecordFormatError);
    expect(() => decodeRecord('{"format":"other"}')).toThrow(RecordFormatError);
    const ok = JSON.parse(encodeRecord(createRecord(input, { win: 0, t: 10, ko: true })));
    expect(() => decodeRecord(JSON.stringify({ ...ok, version: RECORD_VERSION + 1 }))).toThrow(/新しい/);
    expect(() => decodeRecord(JSON.stringify({ ...ok, input: { ...ok.input, seed: 1.5 } }))).toThrow(/シード/);
  });

  it('手で動かした試合は、動かした向きの並びを入力に持ち、同じ並びから計算し直せる', () => {
    const hand: number[] = [];
    for (let f = 0; f < 600; f++) hand.push(Math.round(Math.cos(f / 15) * 100), Math.round(Math.sin(f / 15) * 100));
    const x = sim(GAME_DATA, input.a, input.b, input.stage, input.seed, false, hand);
    const back = decodeRecord(encodeRecord(createRecord({ ...input, hand }, x)));
    expect(back.input.hand).toEqual(hand);
    const y = sim(GAME_DATA, back.input.a, back.input.b, back.input.stage, back.input.seed, false, back.input.hand);
    expect({ win: y.win, t: y.t, ko: y.ko }).toEqual(back.result);
  });

  it('壊れた向きの並び（範囲の外・小数・奇数個・長すぎる）を拒む', () => {
    const ok = JSON.parse(encodeRecord(createRecord(input, { win: 0, t: 10, ko: true })));
    const withHand = (hand: unknown) => JSON.stringify({ ...ok, input: { ...ok.input, hand } });
    expect(decodeRecord(withHand([100, -100, 0, 0])).input.hand).toEqual([100, -100, 0, 0]);
    for (const bad of [[101, 0], [0.5, 0], [1, 2, 3], 'x', new Array(HAND_MAX + 2).fill(0)])
      expect(() => decodeRecord(withHand(bad))).toThrow(/向きの並び/);
  });
});
