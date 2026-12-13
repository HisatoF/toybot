import { afterEach, describe, expect, it } from 'vitest';
import type { FxScene } from './fx-event';
import { finaleFx, specialFx } from './fx-machines';
import { fxMotion } from './motion';

type Call = { name: string; args: unknown[] };
/** 演出の呼び出しを記録するだけの、にせの Effects と場面 */
function scene(t: number, over: Partial<FxScene> = {}): { S: FxScene; calls: Call[] } {
  const calls: Call[] = [];
  const fx = new Proxy(
    {},
    {
      get:
        (_, name) =>
        (...args: unknown[]) =>
          void calls.push({ name: String(name), args }),
    },
  ) as FxScene['fx'];
  return { S: { fx, t, ...over } as FxScene, calls };
}
const names = (calls: Call[]) => new Set(calls.map((c) => c.name));
const of = (calls: Call[], name: string) => calls.filter((c) => c.name === name);

describe('動きを減らす設定（fxMotion.calm）', () => {
  afterEach(() => {
    fxMotion.calm = false;
  });

  it('輪と光柱は発動時だけ出て、持続中は立ちのぼる印だけが残る', () => {
    const start = scene(0.1),
      a = scene(1),
      b = scene(2);
    for (const sample of [start, a, b]) specialFx(sample.S, 0, 100, 100, 0, 17, 'guts', true);
    expect([...names(start.calls)].sort()).toEqual(['aura', 'glow', 'ring', 'streak']);
    for (const { S, calls } of [a, b]) {
      expect(calls.map((c) => c.name)).toEqual(['aura']);
      expect(calls[0].args[8]).toBe(S.t);
    }
  });

  it('動きを減らすと、特殊チップの演出は止まった形で残る（効いている印は消さない）', () => {
    fxMotion.calm = true;
    const a = scene(0.1),
      b = scene(2);
    for (const key of ['guts', 'keen', 'brace', 'opening', 'rewind']) {
      specialFx(a.S, 0, 100, 100, 0, 17, key, true);
      specialFx(b.S, 0, 100, 100, 0, 17, key, true);
    }
    // 発動直後から全種類の印だけを残し、時刻が進んでも動かさない。
    expect([...names(a.calls)]).toEqual(['aura']);
    expect(a.calls.map((c) => c.args[0])).toEqual(['flame', 'spark', 'shield', 'wind', 'heal']);
    expect(a.calls).toEqual(b.calls);
  });

  it('動きを減らすと、決着の紙吹雪を出さない', () => {
    const over = {
      post: 1,
      win: 0,
      snaps: [
        { x: 100, y: 100, hp: 10 },
        { x: 300, y: 300, hp: 5 },
      ],
      rigs: [{ R: 17 }, { R: 17 }],
    } as unknown as Partial<FxScene>;
    const loud = scene(1, over);
    finaleFx(loud.S);
    expect(of(loud.calls, 'confetti')).toHaveLength(2);
    fxMotion.calm = true;
    const calm = scene(1, over);
    finaleFx(calm.S);
    expect(calm.calls).toHaveLength(0);
  });
});
