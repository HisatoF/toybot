import { GAME_DATA, NPCS, SHOP } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { createRecord, encodeRecord } from '@toybot/record';
import { describe, expect, it } from 'vitest';
import { handle, MemoryStore, OWNER_REWARD, settleMatch, type ApiEnv } from '../src/index';

const START_COINS = SHOP.startMoney;

function setup() {
  let t = 1_000_000;
  let n = 0;
  const env: ApiEnv = {
    store: new MemoryStore(),
    now: () => t,
    makeToken: () => `tok${++n}`,
    rand: () => (n * 2654435761) >>> 0,
    dev: true,
  };
  const call = (method: string, path: string, token?: string, body?: unknown) =>
    handle(env, { method, path, token, body });
  const login = (name: string) =>
    call('POST', '/login', undefined, { name }).body as { token: string; account: { id: string } };
  return { env, call, login, tick: (ms: number) => (t += ms) };
}

describe('server', () => {
  it('ログインしてゴーストを登録できる。チップの中身は見せず枚数だけ', () => {
    const { call, login } = setup();
    const a = login('あ');
    const r = call('POST', '/ghost', a.token, { build: NPCS[0] });
    expect(r.status).toBe(200);
    const card = r.body as { chips: Record<string, unknown> };
    expect(Object.values(card.chips).every((v) => typeof v === 'number')).toBe(true);
    expect(call('POST', '/ghost', undefined, { build: NPCS[0] }).status).toBe(401);
    expect(call('POST', '/ghost', a.token, { build: { ...NPCS[0], main: 'nope' } }).status).toBe(400);
  });

  it('送られた記録をエンジンで計算し直して確かめる', () => {
    const { call, login } = setup();
    const a = login('あ');
    const input = { engineVersion: ENGINE_VERSION, a: NPCS[0]!, b: NPCS[1]!, stage: 'open', seed: 42 };
    const x = sim(GAME_DATA, input.a, input.b, input.stage, input.seed, false);
    const good = encodeRecord(createRecord(input, x));
    expect(call('POST', '/records', a.token, { record: good }).body).toEqual({ ok: true });
    const lie = encodeRecord(createRecord(input, { ...x, win: x.win === 0 ? 1 : 0 }));
    expect((call('POST', '/records', a.token, { record: lie }).body as { ok: boolean }).ok).toBe(false);
    const old = encodeRecord(createRecord({ ...input, engineVersion: '0.0.1' }, x));
    expect((call('POST', '/records', a.token, { record: old }).body as { ok: boolean }).ok).toBe(false);
  });

  it('賭け試合: 締め切りまで予想でき、締め切り後にパリミュチュエルで配る', () => {
    const { env, call, login, tick } = setup();
    const o1 = login('持ち主1'),
      o2 = login('持ち主2'),
      p = login('予想1'),
      q = login('予想2');
    call('POST', '/ghost', o1.token, { build: NPCS[0] });
    call('POST', '/ghost', o2.token, { build: NPCS[1] });
    const m = call('POST', '/dev/schedule', undefined, { seed: 7, closeIn: 60_000 }).body as { id: string };
    expect(call('POST', `/matches/${m.id}/bets`, o1.token, { side: 0, amount: 10 }).status).toBe(403);
    expect(call('POST', `/matches/${m.id}/bets`, p.token, { side: 0, amount: 50 }).status).toBe(200);
    expect(call('POST', `/matches/${m.id}/bets`, q.token, { side: 1, amount: 150 }).status).toBe(200);
    expect(call('POST', `/matches/${m.id}/bets`, q.token, { side: 1, amount: 99999 }).status).toBe(400);
    expect(env.store.accountById(p.account.id)!.save.wallet.money).toBe(START_COINS - 50);
    tick(60_000);
    expect(call('POST', `/matches/${m.id}/bets`, p.token, { side: 0, amount: 1 }).status).toBe(409);
    const done = settleMatch(env.store, m.id, env.now());
    const win = done.result!.win;
    const pot = 200 * (1 - GAME_DATA.rules.betTake);
    const coins = (id: string) => env.store.accountById(id)!.save.wallet.money;
    if (win === 0) expect(coins(p.account.id)).toBe(START_COINS - 50 + Math.floor(pot));
    if (win === 1) expect(coins(q.account.id)).toBe(START_COINS - 150 + Math.floor(pot));
    if (win === -1) expect(coins(p.account.id)).toBe(START_COINS);
    // 持ち主は勝ち負けに関係なく報酬（ADR-008）
    expect(coins(o1.account.id)).toBe(START_COINS + OWNER_REWARD);
    expect(coins(o2.account.id)).toBe(START_COINS + OWNER_REWARD);
    // 2回片づけても二重に配らない
    settleMatch(env.store, m.id, env.now());
    expect(coins(o1.account.id)).toBe(START_COINS + OWNER_REWARD);
  });

  it('片側にしか予想がない試合は全額返す', () => {
    const { env, call, login, tick } = setup();
    const o1 = login('a'),
      o2 = login('b'),
      p = login('c');
    call('POST', '/ghost', o1.token, { build: NPCS[2] });
    call('POST', '/ghost', o2.token, { build: NPCS[3] });
    const m = call('POST', '/dev/schedule', undefined, { seed: 1 }).body as { id: string };
    call('POST', `/matches/${m.id}/bets`, p.token, { side: 1, amount: 50 });
    tick(120_000);
    call('GET', '/matches');
    expect(env.store.accountById(p.account.id)!.save.wallet.money).toBe(START_COINS);
  });

  it('ゴーストがそろう前は NPC で試合を組み、終わったら観戦の記録をチップ抜きで渡す', () => {
    const { call, login, tick } = setup();
    const p = login('予想');
    const m = call('POST', '/dev/schedule', undefined, { seed: 3 }).body as { id: string; cards: { owner: string }[] };
    expect(m.cards.every((c) => c.owner.startsWith('npc:'))).toBe(true);
    expect(call('GET', `/matches/${m.id}/replay`).status).toBe(409);
    const r = call('POST', `/matches/${m.id}/bets`, p.token, { side: 0, amount: 20 });
    expect((r.body as { save: { wallet: { money: number } } }).save.wallet.money).toBe(START_COINS - 20);
    tick(120_000);
    const list = call('GET', '/matches', p.token).body as { id: string; mine: { bets: unknown[]; payout: number } }[];
    const mine = list.find((x) => x.id === m.id)!.mine;
    expect(mine.bets).toHaveLength(1);
    const rp = call('GET', `/matches/${m.id}/replay`).body as {
      builds: { chips: Record<string, unknown[]> }[];
      frames: unknown[];
    };
    expect(rp.frames.length).toBeGreaterThan(10);
    expect(rp.builds.every((b) => Object.values(b.chips).every((c) => c.length === 0))).toBe(true);
  });
});
