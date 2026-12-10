import { describe, expect, it } from 'vitest';
import { GAME_DATA, PRESETS, presetChips } from '@toybot/data';
import { cleanChips, clearSpot, spotChip, spotNow, takeSpotTab } from './tactics-memo';
import { splitName } from './chip-cards';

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
    expect(spotNow(0)).toBeNull();
    spotChip('at', 1);
    expect(takeSpotTab()).toBe(true);
    expect(takeSpotTab()).toBe(false);
    expect(spotNow(1000)).toMatchObject({ role: 'at', n: 1 });
    expect(spotNow(3000)).toMatchObject({ role: 'at', n: 1 });
    expect(spotNow(1000 + 4001)).toBeNull();
    spotChip('df', 0);
    clearSpot();
    expect(spotNow(0)).toBeNull();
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
