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

  it('ふだんは、特殊チップの演出が動く（筋・輪・照り返しが出て、チップの絵が回る）', () => {
    const a = scene(1),
      b = scene(2);
    specialFx(a.S, 0, 100, 100, 0, 17, 'guts', true);
    specialFx(b.S, 0, 100, 100, 0, 17, 'guts', true);
    expect([...names(a.calls)].sort()).toEqual(['aura', 'flare', 'glow', 'icon', 'ring', 'streak']);
    expect(of(a.calls, 'icon')[0].args.slice(1, 4)).not.toEqual(of(b.calls, 'icon')[0].args.slice(1, 4));
  });

  it('動きを減らすと、特殊チップの演出は止まった形で残る（効いている印は消さない）', () => {
    fxMotion.calm = true;
    const a = scene(1),
      b = scene(2);
    for (const key of ['guts', 'keen', 'brace', 'opening', 'rewind']) {
      specialFx(a.S, 0, 100, 100, 0, 17, key, true);
      specialFx(b.S, 0, 100, 100, 0, 17, key, true);
    }
    // 動く飾り（立ちのぼる筋・広がる輪・きらめき）は出さない。オーラ・光・チップの絵は出す
    expect([...names(a.calls)].sort()).toEqual(['aura', 'flare', 'glow', 'icon']);
    // 時刻が進んでも、呼び出しがまったく同じ（＝絵が動かない）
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
