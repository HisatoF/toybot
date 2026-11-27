import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, SHOP } from '@toybot/data';
import { missingItem } from './solo';
import { rollSpecialSub, specialRollCost, specialSubOf } from './special';
import { sanitizeWallet, startWallet, type Wallet } from './wallet';

/** 特殊チップの副の抽選（主ごとに、別の効き目が 1 つ弱く付く） */
describe('特殊チップの副', () => {
  const start = (): Wallet => ({ ...startWallet(SHOP, []), money: 500 });
  // 決まった乱数の列
  const seq = (xs: number[]) => {
    let i = 0;
    return () => xs[i++ % xs.length]!;
  };

  it('最初の 1 回は無料、引き直しはコイン。主と同じ物・今付いている物は出ない', () => {
    let w = start();
    expect(w.owned).toContain('special.guts');
    expect(specialSubOf(w, 'guts')).toBeUndefined();
    expect(specialRollCost(w, SHOP, 'guts')).toBe(0);
    const first = rollSpecialSub(w, SHOP, GAME_DATA, 'guts', seq([0]))!;
    expect(first.wallet.money).toBe(500);
    expect(first.sub).not.toBe('guts');
    w = first.wallet;
    expect(specialRollCost(w, SHOP, 'guts')).toBe(SHOP.specialRoll);
    // 同じ乱数でも、今付いている物は候補から外れるので別の物になる
    for (const r of [0, 0.5, 0.999]) {
      const again = rollSpecialSub(w, SHOP, GAME_DATA, 'guts', seq([r]))!;
      expect(again.wallet.money).toBe(500 - SHOP.specialRoll!);
      expect([again.sub === 'guts', again.sub === first.sub]).toEqual([false, false]);
      expect(GAME_DATA.specials![again.sub]).toBeDefined();
    }
  });

  it('持っていない特殊チップ・コインが足りないときは引けない', () => {
    const w = start();
    expect(rollSpecialSub(w, SHOP, GAME_DATA, 'keen', seq([0]))).toBeNull();
    expect(rollSpecialSub(w, SHOP, GAME_DATA, 'nope', seq([0]))).toBeNull();
    const poor = { ...rollSpecialSub(w, SHOP, GAME_DATA, 'guts', seq([0]))!.wallet, money: 0 };
    expect(rollSpecialSub(poor, SHOP, GAME_DATA, 'guts', seq([0]))).toBeNull();
  });

  it('構成の副は、その主に抽選で付いた物だけ使える。保存から読むときは、持っている主の分だけ残す', () => {
    const w = rollSpecialSub(start(), SHOP, GAME_DATA, 'guts', seq([0]))!.wallet;
    const sub = specialSubOf(w, 'guts')!;
    const other = Object.keys(GAME_DATA.specials!).find((k) => k !== 'guts' && k !== sub)!;
    expect(missingItem(w, SHOP, GAME_DATA, { ...DEFAULT_BUILD, special: 'guts', specialSub: sub })).toBeNull();
    expect(missingItem(w, SHOP, GAME_DATA, { ...DEFAULT_BUILD, special: 'guts', specialSub: other })).not.toBeNull();
    expect(
      missingItem(start(), SHOP, GAME_DATA, { ...DEFAULT_BUILD, special: 'guts', specialSub: sub }),
    ).not.toBeNull();
    const dirty = { ...w, spSubs: { ...w.spSubs, keen: 'guts', guts: sub, bogus: 'guts' } };
    expect(sanitizeWallet(dirty, SHOP, []).spSubs).toEqual({ guts: sub });
  });
});
