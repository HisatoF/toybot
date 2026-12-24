// 手元の送り待ちと、本物のサーバーの窓口（handle）をつないで確かめる
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { DEMO_CAP, DEMO_LEAGUES, inDemo, type SoloState } from '@toybot/economy';
import { createRecord } from '@toybot/record';
import { handle, MemoryStore, type ApiEnv } from '@toybot/server';
import { describe, expect, it } from 'vitest';
import { sync, type Api } from './client';
import {
  current,
  mergeTickets,
  pendingCoins,
  takeTicket,
  type OnlineState,
  type Queued,
  type TicketView,
} from './queue';

function server() {
  let n = 0;
  const env: ApiEnv = {
    store: new MemoryStore(),
    now: () => 0,
    makeToken: () => `k${++n}`,
    rand: () => (++n * 2654435761) >>> 0,
    dev: true,
  };
  const token = (handle(env, { method: 'POST', path: '/login', body: { name: 'p' } }).body as { token: string }).token;
  let up = true;
  const api: Api = {
    async call(method, path, body) {
      if (!up) throw new Error('offline');
      // 本物と同じく JSON を通す
      const r = handle(env, {
        method,
        path,
        token,
        body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)),
      });
      return { status: r.status, body: JSON.parse(JSON.stringify(r.body)) };
    },
  };
  return { api, env, setUp: (v: boolean) => (up = v) };
}

const opp = NPCS.find((x) => x.name === LEAGUES[0]!.npcs[0])!;
// 最初の相手（ハネカエシ）は弾をはね返すので、標準の構成のままではほぼ勝てない（ADR-175 で 7% → 0%）。
// 作戦チップを1枚（敵がシールド中→ジャンプ）足すと勝てる。送り待ちの確かめなので、その構成で遊ぶ
const MINE = { ...DEFAULT_BUILD, chips: { ...DEFAULT_BUILD.chips, at: [{ if: 'eguard', do: 'jump' }] } };
function play(t: TicketView): Queued {
  const input = { engineVersion: ENGINE_VERSION, a: MINE, b: opp, stage: 'open', seed: t.seed };
  const r = sim(GAME_DATA, MINE, opp, 'open', t.seed, false);
  return { type: 'match', ticket: t, kind: 'league', record: createRecord(input, r) };
}

describe('体験版のセーブの引き継ぎ（ADR-307）', () => {
  const none: OnlineState = { confirmed: null, queue: [], tickets: [] };
  const local = {
    wallet: {
      money: 500,
      owned: ['main.rifle', 'device.spring'],
      loot: [{ id: 1, slot: 'main', part: 'rifle', opts: ['renda'] }],
    },
    progress: { league: 2, beaten: 0, lostTo: null },
  } as SoloState;

  it('初めてつながったときに受け取り、2 台目の PC からの分では上書きしない', async () => {
    const { api } = server();
    const a = (await sync(api, none, local)).state.confirmed!;
    expect(a.progress.league).toBe(2);
    expect(a.wallet.money).toBe(500);
    expect(a.wallet.owned).toEqual(expect.arrayContaining(['main.rifle', 'device.spring']));
    expect(a.wallet.loot).toHaveLength(1);
    const b = (await sync(api, none, { ...local, wallet: { ...local.wallet, money: 900 } })).state.confirmed!;
    expect(b).toEqual(a);
  });

  it('体験版で手に入らない物と、上限を超えた分は受け取らない', async () => {
    const { api } = server();
    const all = [...Object.keys(SHOP.items), ...Object.keys(SHOP.looks ?? {})];
    const got = (
      await sync(api, none, {
        wallet: { money: 1e9, owned: all, shards: 999, locks: 99, points: 999 },
        progress: { league: 7, beaten: 0, lostTo: null, stars: { ヨミスケ: 7 } },
      })
    ).state.confirmed!;
    expect(got.progress).toEqual({ league: DEMO_LEAGUES, beaten: 0, lostTo: null });
    expect(got.wallet).toMatchObject(DEMO_CAP);
    expect(got.wallet.points).toBeUndefined();
    expect(got.wallet.owned.filter((k) => !inDemo(SHOP, k))).toEqual([]);
    expect(got.wallet.owned).not.toContain('main.laser');
    expect(got.wallet.owned).toContain('main.hammer');
  });

  it('まだ進んでいないリーグの品は受け取らず、試合を始めた人からは受け取らない', async () => {
    const { api, env } = server();
    const start = { league: 0, beaten: 1, lostTo: null };
    const got = (
      await sync(api, none, { wallet: { money: 1, owned: ['main.hammer', 'device.decoy'] }, progress: start })
    ).state.confirmed!;
    expect(got.wallet.owned).not.toContain('main.hammer');
    expect(got.wallet.owned).toContain('main.blaster');
    const again = handle(env, { method: 'POST', path: '/demo-save', token: 'k1', body: { save: local } });
    expect(again.status).toBe(409);
  });
});

