// 一覧の行に出す挙動のタグ（ADR-206）: 行を 1 段に保つための、幅の見積もりと出す数
import { describe, expect, it } from 'vitest';
import { TRAITS } from '@toybot/data';
import { TRAITS_EN } from './i18n-traits';
import { tagWidth, traitFit, traitRoom } from './trait-ui';

describe('札の幅の見積もり', () => {
  it('全角 12・半角 7.6・「+」「%」10・数字 8・絵文字 16 に、余白 12 と札の間 3 を足す', () => {
    expect(tagWidth('溜め')).toBe(39);
    expect(tagWidth('押し出し')).toBe(63);
    expect(tagWidth('+9')).toBe(33);
    expect(tagWidth('💥+10%')).toBe(67);
    expect(tagWidth('Melee')).toBeCloseTo(53, 5);
  });

  it('行の幅: 武装の行 223（「S 向き」の札で −49）、車体の行 195、警告の札で −30', () => {
    expect(traitRoom(true, true, false)).toBe(174);
    expect(traitRoom(true, false, false)).toBe(223);
    expect(traitRoom(false, false, false)).toBe(195);
    expect(traitRoom(true, true, true)).toBe(144);
  });
});

describe('1 段に収まる分だけ出す', () => {
  const pile = ['溜め', '近接', '貫通', '押し出し'];

  it('収まるなら全部、収まらないなら「+数」にまとめる', () => {
    expect(traitFit(pile, 223)).toEqual({ n: 4, more: false });
    // 「S 向き」の札が付く行: 3 つ＋「+1」
    expect(traitFit(pile, 174)).toEqual({ n: 3, more: true });
    expect(traitFit(['溜め'], 174)).toEqual({ n: 1, more: false });
  });

  it('先に並ぶ札がない行では、狭くても 1 つめは出す', () => {
    expect(traitFit(pile, 20)).toEqual({ n: 1, more: true });
  });

  it('癖の札が先に並ぶ行では、残りの幅にだけ出す。癖の札だけで 1 段を越えるなら出さない', () => {
    expect(traitFit(pile, 223, ['受け返し'])).toEqual({ n: 3, more: true });
    // 残りが「+数」の分だけ
    expect(traitFit(pile, 223, ['受け返し', '連打', '✦返し打ち'])).toEqual({ n: 0, more: true });
    // 残りなし
    expect(traitFit(pile, 223, ['受け返し▲', '連打', '+空中狙い', '✦返し打ち', '💥+10%'])).toEqual({
      n: 0,
      more: false,
    });
  });

  it('どのタグも（日本語・英語とも）、いちばん狭い行に「+数」の札と並べて収まる', () => {
    const narrow = traitRoom(true, true, true);
    for (const t of TRAITS)
      for (const name of [t.name, TRAITS_EN[t.key][0]])
        expect(tagWidth(name) + tagWidth('+9'), name).toBeLessThanOrEqual(narrow);
  });
});
