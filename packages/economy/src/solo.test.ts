import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, SHOP } from '@toybot/data';
import { START } from './league';
import { missingItem, settleSolo, type SoloState } from './solo';
import { startWallet } from './wallet';

const fresh = (): SoloState => ({ wallet: startWallet(SHOP, []), progress: START });
const seq = (xs: number[]) => {
  let i = 0;
  return () => xs[i++ % xs.length]!;
};

describe('settleSolo', () => {
  it('リーグ戦に勝つと賞金が入り、次の相手へ進む', () => {
    const s = fresh();
    const x = settleSolo(s, GAME_DATA, SHOP, LEAGUES, 0, 'league', seq([0.99]));
    expect(x.coins).toBe(SHOP.prize.league[0]);
    expect(x.state.wallet.money).toBe(s.wallet.money + x.coins);
    expect(x.state.progress.beaten).toBe(1);
    expect(x.drop).toBeNull();
  });
  it('負けは賞金なし・進まない・落ちない', () => {
    const x = settleSolo(fresh(), GAME_DATA, SHOP, LEAGUES, 1, 'league', seq([0]));
    expect(x.coins).toBe(0);
    expect(x.state.progress.beaten).toBe(0);
    expect(x.drop).toBeNull();
  });
  it('同じ乱数なら同じものが落ちる（サーバーと本体で一致）', () => {
    const a = settleSolo(fresh(), GAME_DATA, SHOP, LEAGUES, 0, 'free', seq([0.1, 0.3, 0.5, 0.2]));
    const b = settleSolo(fresh(), GAME_DATA, SHOP, LEAGUES, 0, 'free', seq([0.1, 0.3, 0.5, 0.2]));
    expect(a.drop).not.toBeNull();
    expect(a).toEqual(b);
    expect(a.state.progress).toEqual(START);
  });
  it('リーグを勝ち抜くと次のリーグへ上がり、報酬をもらう', () => {
    let s = fresh();
    let last;
    for (let i = 0; i < LEAGUES[0]!.npcs.length; i++) {
      last = settleSolo(s, GAME_DATA, SHOP, LEAGUES, 0, 'league', seq([0.99]));
      s = last.state;
    }
    expect(s.progress.league).toBe(1);
    expect(last!.outcome!.promotedTo).toBe(LEAGUES[1]);
    for (const k of last!.rewards) expect(s.wallet.owned).toContain(k);
  });
});

describe('missingItem', () => {
  it('最初の構成は全部持っている。店の品を使えば足りないと言う', () => {
    const w = startWallet(SHOP, []);
    expect(missingItem(w, SHOP, GAME_DATA, DEFAULT_BUILD)).toBeNull();
    const pricey = Object.entries(SHOP.items).find(([k, it]) => it.price > 0 && k.startsWith('main.'))![0];
    const b = { ...DEFAULT_BUILD, main: pricey.split('.')[1]! };
    expect(missingItem(w, SHOP, GAME_DATA, b)).toBe(pricey);
  });
  it('拾っていない癖は使えない', () => {
    const w = startWallet(SHOP, []);
    const q = Object.keys(GAME_DATA.quirks!)[0]!;
    expect(missingItem(w, SHOP, GAME_DATA, { ...DEFAULT_BUILD, opts: { main: [q] } })).toBe('opts.main');
    const loot = [{ id: 1, slot: 'main' as const, part: DEFAULT_BUILD.main, opts: [q] }];
    expect(missingItem({ ...w, loot }, SHOP, GAME_DATA, { ...DEFAULT_BUILD, opts: { main: [q] } })).toBeNull();
  });
});
