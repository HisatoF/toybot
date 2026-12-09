import { GAME_DATA, NPCS, SHOP } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { votePoints } from '@toybot/economy';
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

  it('予想試合: 締め切りまで 1 票を無料で入れ、当てると票の割合に応じた予想ポイント（ADR-222）', () => {
    const { env, call, login, tick } = setup();
    const o1 = login('持ち主1'),
      o2 = login('持ち主2'),
      p = login('予想1'),
      q = login('予想2'),
      r = login('予想3');
    call('POST', '/ghost', o1.token, { build: NPCS[0] });
    call('POST', '/ghost', o2.token, { build: NPCS[1] });
    const m = call('POST', '/dev/schedule', undefined, { seed: 7, closeIn: 60_000 }).body as { id: string };
    expect(call('POST', `/matches/${m.id}/bets`, o1.token, { side: 0 }).status).toBe(403);
    expect(call('POST', `/matches/${m.id}/bets`, p.token, { side: 0 }).status).toBe(200);
    expect(call('POST', `/matches/${m.id}/bets`, q.token, { side: 1 }).status).toBe(200);
    expect(call('POST', `/matches/${m.id}/bets`, r.token, { side: 1 }).status).toBe(200);
    // 1 試合に 1 票。コインは減らない
    expect(call('POST', `/matches/${m.id}/bets`, q.token, { side: 0 }).status).toBe(409);
    const acc = (id: string) => env.store.accountById(id)!.save.wallet;
    expect(acc(p.account.id).money).toBe(START_COINS);
    tick(60_000);
    expect(call('POST', `/matches/${m.id}/bets`, p.token, { side: 0 }).status).toBe(409);
    const done = settleMatch(env.store, m.id, env.now());
    const win = done.result!.win;
    // 1 票の側を当てると多く、2 票の側は少ない
    if (win === 0) expect(acc(p.account.id).points).toBe(votePoints(SHOP, [1, 2], 0));
    if (win === 1) expect(acc(q.account.id).points).toBe(votePoints(SHOP, [1, 2], 1));
    if (win === -1) expect(acc(p.account.id).points).toBeUndefined();
    expect(votePoints(SHOP, [1, 2], 0)).toBeGreaterThan(votePoints(SHOP, [1, 2], 1));
    // 持ち主は勝ち負けに関係なくコインの報酬（ADR-008）
    expect(acc(o1.account.id).money).toBe(START_COINS + OWNER_REWARD);
    expect(acc(o2.account.id).money).toBe(START_COINS + OWNER_REWARD);
    // 2回片づけても二重に配らない
    settleMatch(env.store, m.id, env.now());
    expect(acc(o1.account.id).money).toBe(START_COINS + OWNER_REWARD);
  });

  it('ゴーストがそろう前は NPC で試合を組み、終わったら観戦の記録をチップ抜きで渡す', () => {
    const { call, login, tick } = setup();
    const p = login('予想');
    const m = call('POST', '/dev/schedule', undefined, { seed: 3 }).body as { id: string; cards: { owner: string }[] };
    expect(m.cards.every((c) => c.owner.startsWith('npc:'))).toBe(true);
    expect(call('GET', `/matches/${m.id}/replay`).status).toBe(409);
    const r = call('POST', `/matches/${m.id}/bets`, p.token, { side: 0 });
    expect((r.body as { save: { wallet: { money: number } } }).save.wallet.money).toBe(START_COINS);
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