describe('オンラインの送り待ち（ADR-126）', () => {
  it('オフラインで遊んだ分は確認待ちになり、つながると確定と一致する', async () => {
    const { api, setUp } = server();
    let o: OnlineState = { confirmed: null, queue: [], tickets: [] };
    o = (await sync(api, o)).state;
    expect(o.confirmed!.wallet.money).toBe(SHOP.startMoney);
    expect(o.tickets.length).toBeGreaterThan(0);

    setUp(false);
    // オフラインで勝つまで遊ぶ
    for (let i = 0; i < 30; i++) {
      const x = takeTicket(o);
      o = { ...x.state, queue: [...x.state.queue, play(x.ticket!)] };
      if (current(o)!.progress.beaten === 1) break;
    }
    expect(current(o)!.progress.beaten).toBe(1);
    expect(pendingCoins(o)).toBeGreaterThan(0);
    const expected = current(o)!;
    const r0 = await sync(api, o);
    expect(r0.online).toBe(false);
    expect(r0.state).toEqual(o);

    setUp(true);
    const r = await sync(api, o);
    expect(r.online).toBe(true);
    expect(r.rejected).toBe(0);
    expect(r.state.queue).toHaveLength(0);
    // 手元で見せていた見込みと、サーバーの確定が一致する（ドロップも同じ）
    expect(r.state.confirmed).toEqual(expected);
    expect(pendingCoins(r.state)).toBe(0);
  });

  it('書き換えた記録は断られ、確定は変わらない', async () => {
    const { api } = server();
    let o: OnlineState = (await sync(api, { confirmed: null, queue: [], tickets: [] })).state;
    const before = o.confirmed;
    const x = takeTicket(o);
    const q = play(x.ticket!) as Extract<Queued, { type: 'match' }>;
    const lie: Queued = {
      ...q,
      record: { ...q.record, result: { ...q.record.result, win: q.record.result.win === 0 ? 1 : 0 } },
    };
    o = { ...x.state, queue: [lie] };
    const r = await sync(api, o);
    expect(r.rejected).toBe(1);
    expect(r.state.queue).toHaveLength(0);
    expect(r.state.confirmed).toEqual(before);
  });

  it('買い物も順に送られる', async () => {
    const { api } = server();
    let o: OnlineState = (await sync(api, { confirmed: null, queue: [], tickets: [] })).state;
    const [key] = Object.entries(SHOP.items)
      .filter(([, it]) => it.price > 0 && it.price <= SHOP.startMoney && it.league === 0 && it.reward == null)
      .map(([k]) => k);
    o = { ...o, queue: [{ type: 'buy', key: key! }] };
    expect(pendingCoins(o)).toBeLessThan(0);
    const r = await sync(api, o);
    expect(r.state.confirmed!.wallet.owned).toContain(key);
  });
});

describe('試合券の並び', () => {
  const tk = (id: string): TicketView => ({ id, seed: 1 }) as TicketView;
  it('取り出したのに結果を送れなかった券（試合の途中で落ちた）は、渡した順の元の位置に戻る', () => {
    // t1 を取り出したまま落ちた: 手元には t2・t3 だけが残っている
    const local: OnlineState = { confirmed: null, queue: [], tickets: [tk('t2'), tk('t3')] };
    const merged = mergeTickets(local, [tk('t1'), tk('t2'), tk('t3')]);
    expect(merged.tickets.map((t) => t.id)).toEqual(['t1', 't2', 't3']);
  });
  it('送り待ちの試合で使った券は、戻さない', () => {
    const used = { type: 'match', ticket: tk('t1') } as unknown as Queued;
    const local: OnlineState = { confirmed: null, queue: [used], tickets: [tk('t2')] };
    const merged = mergeTickets(local, [tk('t1'), tk('t2'), tk('t3')]);
    expect(merged.tickets.map((t) => t.id)).toEqual(['t2', 't3']);
  });
});
