import { beforeEach, describe, expect, it } from 'vitest';
import { flipSort, nextSort, prefs } from './list-prefs';

describe('一覧の並べ替え（項目の札と向きの札）', () => {
  const cols = ['dmgK', 'rangeK', 'cdK'];
  beforeEach(() => {
    prefs.sort = null;
  });

  it('項目の札: 元の順 → 項目を順に → 元の順', () => {
    const seen: (string | null)[] = [];
    for (let i = 0; i < 5; i++) {
      nextSort(cols);
      seen.push(prefs.sort?.k ?? null);
    }
    expect(seen).toEqual(['dmgK', 'rangeK', 'cdK', null, 'dmgK']);
  });

  it('向きの札: 良い順 ⇄ 逆順。項目を替えても向きは残る', () => {
    nextSort(cols);
    expect(prefs.sort).toEqual({ k: 'dmgK', rev: false });
    flipSort();
    expect(prefs.sort).toEqual({ k: 'dmgK', rev: true });
    nextSort(cols);
    expect(prefs.sort).toEqual({ k: 'rangeK', rev: true });
    flipSort();
    expect(prefs.sort).toEqual({ k: 'rangeK', rev: false });
  });

  it('元の順のときは、向きの札は何もしない', () => {
    flipSort();
    expect(prefs.sort).toBeNull();
  });

  it('この一覧に無い項目（別のタブで選んだ物）からは、最初の項目の良い順で始める', () => {
    prefs.sort = { k: 'hp', rev: true };
    nextSort(cols);
    expect(prefs.sort).toEqual({ k: 'dmgK', rev: false });
  });
});
