import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, SHOP, validateBuild } from '@toybot/data';
import { equipLoot, equipPlain, keepOwnedOpts, rollDrop, rollLoot, sanitizeLoot, wearing, type Loot } from './loot';

/** 決まった列を順に返す乱数 */
const seq = (xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};

describe('拾うパーツ（ADR-119・120）', () => {
  it('落ちる確率を下回ったときだけ落ち、今のリーグまでの店の品に癖が1〜2つ付く', () => {
    expect(rollDrop(GAME_DATA, SHOP, 0, 'league', seq([0.99]), 1)).toBeNull();
    const one = rollDrop(GAME_DATA, SHOP, 0, 'league', seq([0, 0.5, 0.5, 0.9]), 1)!;
    expect(one.opts.length).toBe(1);
    expect(SHOP.items[`${one.slot}.${one.part}`].league).toBe(0);
    const two = rollDrop(GAME_DATA, SHOP, 3, 'free', seq([0, 0.3, 0.1, 0.1, 0.6]), 2)!;
    expect(two.opts.length).toBe(2);
    expect(two.opts[0]).not.toBe(two.opts[1]);
  });
  it('交換だけで届く品と勝ち抜きの品は落ちない', () => {
    let seed = 0;
    const r = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;
    for (let i = 0; i < 3000; i++) {
      const l = rollLoot(GAME_DATA, SHOP, 99, r, i)!;
      const it = SHOP.items[`${l.slot}.${l.part}`]!;
      expect([it.points, it.reward ?? undefined]).toEqual([undefined, undefined]);
    }
  });

  it('はじめての拾い物には、装置・足止め・ジャンプ・盾がなくても働くオプションだけが付く', () => {
    let seed = 0;
    const r = () => (seed = (seed * 16807 + 11) % 2147483647) / 2147483647;
    const got = (first: boolean) =>
      new Set(Array.from({ length: 600 }, (_, i) => rollLoot(GAME_DATA, SHOP, 0, r, i, first)!.opts).flat());
    expect([...got(true)].sort()).toEqual(['kiai', 'kokoroe', 'nebari', 'renda']);
    expect(got(false).size).toBe(Object.keys(GAME_DATA.quirks!).length);
  });
  it('付けると構成に癖が入り、普通のパーツに替えると外れる', () => {
    const l: Loot = { id: 1, slot: 'main', part: 'rifle', opts: ['nebari', 'kiai'] };
    const b = { ...DEFAULT_BUILD, ...equipLoot(DEFAULT_BUILD, l) };
    expect(wearing(b, l)).toBe(true);
    expect(validateBuild(b)).toEqual([]);
    const c = { ...b, ...equipPlain(b, 'main', 'rifle') };
    expect(c.opts?.main).toBeUndefined();
    expect(wearing(c, l)).toBe(false);
  });
  it('持っていない癖は読み込みのときに外す', () => {
    const l: Loot = { id: 1, slot: 'sub', part: 'net', opts: ['nagamochi'] };
    const b = { ...DEFAULT_BUILD, sub: 'net', opts: { sub: ['nagamochi'], main: ['mikiri'] } };
    expect(keepOwnedOpts(b, [l]).opts).toEqual({ sub: ['nagamochi'] });
  });
  it('保存の拾い物から知らないパーツや癖を捨てる', () => {
    const raw = [
      { id: 1, slot: 'main', part: 'rifle', opts: ['renda'] },
      { id: 2, slot: 'main', part: 'nope', opts: ['renda'] },
      { id: 3, slot: 'sub', part: 'net', opts: ['nope'] },
      { id: 4, slot: 'sub', part: 'net', opts: ['renda', 'kiai', 'nebari'] },
    ];
    expect(sanitizeLoot(raw, GAME_DATA, SHOP).map((l) => l.id)).toEqual([1]);
  });
});
