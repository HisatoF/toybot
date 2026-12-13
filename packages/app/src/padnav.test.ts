import { expect, it } from 'vitest';
import { battlePadHints } from './padnav';

it.each([true, false])('試合中も結果表示中も B で戻る。直接観戦だけ次の試合へ進む（結果表示=%s）', (result) => {
  expect(battlePadHints(result, false)).toContainEqual(['b', 'padBack']);
  expect(battlePadHints(result, true)).toContainEqual(['b', 'padNext']);
});

it('結果表示時は A で選択したボタンを押せる。試合中の再生操作は出さない', () => {
  expect(battlePadHints(true)).toEqual([
    ['a', 'padOk'],
    ['b', 'padBack'],
  ]);
  expect(battlePadHints(false)).toContainEqual(['a', 'padPlay']);
});
