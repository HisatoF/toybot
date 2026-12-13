import { describe, expect, it } from 'vitest';
import { specialsAt, specialsAtFrames } from './special-spans';

describe('特殊チップが効いている間（出来事から引く）', () => {
  const E = [
    { f: 10, from: 0, special: 'guts' },
    { f: 10, from: 0, special: 'brace', sub: true },
    // 効いている最中の付き直し（合図だけ）は、同じ区間のまま
    { f: 40, from: 0, special: 'guts' },
    { f: 60, from: 0, spEnd: 'brace', sub: true },
    { f: 160, from: 0, spEnd: 'guts' },
    // 効き終わりがないまま試合が終わる物は、最後まで効いている
    { f: 200, from: 1, special: 'late' },
    // 付いたり消えたりするきっかけ
    { f: 300, from: 0, special: 'guts', quiet: true },
    { f: 320, from: 0, spEnd: 'guts' },
  ];

  it('効き始めのフレームから、効き終わりの前のフレームまでが効果中', () => {
    expect(specialsAt(E, 0, 9)).toEqual({ main: undefined, sub: undefined });
    expect(specialsAt(E, 0, 10)).toEqual({ main: 'guts', sub: 'brace' });
    expect(specialsAt(E, 0, 59)).toEqual({ main: 'guts', sub: 'brace' });
    expect(specialsAt(E, 0, 60)).toEqual({ main: 'guts', sub: undefined });
    expect(specialsAt(E, 0, 159).main).toBe('guts');
    expect(specialsAt(E, 0, 160).main).toBeUndefined();
  });

  it('陣営ごとに見る。効き終わりがなければ最後まで。付き直しは別の区間になる', () => {
    expect(specialsAt(E, 1, 199).main).toBeUndefined();
    expect(specialsAt(E, 1, 5000).main).toBe('late');
    expect(specialsAt(E, 0, 250).main).toBeUndefined();
    expect(specialsAt(E, 0, 310).main).toBe('guts');
    expect(specialsAt(E, 0, 320).main).toBeUndefined();
  });

  it('巻き戻しても同じ答え（状態を持たない）', () => {
    expect(specialsAt(E, 0, 310).main).toBe('guts');
    expect(specialsAt(E, 0, 20)).toEqual({ main: 'guts', sub: 'brace' });
  });

  it('チーム戦は相棒の主・副も別々に追う。相棒だけが終わっても味方の分は残る', () => {
    const rows = [
      [
        { f: 0, from: 0, special: 'guts' },
        { f: 0, from: 1, special: 'brace' },
        { f: 0, from: 2, special: 'drift' },
        { f: 0, from: 2, special: 'keen', sub: true },
        { f: 0, from: 3, special: 'opening' },
      ],
      [
        { f: 1, from: 2, spEnd: 'drift' },
        { f: 1, from: 3, spEnd: 'opening' },
      ],
    ];
    expect(specialsAtFrames(rows, 2, 1)).toEqual({ main: undefined, sub: 'keen' });
    expect(specialsAtFrames(rows, 3, 1).main).toBeUndefined();
    expect(specialsAtFrames(rows, 0, 1).main).toBe('guts');
    expect(specialsAtFrames(rows, 1, 1).main).toBe('brace');
    expect(specialsAtFrames(rows, 2, 0)).toEqual({ main: 'drift', sub: 'keen' });
    expect(specialsAtFrames(rows, 3, 0).main).toBe('opening');
  });

  it('手で動かして記録が伸びても、追記した開始・終了を読めて巻き戻せる', () => {
    const events: typeof E = [],
      rows: (typeof E)[] = [[]];
    expect(specialsAt(events, 0, 0).main).toBeUndefined();
    expect(specialsAtFrames(rows, 0, 0).main).toBeUndefined();
    const start = { f: 0, from: 0, special: 'guts' };
    events.push(start);
    rows[0].push(start);
    expect(specialsAt(events, 0, 0).main).toBe('guts');
    expect(specialsAtFrames(rows, 0, 0).main).toBe('guts');
    const end = { f: 2, from: 0, spEnd: 'guts' };
    events.push(end);
    rows.push([], [end]);
    for (const i of [2, 0, 1]) {
      expect(specialsAt(events, 0, i).main).toBe(i === 2 ? undefined : 'guts');
      expect(specialsAtFrames(rows, 0, i)).toEqual(specialsAt(events, 0, i));
    }
  });
});
