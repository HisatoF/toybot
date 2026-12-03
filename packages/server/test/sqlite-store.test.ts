import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { createRecord, encodeRecord } from '@toybot/record';
import { afterAll, describe, expect, it } from 'vitest';
import { handle, MemoryStore, runCupRound, type ApiEnv, type Store } from '../src/index';
import { SqliteStore } from '../src/sqlite-store';

const dir = mkdtempSync(join(tmpdir(), 'toybot-db-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function env(store: Store): ApiEnv {
  let n = 0;
  return { store, now: () => 0, makeToken: () => `k${++n}`, rand: () => (++n * 2654435761) >>> 0, dev: true };
}

/** ログイン→券→1試合→買い物→ゴースト登録までを流して、残ったものを返す */
function flow(e: ApiEnv) {
  const call = (method: string, path: string, token?: string, body?: unknown) =>
    handle(e, { method, path, token, body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)) });
  const { token } = call('POST', '/login', undefined, { name: 'あ' }).body as { token: string };
  const tickets = call('POST', '/tickets', token).body as { id: string; seed: number }[];
  const opp = NPCS.find((x) => x.name === LEAGUES[0]!.npcs[0])!;
  const t = tickets[0]!;
  const input = { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage: 'open', seed: t.seed };
  const rec = createRecord(input, sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', t.seed, false));
  expect(call('POST', '/solo', token, { ticket: t.id, kind: 'league', record: encodeRecord(rec) }).status).toBe(200);
  const [key] = Object.entries(SHOP.items)
    .filter(([, it]) => it.price > 0 && it.price <= SHOP.startMoney && it.league === 0 && it.reward == null)
    .map(([k]) => k);
  expect(call('POST', '/buy', token, { key }).status).toBe(200);
  expect(call('POST', '/ghost', token, { build: DEFAULT_BUILD }).status).toBe(200);
  return { token, me: call('GET', '/me', token).body, tickets: call('POST', '/tickets', token).body, call };
}

describe('SQLite の保存先', () => {
  it('メモリの保存先と同じ結果になる', () => {
    const a = flow(env(new MemoryStore()));
    const b = flow(env(new SqliteStore(':memory:')));
    expect(b.me).toEqual(a.me);
    expect(b.tickets).toEqual(a.tickets);
  });

  it('ランクマッチの成績も、メモリと同じ結果で、閉じて開き直しても残る', () => {
    const play = (e: ApiEnv) => {
      const call = (method: string, path: string, token?: string, body?: unknown) =>
        handle(e, { method, path, token, body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)) });
      const { token } = call('POST', '/login', undefined, { name: 'あ' }).body as { token: string };
      for (let i = 0; i < 3; i++)
        expect(call('POST', '/ranked/play', token, { build: DEFAULT_BUILD }).status).toBe(200);
      // 世界大会（ADR-183）: エントリーして、区切りごとにサーバーが組む
      expect(call('POST', '/cup/entry', token, { build: DEFAULT_BUILD }).status).toBe(200);
      for (let i = 1; i <= 3; i++) runCupRound(e.store, e.now() + i * 15 * 60_000, i);
      return { token, home: call('GET', '/ranked', token).body, cup: call('GET', '/cup', token).body };
    };
    const mem = play(env(new MemoryStore()));
    const path = join(dir, 'rank.db');
    const s1 = new SqliteStore(path);
    const sq = play(env(s1));
    expect(sq.home).toEqual(mem.home);
    expect(sq.cup).toEqual(mem.cup);
    s1.close();
    const s2 = new SqliteStore(path);
    expect(handle(env(s2), { method: 'GET', path: '/ranked', token: sq.token }).body).toEqual(sq.home);
    s2.close();
  });

  it('閉じて開き直しても残っている', () => {
    const path = join(dir, 'keep.db');
    const s1 = new SqliteStore(path);
    const a = flow(env(s1));
    s1.close();
    const s2 = new SqliteStore(path);
    const e2 = env(s2);
    const me = handle(e2, { method: 'GET', path: '/me', token: a.token });
    expect(me.body).toEqual(a.me);
    // 券は渡した順のまま（使った1枚は使用済み）
    const t = handle(e2, { method: 'POST', path: '/tickets', token: a.token }).body;
    expect(t).toEqual(a.tickets);
    s2.close();
  });

  it('断った要求でも試合券は使い切る（巻き戻さない）', () => {
    const s = new SqliteStore(':memory:');
    const e = env(s);
    const { token } = handle(e, { method: 'POST', path: '/login', body: { name: 'う' } }).body as { token: string };
    const [t] = handle(e, { method: 'POST', path: '/tickets', token }).body as { id: string; seed: number }[];
    const opp = NPCS.find((x) => x.name === LEAGUES[0]!.npcs[0])!;
    const input = { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage: 'open', seed: t!.seed };
    const r = sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', t!.seed, false);
    const lie = createRecord(input, { ...r, win: r.win === 0 ? 1 : 0 });
    const res = handle(e, {
      method: 'POST',
      path: '/solo',
      token,
      body: { ticket: t!.id, kind: 'league', record: encodeRecord(lie) },
    });
    expect(res.status).toBe(400);
    expect(s.ticket(t!.id)!.used).toBe(true);
  });

  it('途中で失敗した要求は書いた分も巻き戻る', () => {
    const s = new SqliteStore(':memory:');
    const e = env(s);
    const { token } = handle(e, { method: 'POST', path: '/login', body: { name: 'い' } }).body as { token: string };
    const id = s.accountByToken(token)!.id;
    const before = s.accountById(id)!.save;
    expect(() =>
      s.transaction(() => {
        s.setSave(id, { ...before, wallet: { ...before.wallet, money: 99999 } });
        throw new Error('とちゅうで失敗');
      }),
    ).toThrow();
    expect(s.accountById(id)!.save).toEqual(before);
  });
});
