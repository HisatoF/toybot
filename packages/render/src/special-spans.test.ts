import { describe, expect, it } from 'vitest';
import { specialsAt } from './special-spans';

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
});
