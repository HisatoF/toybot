import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, describe, expect, it, onTestFinished } from 'vitest';
import { handle, MemoryStore, type ApiEnv, type Store } from '../src/index';
import { rateLimiter } from '../src/http';
import { SqliteStore } from '../src/sqlite-store';
import { startSave } from '../src/accounts';
import { steamLoginRoute, steamVerifier, STEAM_IDENTITY } from '../src/steam-auth';

const T1 = 'aa'.repeat(16);
const T2 = 'aa' + '22'.repeat(15);
const dir = mkdtempSync(join(tmpdir(), 'toybot-steam-'));
afterAll(() => rmSync(dir, { recursive: true, force: true }));

function env(store: Store): ApiEnv {
  let n = 0;
  return { store, now: () => 0, makeToken: () => `k${++n}`, rand: () => 1, dev: false };
}

/** Steam の Web API の代わり。券 "aa…" は SteamID 7656、それ以外は失敗を返す */
function fakeSteam(seen: string[] = []) {
  return (async (url: string) => {
    seen.push(url);
    const ok = new URL(url).searchParams.get('ticket')?.startsWith('aa');
    const body = ok
      ? { response: { params: { result: 'OK', steamid: '7656', ownersteamid: '7656' } } }
      : { response: { error: { errorcode: 101, errordesc: 'Invalid ticket' } } };
    return new Response(JSON.stringify(body), { status: 200 });
  }) as typeof fetch;
}

it('SSH 本人用は同名の人を引き継がず、再起動後も同じ進みで前のトークンを無効にする', () => {
  const db = join(dir, 'owner.db');
  const first = new SqliteStore(db);
  const other = first.createAccount('player', 'other', startSave());
  first.ownerSession('first', startSave());
  const owner = first.accountByToken('first')!;
  expect(owner.id).not.toBe(other.id);
  first.setSave(owner.id, { ...owner.save, wallet: { ...owner.save.wallet, money: 123 } });
  first.close();
  const next = new SqliteStore(db);
  next.ownerSession('second', startSave());
  expect(next.accountByToken('second')).toMatchObject({ id: owner.id, save: { wallet: { money: 123 } } });
  expect(next.accountByToken('first')).toBeUndefined();
  expect(next.accountByToken('other')).toEqual(other);
  next.close();
});

describe('Steam のログイン（ADR-092）', () => {
  for (const [name, make] of [
    ['メモリ', () => new MemoryStore()],
    ['SQLite', () => new SqliteStore(join(dir, 'a.db'))],
  ] as const) {
    it(`${name}: 同じ SteamID は同じアカウントに戻り、前のトークンは使えなくなる`, async () => {
      const seen: string[] = [];
      const store = make();
      if (store instanceof SqliteStore) onTestFinished(() => store.close());
      const e = env(store);
      const verify = steamVerifier({ appId: '480', key: 'K', fetch: fakeSteam(seen) });
      const a = await steamLoginRoute(e, verify, { ticket: T1, name: 'ひさ' });
      expect(a.status).toBe(200);
      const first = a.body as { token: string; account: { id: string; name: string } };
      expect(first.account.name).toBe('ひさ');
      const b = await steamLoginRoute(e, verify, { ticket: T2 });
      const second = b.body as { token: string; account: { id: string } };
      expect(second.account.id).toBe(first.account.id);
      expect(second.token).not.toBe(first.token);
      expect(handle(e, { method: 'GET', path: '/me', token: first.token }).status).toBe(401);
      expect(handle(e, { method: 'GET', path: '/me', token: second.token }).status).toBe(200);
      const q = new URL(seen[0]!).searchParams;
      expect(q.get('identity')).toBe(STEAM_IDENTITY);
      expect(q.get('appid')).toBe('480');
    });
  }

  it('確かめられない券・形の違う券は 401。仮ログインは本番では閉じている', async () => {
    const e = env(new MemoryStore());
    const verify = steamVerifier({ appId: '480', key: 'K', fetch: fakeSteam() });
    expect((await steamLoginRoute(e, verify, { ticket: 'bb'.repeat(16) })).status).toBe(401);
    expect((await steamLoginRoute(e, verify, { ticket: 'not hex' })).status).toBe(401);
    expect(handle(e, { method: 'POST', path: '/login', body: { name: 'x' } }).status).toBe(404);
  });

  it('Steam に届かないときは 503', async () => {
    const e = env(new MemoryStore());
    const down = (async () => {
      throw new Error('net');
    }) as typeof fetch;
    const verify = steamVerifier({ appId: '480', key: 'K', fetch: down });
    expect((await steamLoginRoute(e, verify, { ticket: T1 })).status).toBe(503);
  });
});

describe('送りすぎの制限', () => {
  it('1分に決めた数まで通し、窓が変われば戻る', () => {
    let t = 0;
    const allow = rateLimiter(3, () => t);
    expect([1, 2, 3, 4].map(() => allow('a'))).toEqual([true, true, true, false]);
    expect(allow('b')).toBe(true);
    t = 60_000;
    expect(allow('a')).toBe(true);
  });
});
