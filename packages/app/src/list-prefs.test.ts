import { beforeEach, describe, expect, it } from 'vitest';
import { arrange, flipSort, nextSort, prefs, sortOf } from './list-prefs';
import type { Entry } from './part-detail';

describe('一覧の並べ替え（項目の札と向きの札）', () => {
  const cols = ['dmgK', 'rangeK', 'cdK'];
  beforeEach(() => {
    prefs.sort = null;
    prefs.favs = [];
  });

  it('「元の順」は無い: まだ選んでいないときは、最初の項目の良い順', () => {
    expect(sortOf(cols)).toEqual({ k: 'dmgK', rev: false });
  });

  it('項目の札: 項目だけを順に巡り、最後の次は最初へ戻る', () => {
    const seen: (string | undefined)[] = [];
    for (let i = 0; i < 4; i++) {
      nextSort(cols);
      seen.push(sortOf(cols)?.k);
    }
    expect(seen).toEqual(['rangeK', 'cdK', 'dmgK', 'rangeK']);
  });

  it('向きの札: いつも押せて、良い順 ⇄ 逆順。項目を替えても向きは残る', () => {
    flipSort(cols);
    expect(prefs.sort).toEqual({ k: 'dmgK', rev: true });
    nextSort(cols);
    expect(prefs.sort).toEqual({ k: 'rangeK', rev: true });
    flipSort(cols);
    expect(prefs.sort).toEqual({ k: 'rangeK', rev: false });
  });

  it('この一覧に無い項目（別のタブで選んだ物）のときは、最初の項目の良い順として扱う', () => {
    prefs.sort = { k: 'hp', rev: true };
    expect(sortOf(cols)).toEqual({ k: 'dmgK', rev: false });
    nextSort(cols);
    expect(prefs.sort).toEqual({ k: 'rangeK', rev: false });
  });

  it('並べる: 札のある一覧は項目の順、札の無い一覧（店）は元の順のまま', () => {
    const e = (id: string, dmg: number) => ({ id, nums: [{ k: 'dmgK', v: dmg, dir: 1 }] }) as unknown as Entry;
    const es = [e('a', 10), e('b', 30), e('c', 20)];
    expect(arrange(es, cols).map((x) => x.id)).toEqual(['b', 'c', 'a']);
    flipSort(cols);
    expect(arrange(es, cols).map((x) => x.id)).toEqual(['a', 'c', 'b']);
    expect(arrange(es).map((x) => x.id)).toEqual(['a', 'b', 'c']);
  });
});
