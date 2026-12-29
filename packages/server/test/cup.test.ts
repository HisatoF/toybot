import { CUP, DEFAULT_BUILD } from '@toybot/data';
import { cupSpan, eloDelta } from '@toybot/economy';
import { describe, expect, it } from 'vitest';
import { isNpc } from '../src/house';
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

  it('エントリーだけでは試合はない。区切りの時刻にサーバーが組み、人と NPC が同じ順位表に載る', () => {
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
    expect(bouts).toHaveLength(15);
    const ids = bouts.flatMap((x) => x.owners);
    expect(new Set(ids).size).toBe(30);
    expect(ids).toEqual(expect.arrayContaining([a.account.id, b.account.id]));
    expect(ids.filter(isNpc)).toHaveLength(28);
    expect(home(a.token).players).toBe(30);
    expect(home(a.token).top.some((x) => x.npcName)).toBe(true);
    // 同じ区切りでもう一度呼んでも何もしない
    expect(runCupRound(env.store, T0 + STEP + 1000, 12)).toHaveLength(0);
    // 両方のスコアが動き、合計は変わらない（同じ K）
    const ha = home(a.token);
    for (const b of bouts) expect(b.after[0] + b.after[1]).toBe(2 * CUP.start);
    expect(ha.bouts[0]!.fresh).toBe(true);
    expect(ha.place).not.toBeNull();
    at(T0 + STEP + 5000);
    call('POST', '/cup/seen', a.token);
    expect(home(a.token).bouts[0]!.fresh).toBe(false);
    expect(env.store.battles().every((l) => l.mode === 'cup')).toBe(true);
    // ランクマッチ（いつでも1試合）の成績とは別
    expect(env.store.rank(a.account.id)).toBeUndefined();
  });

  it('1人のときも NPC 同士の戦績が残る。取り下げると本人の試合だけが止まる', () => {
    const { env, call, login, home } = setup();
    const a = login('あ');
    call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD });
    const bouts = runCupRound(env.store, T0 + STEP, 3);
    expect(bouts.filter((b) => b.owners.every(isNpc))).toHaveLength(14);
    const bots = env.store.cupRanks().filter((x) => isNpc(x.account));
    expect(bots).toHaveLength(29);
    expect(bots.some((x) => x.rating !== CUP.start)).toBe(true);
    expect(bots.every((x) => x.dayGames === 1 && !env.store.accountById(x.account))).toBe(true);
    expect(home(a.token).bouts[0]!.opp.npc).toBe(true);
    call('POST', '/cup/leave', a.token);
    expect(home(a.token).entry).toBeNull();
    const next = runCupRound(env.store, T0 + 2 * STEP, 4);
    expect(next).toHaveLength(15);
    expect(next.every((b) => b.owners.every(isNpc))).toBe(true);
    expect(home(a.token).bouts).toHaveLength(1);
  });

  it('週の途中で増員しても既存 NPC は残す。奇数の補欠は順位外で、新しい週には参加枠を減らす', () => {
    const { env, login, call, home, at } = setup();
    const a = login('あ');
    runCupRound(env.store, T0, 1);
    call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD });
    const bouts = runCupRound(env.store, T0 + STEP, 2);
    expect(new Set(bouts.flatMap((b) => b.owners)).size).toBe(32);
    expect(home(a.token).players).toBe(31);
    expect(home(a.token).bouts).toHaveLength(1);
    for (let i = 1; i < 30; i++) call('POST', '/cup/entry', login('p' + i).token, { build: DEFAULT_BUILD });
    const next = cupSpan(CUP, 2).start;
    at(next);
    const fresh = runCupRound(env.store, next, 3);
    expect(fresh).toHaveLength(15);
    expect(fresh.flatMap((b) => b.owners).some(isNpc)).toBe(false);
    expect(home(a.token).players).toBe(30);
    expect(home(a.token).lastCup?.top.some((x) => x.npcName)).toBe(true);
  });

  it('スコアの近い人どうしで組む（遠い人とは組まない）', () => {
    const { env, call, login } = setup();
    for (let i = 0; i < 30; i++) {
      const p = login(`p${i}`);
      call('POST', '/cup/entry', p.token, { build: DEFAULT_BUILD });
      env.store.putCupRank({ ...env.store.cupRank(p.account.id)!, rating: 800 + 200 * i });
    }
    const bouts = runCupRound(env.store, T0 + STEP, 5);
    expect(bouts).toHaveLength(15);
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

    // NPC を1位、あ を2位にする
    const bot = env.store.cupRanks().find((x) => isNpc(x.account))!;
    env.store.putCupRank({ ...bot, rating: 1600 });
    env.store.putCupRank({ ...env.store.cupRank(a.account.id)!, rating: 1400 });
    const money = env.store.accountById(a.account.id)!.save.wallet.money;
    const next = cupSpan(CUP, 2).start;
    at(next);
    expect(runCupRound(env.store, next, 99)).toHaveLength(15);
    const silver = CUP.rewards[1]!;
    const w = env.store.accountById(a.account.id)!.save.wallet;
    // 回の終わりの報酬に、最後の日の日ごとの報酬（2位）も足される
    const day1 = CUP.daily.rewards[1]!;
    expect(w.money - money).toBe(silver.coins + day1.coins);
    expect(w.locks).toBe(silver.locks + day1.locks);
    expect(w.loot).toHaveLength(silver.loot + day1.loot);
    const h = home(a.token);
    const cupNote = h.prizes.find((p) => p.kind === 'cup')!;
    expect(cupNote.place).toBe(2);
    expect(cupNote.medal).toBe('silver');
    expect(h.medals).toEqual([{ cup: 1, place: 2, medal: 'silver' }]);
    expect(h.cup.id).toBe(2);
    expect(h.lastCup?.top[0]?.npcName).toBe(bot.entry!.build.name);
    expect(h.lastCup?.top[1]?.name).toBe('あ');
    expect(env.store.cupRank(bot.account)?.medals).toBeUndefined();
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
    env.store.putCupRank({ ...env.store.cupRank(a.account.id)!, rating: 2000 });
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
