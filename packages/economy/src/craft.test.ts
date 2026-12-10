import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, SHOP } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Ench } from '@toybot/types';
import { enchant, lockCost, locksOf, rollAll, rollEnch, scrap, scrapGain, shardsOf, tradeLock } from './craft';
import { maxSlots, nextSlotLeague, sanitizeEnch, slotsAt } from './ench';
import { equipLoot, keepOwnedOpts, sanitizeLoot, wearing, type Loot } from './loot';
import { chassisOf, missingItem } from './solo';
import { itemsOf, sanitizeWallet, type Wallet } from './wallet';

/** 決まった列を順に返す乱数 */
const seq = (xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length];
};
const one: Loot = { id: 1, slot: 'main', part: 'blaster', opts: ['kaeshi'] };
const two: Loot = { id: 2, slot: 'main', part: 'scatter', opts: ['mikiri', 'nebari'] };
const rule = SHOP.craft!;
const w0: Wallet = { money: 1000, owned: [], loot: [one, two], shards: 10 };
const total = rule.weights.stat + rule.weights.quirk + rule.weights.plus;
const keys = (xs: Ench[]) => xs.map((e) => (e.k === 'stat' ? `stat.${e.stat}` : `${e.k}.${e.q}`));

describe('エンチャント（ADR-131）', () => {
  it('枠は進みで開く（最初は0、リーグを進むと1つずつ、最大3つ）', () => {
    const [a, b, c] = rule.slotLeagues;
    expect(slotsAt(SHOP, 0)).toBe(0);
    expect(slotsAt(SHOP, a!)).toBe(1);
    expect(slotsAt(SHOP, b!)).toBe(2);
    expect(slotsAt(SHOP, c!)).toBe(3);
    expect(maxSlots(SHOP)).toBe(3);
    expect(nextSlotLeague(SHOP, 0)).toBe(a);
    expect(nextSlotLeague(SHOP, c!)).toBeNull();
    expect(enchant(w0, SHOP, GAME_DATA, 2, [], 0, Math.random)).toBeNull();
    expect(enchant(w0, SHOP, GAME_DATA, 2, [], a!, Math.random)!.ench.length).toBe(1);
    expect(enchant(w0, SHOP, GAME_DATA, 2, [], c!, Math.random)!.ench.length).toBe(3);
  });

  it('分解すると拾い物が消え、癖の数だけかけらが増える', () => {
    const w = scrap(w0, SHOP, 2)!;
    expect(w.loot!.map((l) => l.id)).toEqual([1]);
    expect(shardsOf(w)).toBe(10 + rule.scrapPerQuirk * 2);
    expect(scrapGain(SHOP, one)).toBe(rule.scrapPerQuirk);
    expect(scrap(w0, SHOP, 99)).toBeNull();
  });

  it('1枠は能力の強化・癖の追加・癖の強化のどれか（重みどおり、強化は5〜15%）', () => {
    expect(rollEnch(GAME_DATA, SHOP, one, [], seq([0, 0.99, 0]))).toEqual({ k: 'stat', stat: 'cd', v: rule.statMin });
    expect(rollEnch(GAME_DATA, SHOP, one, [], seq([0, 0, 0.9999]))).toEqual({
      k: 'stat',
      stat: 'dmg',
      v: rule.statMax,
    });
    const q = rollEnch(GAME_DATA, SHOP, one, [], seq([(rule.weights.stat + 0.5) / total, 0]))!;
    expect(q.k === 'quirk' && q.q !== 'kaeshi').toBe(true);
    expect(rollEnch(GAME_DATA, SHOP, one, [], seq([0.999, 0]))).toEqual({ k: 'plus', q: 'kaeshi' });
  });

  it('同じパーツの枠の中身は重ならず、癖はエンチャント込みで上限まで', () => {
    for (let i = 0; i < 200; i++) {
      const r = seq([((i * 37) % 100) / 100, ((i * 53) % 100) / 100, ((i * 71) % 100) / 100]);
      const xs = rollAll(GAME_DATA, SHOP, two, 3, [], r);
      expect(xs.length).toBe(3);
      expect(new Set(keys(xs)).size).toBe(3);
      expect(two.opts.length + xs.filter((e) => e.k === 'quirk').length).toBeLessThanOrEqual(rule.maxQuirks);
    }
  });

  it('かけるたびに固定していない枠を全部引き直す。固定には印を1枠1つ使う', () => {
    const a = enchant(w0, SHOP, GAME_DATA, 2, [], 7, seq([0.1, 0.2, 0.3, 0.4]))!;
    expect(a.ench.length).toBe(3);
    expect(a.wallet.money).toBe(1000 - rule.cost.coins);
    expect(shardsOf(a.wallet)).toBe(10 - rule.cost.shards);
    // 印がなければ固定できない
    expect(enchant(a.wallet, SHOP, GAME_DATA, 2, [0], 7, Math.random)).toBeNull();
    const b = enchant({ ...a.wallet, locks: 2 }, SHOP, GAME_DATA, 2, [0, 2], 7, seq([0.7, 0.6, 0.5]))!;
    expect(b.ench[0]).toEqual(a.ench[0]);
    expect(b.ench[2]).toEqual(a.ench[2]);
    expect(locksOf(b.wallet)).toBe(0);
    // 全部は固定できない・同じ枠を2回は数えない
    expect(enchant({ ...a.wallet, locks: 3 }, SHOP, GAME_DATA, 2, [0, 1, 2], 7, Math.random)).toBeNull();
    expect(enchant({ ...a.wallet, locks: 3 }, SHOP, GAME_DATA, 2, [0, 0], 7, Math.random)).toBeNull();
    expect(enchant({ ...w0, shards: 0 }, SHOP, GAME_DATA, 1, [], 7, Math.random)).toBeNull();
    expect(enchant({ ...w0, money: 0 }, SHOP, GAME_DATA, 1, [], 7, Math.random)).toBeNull();
  });

  it('付けると構成にも載り、能力が伸びる。合わないエンチャントは試合で断られる', () => {
    const l: Loot = { ...one, ench: [{ k: 'stat', stat: 'dmg', v: 0.1 }] };
    const b0 = { ...DEFAULT_BUILD, ...equipLoot(DEFAULT_BUILD, one) };
    const b1 = { ...DEFAULT_BUILD, ...equipLoot(DEFAULT_BUILD, l) };
    expect(wearing(b1, l)).toBe(true);
    expect(wearing(b1, one)).toBe(false);
    const s0 = stats(GAME_DATA, b0),
      s1 = stats(GAME_DATA, b1);
    expect(s1.p.main.dmg).toBeCloseTo(s0.p.main.dmg * 1.1);
    expect(s1.weight).toBe(s0.weight);
    const ro = GAME_DATA.rules.ench!;
    expect(s1.output).toBe(s0.output + (ro.useOutput ? ro.o : 0));
    const w: Wallet = { money: 0, owned: itemsOf(b1, chassisOf(GAME_DATA, b1)), loot: [one] };
    expect(missingItem(w, SHOP, GAME_DATA, b1)).toBe('opts.main');
    expect(missingItem({ ...w, loot: [l] }, SHOP, GAME_DATA, b1)).toBeNull();
    expect(keepOwnedOpts(b1, [one]).ench).toEqual({});
    expect(keepOwnedOpts(b1, [l]).ench).toEqual({ main: l.ench });
  });

  it('出力を食うかはデータで切り替えられる', () => {
    const l: Loot = { ...one, ench: [{ k: 'plus', q: 'kaeshi' }] };
    const b = { ...DEFAULT_BUILD, ...equipLoot(DEFAULT_BUILD, l) };
    const off = { ...GAME_DATA, rules: { ...GAME_DATA.rules, ench: { plus: 1.5, o: 1, useOutput: false } } };
    const on = { ...GAME_DATA, rules: { ...GAME_DATA.rules, ench: { plus: 1.5, o: 1, useOutput: true } } };
    expect(stats(on, b).output).toBe(stats(off, b).output + 1);
  });

  it('保存から読んだエンチャントを確かめる', () => {
    expect(sanitizeEnch([{ k: 'stat', stat: 'dmg', v: 0.5 }], GAME_DATA, SHOP, one)).toEqual([]);
    expect(sanitizeEnch([{ k: 'plus', q: 'renda' }], GAME_DATA, SHOP, one)).toEqual([]);
    const dup = [
      { k: 'stat', stat: 'dmg', v: 0.1 },
      { k: 'stat', stat: 'dmg', v: 0.12 },
    ];
    expect(sanitizeEnch(dup, GAME_DATA, SHOP, one).length).toBe(1);
    const raw = [
      { ...one, ench: [{ k: 'plus', q: 'kaeshi' }] },
      { ...two, slots: 9, ench: 'x' },
    ];
    const got = sanitizeLoot(raw, GAME_DATA, SHOP);
    expect(got[0]!.ench).toEqual([{ k: 'plus', q: 'kaeshi' }]);
    expect(got[1]!.ench).toBeUndefined();
    expect(sanitizeWallet({ money: 5, owned: [], shards: 3.7, locks: 2 }, SHOP, []).locks).toBe(2);
  });
});

describe('かけらと固定シールの交換（ADR-219）', () => {
  it('決まった数のかけらで 1 枚。足りなければ交換できない', () => {
    const c = lockCost(SHOP)!;
    expect(c).toBeGreaterThanOrEqual(20);
    const w = { money: 0, owned: [], shards: c + 1 };
    expect(tradeLock(w, SHOP)).toEqual({ money: 0, owned: [], shards: 1, locks: 1 });
    expect(tradeLock({ ...w, shards: c - 1 }, SHOP)).toBeNull();
  });
});
