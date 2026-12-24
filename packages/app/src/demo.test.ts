import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEAGUES, NPCS, SHOP } from '@toybot/data';
import { itemState, startWallet } from '@toybot/economy';

/** 体験版として読み直す（組み立てるときの値なので、読む前に差し替える） */
async function asDemo() {
  vi.resetModules();
  vi.stubEnv('VITE_DEMO', '1');
  return {
    demo: await import('./demo'),
    pick: await import('./league-pick'),
    solo: await import('./solo-match'),
    result: await import('./solo-result'),
  };
}
afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

describe('体験版の範囲（ADR-307）', () => {
  it('製品版では何も絞らない', async () => {
    const d = await import('./demo');
    expect(d.DEMO).toBe(false);
    expect(d.PLAY_LEAGUES).toBe(LEAGUES);
    expect(d.PLAY_NPCS).toBe(NPCS);
    expect(d.reach(5)).toBe(5);
    expect(Object.keys(SHOP.items).some(d.fullOnly)).toBe(false);
  });

  it('最後のリーグに勝つと次の相手がなくなり、フリー対戦は体験版の相手だけ', async () => {
    const { demo, pick, solo } = await asDemo();
    const end = { league: demo.DEMO_LEAGUES, beaten: 0, lostTo: null };
    const next = pick.matchOf(end, () => NPCS[0]);
    expect(next.league).toBeNull();
    expect(next.stars).toBeUndefined();
    const last = LEAGUES[demo.DEMO_LEAGUES - 1].npcs;
    for (let i = 0; i < 30; i++) expect(last).toContain(solo.soloMatch('league', end.league, next).b.name);
  });

  it('制覇した後も、店に並ぶ品は「製品版」と出す品と重ならない', async () => {
    const { demo } = await asDemo();
    const w = startWallet(SHOP, []);
    for (const k of Object.keys(SHOP.items)) {
      const st = itemState(w, SHOP, k, demo.reach(demo.DEMO_LEAGUES));
      if (st === 'buy' || st === 'owned') expect(demo.fullOnly(k), k).toBe(false);
      if (st === 'locked') expect(demo.fullOnly(k), k).toBe(true);
    }
  });

  it('制覇した後のフリー対戦は、体験版の賞金で、進みを変えない', async () => {
    const { demo, result } = await asDemo();
    const progress = { league: demo.DEMO_LEAGUES, beaten: 0, lostTo: null };
    const state = { wallet: startWallet(SHOP, []), progress };
    const out = result.soloResult(state, 'free', null, null, {} as never, { win: 0 } as never);
    if (typeof out === 'string') throw new Error(out);
    expect(out.state.progress).toEqual(progress);
    expect(out.state.wallet.money - state.wallet.money).toBe(SHOP.prize.free[demo.DEMO_LEAGUES - 1]);
  });
});
