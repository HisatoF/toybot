import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, PRESETS, presetChips } from '@toybot/data';
import { cleanChips, clearSpot, spotChip, spotNow, takeSpotFocus, takeSpotTab } from './tactics-memo';
import { closeChipPicker, splitName } from './chip-cards';

const build = {
  ...DEFAULT_BUILD,
  chips: {
    mv: [],
    at: [
      { if: 'always', do: 'main' },
      { if: 'always', do: 'main' },
    ],
    df: [],
  },
};

describe('作戦タブが覚えておく物', () => {
  it('取っておいた作戦は、今のデータにある条件・行動だけなら読める', () => {
    for (const p of PRESETS) {
      const c = presetChips(p)!;
      expect(cleanChips(GAME_DATA, JSON.parse(JSON.stringify(c)))).toEqual(c);
    }
  });
  it('形が違う・知らない条件や行動・役割の違う行動・多すぎる枚数は捨てる', () => {
    const ok = { mv: [{ if: 'always', do: 'keep' }], at: [], df: [] };
    expect(cleanChips(GAME_DATA, ok)).toEqual(ok);
    expect(cleanChips(GAME_DATA, null)).toBeNull();
    expect(cleanChips(GAME_DATA, { mv: [], at: [] })).toBeNull();
    expect(cleanChips(GAME_DATA, { ...ok, mv: [{ if: 'nope', do: 'keep' }] })).toBeNull();
    expect(cleanChips(GAME_DATA, { ...ok, mv: [{ if: 'always', do: 'guard' }] })).toBeNull();
    const many = Array.from({ length: GAME_DATA.rules.maxChips + 1 }, () => ({ if: 'always', do: 'keep' }));
    expect(cleanChips(GAME_DATA, { ...ok, mv: many })).toBeNull();
  });
  it('札への案内: 作戦タブへの切り替えは 1 回だけ、光らせるのは少しの間だけ', () => {
    clearSpot();
    expect(takeSpotTab()).toBe(false);
    expect(spotNow(0, build)).toBeNull();
    spotChip('at', 1);
    expect(spotNow(0, build)).toBeNull();
    expect(takeSpotTab()).toBe(true);
    expect(takeSpotTab()).toBe(false);
    expect(spotNow(1000, build)).toMatchObject({ role: 'at', n: 1 });
    expect(spotNow(3000, build)).toMatchObject({ role: 'at', n: 1 });
    expect(spotNow(1000 + 4000, build)).toBeNull();
    spotChip('df', 0);
    clearSpot();
    expect(spotNow(0, build)).toBeNull();
  });
  it('続けて描き直しても最初の1回だけ焦点を移し、開いた選び窓から奪わない', () => {
    spotChip('at', 1);
    takeSpotTab();
    const target = spotNow(0, build)!;
    expect(takeSpotFocus(target)).toBe(true);
    expect(takeSpotFocus(spotNow(100, build)!)).toBe(false);
    expect(spotNow(200, build)).toMatchObject({ role: 'at', n: 1 });
    clearSpot();
  });
  it('機体・試合が替わると、同じ段と番号でも前の案内を持ち越さない', () => {
    spotChip('at', 1);
    takeSpotTab();
    const first = spotNow(0, build)!;
    expect(spotNow(10, { ...build })).toBeNull();
    expect(spotNow(15, build)).toBeNull();
    spotChip('at', 1);
    takeSpotTab();
    const second = spotNow(20, build)!;
    expect(takeSpotFocus(first)).toBe(false);
    closeChipPicker();
    expect(takeSpotFocus(second)).toBe(false);
    expect(spotNow(30, build)).toBeNull();
  });
  it('すでにない札に案内せず、後で足してもその札に飛ばない', () => {
    spotChip('at', 1);
    takeSpotTab();
    expect(spotNow(0, { ...build, chips: { ...build.chips, at: [] } })).toBeNull();
    expect(spotNow(1, build)).toBeNull();
  });
});

describe('札の名前の分け方', () => {
  it('かっこの中は補足として分ける（札では小さく下に出す）', () => {
    expect(splitName('敵が近い（120以内）')).toEqual(['敵が近い', '120以内']);
    expect(splitName('ジャンプ（着地で押しのける）')).toEqual(['ジャンプ', '着地で押しのける']);
    expect(splitName('Enemy near (120)')).toEqual(['Enemy near', '120']);
    expect(splitName('常に')).toEqual(['常に', '']);
  });
  it('どの条件・行動の名前も、主の言葉が空にならない', () => {
    for (const x of [...Object.values(GAME_DATA.conditions), ...Object.values(GAME_DATA.actions)])
      expect(splitName(x.name)[0].length).toBeGreaterThan(0);
  });
});
