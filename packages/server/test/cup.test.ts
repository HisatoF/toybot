import { CUP, DEFAULT_BUILD } from '@toybot/data';
import { cupSpan, eloDelta } from '@toybot/economy';
import { describe, expect, it } from 'vitest';
import { handle, MemoryStore, runCupRound, type ApiEnv, type BoutReplay, type CupHome } from '../src/index';

/** 第 1 回の中ほどの時刻（区切りちょうど） */
const T0 = cupSpan(CUP, 1).start + 3 * 86_400_000;
const STEP = CUP.roundMinutes * 60_000;

function setup() {
  let n = 0,
    r = 7,
    now = T0;
  const env: ApiEnv = {
    store: new MemoryStore(),
    now: () => now,
    makeToken: () => `tok${++n}`,
    rand: () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0),
    dev: true,
  };
  const call = (method: string, path: string, token?: string, body?: unknown) =>
    handle(env, { method, path, token, body });
  const login = (name: string) =>
    call('POST', '/login', undefined, { name }).body as { token: string; account: { id: string } };
  const home = (tok: string) => call('GET', '/cup', tok).body as CupHome;
  const at = (t: number) => (now = t);
  return { env, call, login, home, at };
}

describe('世界大会（エントリー制の自動マッチ、ADR-183）', () => {
  it('イロレーティング: 同じスコアに勝てば +16、負ければ −16', () => {
    expect(eloDelta(1000, 1000, 1, 32)).toBe(16);
    expect(eloDelta(1000, 1000, 0, 32)).toBe(-16);
    expect(eloDelta(1000, 1200, 1, 32)).toBeGreaterThan(16);
  });

  it('エントリーだけでは試合はない。区切りの時刻にサーバーが組み、2人ならその2人で当たる', () => {
    const { env, call, login, home, at } = setup();
    const a = login('あ'),
      b = login('い');
    const h0 = home(a.token);
    expect(h0.me.rating).toBe(CUP.start);
    expect(h0.entry).toBeNull();
    expect(h0.nextRound).toBe(T0 + STEP);
    expect(call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD }).status).toBe(200);
    expect(call('POST', '/cup/entry', b.token, { build: DEFAULT_BUILD }).status).toBe(200);
    expect(home(a.token).entry?.stale).toBe(false);
    expect(home(a.token).bouts).toHaveLength(0);

    const bouts = runCupRound(env.store, T0 + STEP, 11);
    expect(bouts).toHaveLength(1);
    expect(new Set(bouts[0]!.owners)).toEqual(new Set([a.account.id, b.account.id]));
    // 同じ区切りでもう一度呼んでも何もしない
    expect(runCupRound(env.store, T0 + STEP + 1000, 12)).toHaveLength(0);
    // 両方のスコアが動き、合計は変わらない（同じ K）
    const ha = home(a.token),
      hb = home(b.token);
    expect(ha.me.rating + hb.me.rating).toBe(2 * CUP.start);
    expect(ha.bouts[0]!.fresh).toBe(true);
    expect(ha.place).not.toBeNull();
    at(T0 + STEP + 5000);
    call('POST', '/cup/seen', a.token);
    expect(home(a.token).bouts[0]!.fresh).toBe(false);
    expect(env.store.battles().every((l) => l.mode === 'cup')).toBe(true);
    // ランクマッチ（いつでも1試合）の成績とは別
    expect(env.store.rank(a.account.id)).toBeUndefined();
  });

  it('奇数で余った1人は NPC と当たる（NPC のスコアは動かない）。取り下げたら組まれない', () => {
    const { env, call, login, home } = setup();
    const a = login('あ');
    call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD });
    const [x] = runCupRound(env.store, T0 + STEP, 3);
    expect(x!.owners[1].startsWith('npc:')).toBe(true);
    expect(x!.after[1]).toBe(x!.before[1]);
    expect(home(a.token).bouts[0]!.opp.npc).toBe(true);
    call('POST', '/cup/leave', a.token);
    expect(home(a.token).entry).toBeNull();
    expect(runCupRound(env.store, T0 + 2 * STEP, 4)).toHaveLength(0);
  });

  it('スコアの近い人どうしで組む（遠い人とは組まない）', () => {
    const { env, call, login } = setup();
    for (let i = 0; i < 8; i++) {
      const p = login(`p${i}`);
      call('POST', '/cup/entry', p.token, { build: DEFAULT_BUILD });
      env.store.putCupRank({ ...env.store.cupRank(p.account.id)!, rating: 800 + 200 * i });
    }
    const bouts = runCupRound(env.store, T0 + STEP, 5);
    expect(bouts).toHaveLength(4);
    for (const b of bouts) expect(Math.abs(b.before[0] - b.before[1])).toBe(200);
  });

  it('再生は自分の作戦だけ見せる。回が変わると順位の報酬が入り、スコアは最初から（エントリーはそのまま）', () => {
    const { env, call, login, home, at } = setup();
    const a = login('あ'),
      b = login('い');
    for (const p of [a, b]) call('POST', '/cup/entry', p.token, { build: DEFAULT_BUILD });
    for (let i = 1; i <= CUP.minGames; i++) runCupRound(env.store, T0 + i * STEP, i);
    const id = home(a.token).bouts[0]!.id;
    const rp = call('GET', `/cup/bouts/${id}/replay`, a.token).body as BoutReplay;
    expect(rp.replay.builds[rp.side].chips).toEqual(DEFAULT_BUILD.chips);
    expect(rp.replay.builds[1 - rp.side]!.chips).toEqual({ mv: [], at: [], df: [] });

    // あ を1位にする
    env.store.putCupRank({ ...env.store.cupRank(a.account.id)!, rating: 1400 });
    const money = env.store.accountById(a.account.id)!.save.wallet.money;
    const next = cupSpan(CUP, 2).start;
    at(next);
    expect(runCupRound(env.store, next, 99)).toHaveLength(1);
    const gold = CUP.rewards[0]!;
    const w = env.store.accountById(a.account.id)!.save.wallet;
    // 回の終わりの報酬に、最後の日の日ごとの報酬（1位）も足される
    const day1 = CUP.daily.rewards[0]!;
    expect(w.money - money).toBe(gold.coins + day1.coins);
    expect(w.locks).toBe(gold.locks + day1.locks);
    expect(w.loot).toHaveLength(gold.loot + day1.loot);
    const h = home(a.token);
    const cupNote = h.prizes.find((p) => p.kind === 'cup')!;
    expect(cupNote.place).toBe(1);
    expect(cupNote.medal).toBe('gold');
    expect(h.medals).toEqual([{ cup: 1, place: 1, medal: 'gold' }]);
    expect(h.cup.id).toBe(2);
    expect(h.lastCup?.top[0]?.name).toBe('あ');
    expect(h.entry).not.toBeNull();
    expect(Math.abs(h.me.rating - CUP.start)).toBeLessThanOrEqual(CUP.k);
    expect(h.me.wins + h.me.losses + h.me.draws).toBe(1);
  });

  it('日ごとの報酬: 0 時を過ぎた最初の組み合わせで、前の日に試合数が届いた人へ順位で配る', () => {
    const { env, call, login, home, at } = setup();
    const a = login('あ');
    call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD });
    // 前の日に minGames − 1 試合: もらえない
    for (let i = 1; i < CUP.daily.minGames; i++) runCupRound(env.store, T0 + i * STEP, i);
    expect(home(a.token).day.games).toBe(CUP.daily.minGames - 1);
    const money = env.store.accountById(a.account.id)!.save.wallet.money;
    const day2 = T0 + 86_400_000;
    runCupRound(env.store, day2, 50);
    expect(env.store.accountById(a.account.id)!.save.wallet.money).toBe(money);
    // 次の日は minGames 試合して、その次の日の 0 時に1位の日ごとの報酬
    for (let i = 1; i < CUP.daily.minGames; i++) runCupRound(env.store, day2 + i * STEP, 60 + i);
    at(day2 + 86_400_000);
    runCupRound(env.store, day2 + 86_400_000, 70);
    const w = env.store.accountById(a.account.id)!.save.wallet;
    expect(w.money - money).toBe(CUP.daily.rewards[0]!.coins);
    const h = home(a.token);
    expect(h.prizes.map((p) => [p.kind, p.place])).toEqual([['day', 1]]);
    expect(h.day.games).toBe(1);
    call('POST', '/cup/seen', a.token);
    expect(home(a.token).prizes).toEqual([]);
  });

  it('ログインしていない・構成が正しくない・持っていない物は断る', () => {
    const { call, login } = setup();
    const a = login('あ');
    expect(call('POST', '/cup/entry', undefined, { build: DEFAULT_BUILD }).status).toBe(401);
    expect(call('POST', '/cup/entry', a.token, { build: { ...DEFAULT_BUILD, main: 'nope' } }).status).toBe(400);
    expect(call('POST', '/cup/entry', a.token, { build: { ...DEFAULT_BUILD, main: 'cannon' } }).status).toBe(400);
    expect(call('POST', '/cup/entry', a.token, { build: { ...DEFAULT_BUILD, special: 'keen' } }).status).toBe(400);
  });
});
