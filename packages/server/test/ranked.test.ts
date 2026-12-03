import { CUP, DEFAULT_BUILD, RANKED } from '@toybot/data';
import { cupClose, cupRoundAt, eloDelta, seasonSpan } from '@toybot/economy';
import { describe, expect, it } from 'vitest';
import { handle, MemoryStore, RANK_START, runCups, runRankRound, type ApiEnv, type RankedHome } from '../src/index';
import type { BoutReplay, CupHome } from '../src/index';

/** シーズン 1 の中ほどの時刻（区切りちょうど） */
const T0 = seasonSpan(RANKED, 1).start + 3 * 86_400_000;
const STEP = RANKED.roundMinutes * 60_000;

function setup(start = T0) {
  let n = 0,
    r = 7,
    now = start;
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
  const home = (tok: string) => call('GET', '/ranked', tok).body as RankedHome;
  const at = (t: number) => (now = t);
  return { env, call, login, home, at };
}

describe('ランクマッチ（エントリー制、ADR-183）', () => {
  it('イロレーティング: 同じレートに勝てば +16、負ければ −16。格上に勝つほど大きく動く', () => {
    expect(eloDelta(1000, 1000, 1, 32)).toBe(16);
    expect(eloDelta(1000, 1000, 0, 32)).toBe(-16);
    expect(eloDelta(1000, 1000, 0.5, 32)).toBe(0);
    expect(eloDelta(1000, 1200, 1, 32)).toBeGreaterThan(16);
  });

  it('エントリーだけでは試合はない。区切りの時刻にサーバーが組み、2人ならその2人で当たる', () => {
    const { env, call, login, home, at } = setup();
    const a = login('あ'),
      b = login('い');
    const h0 = home(a.token);
    expect(h0.me.rating).toBe(RANK_START);
    expect(h0.entry).toBeNull();
    expect(h0.nextRound).toBe(T0 + STEP);
    expect(call('POST', '/ranked/entry', a.token, { build: DEFAULT_BUILD }).status).toBe(200);
    expect(call('POST', '/ranked/entry', b.token, { build: DEFAULT_BUILD }).status).toBe(200);
    expect(home(a.token).entry?.stale).toBe(false);
    expect(home(a.token).bouts).toHaveLength(0);

    const bouts = runRankRound(env.store, T0 + STEP, 11);
    expect(bouts).toHaveLength(1);
    expect(new Set(bouts[0]!.owners)).toEqual(new Set([a.account.id, b.account.id]));
    // 同じ区切りでもう一度呼んでも何もしない
    expect(runRankRound(env.store, T0 + STEP + 1000, 12)).toHaveLength(0);
    // 両方のレートが動き、合計は変わらない（同じ K）
    const ha = home(a.token),
      hb = home(b.token);
    expect(ha.me.rating + hb.me.rating).toBe(2 * RANK_START);
    expect(ha.bouts).toHaveLength(1);
    expect(ha.bouts[0]!.fresh).toBe(true);
    expect(ha.place).not.toBeNull();
    // 見たら「新しい」の印が消える
    at(T0 + STEP + 5000);
    call('POST', '/ranked/seen', a.token);
    expect(home(a.token).bouts[0]!.fresh).toBe(false);
    // 戦績の記録に ranked として残る
    expect(env.store.battles().every((l) => l.mode === 'ranked')).toBe(true);
  });

  it('奇数で余った1人は NPC と当たる（NPC のレートは動かない）。取り下げたら組まれない', () => {
    const { env, call, login, home } = setup();
    const a = login('あ');
    call('POST', '/ranked/entry', a.token, { build: DEFAULT_BUILD });
    const [x] = runRankRound(env.store, T0 + STEP, 3);
    expect(x!.owners[1].startsWith('npc:')).toBe(true);
    expect(x!.after[1]).toBe(x!.before[1]);
    expect(home(a.token).bouts[0]!.opp.npc).toBe(true);
    call('POST', '/ranked/leave', a.token);
    expect(home(a.token).entry).toBeNull();
    expect(runRankRound(env.store, T0 + 2 * STEP, 4)).toHaveLength(0);
  });

  it('レートの近い人どうしで組む（遠い人とは組まない）', () => {
    const { env, call, login } = setup();
    const ids: string[] = [];
    for (let i = 0; i < 8; i++) {
      const p = login(`p${i}`);
      call('POST', '/ranked/entry', p.token, { build: DEFAULT_BUILD });
      ids.push(p.account.id);
      // 200 ずつ離す（揺れ jitter より十分大きい）
      env.store.putRank({ ...env.store.rank(p.account.id)!, rating: 800 + 200 * i });
    }
    const bouts = runRankRound(env.store, T0 + STEP, 5);
    expect(bouts).toHaveLength(4);
    for (const b of bouts) expect(Math.abs(b.before[0] - b.before[1])).toBe(200);
  });

  it('再生は自分の作戦だけ見せる。シーズンが変わると届いた階級の報酬が入り、レートは半分戻る', () => {
    const { env, call, login, home, at } = setup();
    const a = login('あ');
    call('POST', '/ranked/entry', a.token, { build: DEFAULT_BUILD });
    for (let i = 1; i <= RANKED.minGames; i++) runRankRound(env.store, T0 + i * STEP, i);
    const id = home(a.token).bouts[0]!.id;
    const rp = call('GET', `/ranked/bouts/${id}/replay`, a.token).body as BoutReplay;
    expect(rp.replay.builds[rp.side].chips).toEqual(DEFAULT_BUILD.chips);
    expect(rp.replay.builds[1 - rp.side]!.chips).toEqual({ mv: [], at: [], df: [] });

    // 王冠級まで届いたことにする
    env.store.putRank({ ...env.store.rank(a.account.id)!, rating: 1400, peak: 1400 });
    const money = env.store.accountById(a.account.id)!.save.wallet.money;
    const next = seasonSpan(RANKED, 2).start;
    runRankRound(env.store, next, 99);
    at(next);
    const crown = RANKED.tiers.at(-1)!;
    const w = env.store.accountById(a.account.id)!.save.wallet;
    expect(w.money - money).toBe(crown.reward.coins);
    expect(w.locks).toBe(crown.reward.locks);
    const h = home(a.token);
    expect(h.seasonPrize?.tier).toBe('crown');
    expect(h.season.id).toBe(2);
    // 1400 → 1000 + 400 × 0.5 = 1200（から新しいシーズンの1試合ぶん動く）
    expect(Math.abs(h.me.rating - 1200)).toBeLessThanOrEqual(RANKED.k);
    expect(h.me.wins + h.me.losses + h.me.draws).toBe(1);
  });

  it('ログインしていない・構成が正しくない・持っていない物は断る', () => {
    const { call, login } = setup();
    const a = login('あ');
    expect(call('POST', '/ranked/entry', undefined, { build: DEFAULT_BUILD }).status).toBe(401);
    expect(call('POST', '/ranked/entry', a.token, { build: { ...DEFAULT_BUILD, main: 'nope' } }).status).toBe(400);
    expect(call('POST', '/ranked/entry', a.token, { build: { ...DEFAULT_BUILD, main: 'cannon' } }).status).toBe(400);
    expect(call('POST', '/ranked/entry', a.token, { build: { ...DEFAULT_BUILD, special: 'keen' } }).status).toBe(400);
    expect(call('POST', '/ranked/entry', a.token, { build: { ...DEFAULT_BUILD, special: 'guts' } }).status).toBe(200);
  });
});

describe('世界大会（週1の勝ち抜き戦、ADR-183）', () => {
  it('締め切りまでにエントリー → 締めたら NPC で埋めた表ができ、時刻ごとに1回戦ずつ進んで報酬が入る', () => {
    const before = cupClose(CUP, 1) - 3600_000;
    const { env, call, login, at } = setup(before);
    const a = login('あ'),
      b = login('い');
    call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD });
    call('POST', '/cup/entry', b.token, { build: DEFAULT_BUILD });
    let h = call('GET', '/cup', a.token).body as CupHome;
    expect(h.open.id).toBe(1);
    expect(h.open.entrants).toBe(2);
    expect(h.open.entry).not.toBeNull();
    expect(h.last).toBeNull();

    // 締め切り: 表ができる（8 人まで NPC で埋める）が、まだ試合はない
    at(cupClose(CUP, 1));
    runCups(env.store, env.now(), 1);
    h = call('GET', '/cup', a.token).body as CupHome;
    expect(h.open.id).toBe(2);
    expect(h.last!.size).toBe(CUP.fillTo);
    expect(h.last!.played).toBe(0);
    expect(h.last!.nextAt).toBe(cupRoundAt(CUP, 1, 1));
    // 締めたあとのエントリーは次の回に入る
    call('POST', '/cup/entry', a.token, { build: DEFAULT_BUILD });
    expect((call('GET', '/cup', a.token).body as CupHome).open.entrants).toBe(1);

    // 1回戦の時刻
    at(cupRoundAt(CUP, 1, 1));
    runCups(env.store, env.now(), 2);
    h = call('GET', '/cup', a.token).body as CupHome;
    expect(h.last!.played).toBe(1);
    expect(h.last!.path.length).toBe(1);

    // 決勝まで進める（何度呼んでも同じところまで）
    const money = env.store.accountById(a.account.id)!.save.wallet.money;
    at(cupRoundAt(CUP, 1, 3));
    runCups(env.store, env.now(), 3);
    runCups(env.store, env.now(), 4);
    h = call('GET', '/cup', a.token).body as CupHome;
    expect(h.last!.played).toBe(3);
    expect(h.last!.champion).not.toBeNull();
    expect(h.last!.top.at(-1)).toHaveLength(1);
    const best = h.last!.best!;
    expect([1, 2, 4, 8]).toContain(best);
    const reward = CUP.rewards.find((r) => r.best == null || best <= r.best)!;
    expect(h.prize?.best).toBe(best);
    expect(h.medals).toEqual([{ cup: 1, best, medal: reward.medal }]);
    expect(env.store.accountById(a.account.id)!.save.wallet.money - money).toBe(reward.coins);
    // 見たら知らせは消え、勲章は残る
    call('POST', '/cup/seen', a.token);
    h = call('GET', '/cup', a.token).body as CupHome;
    expect(h.prize).toBeNull();
    expect(h.medals).toHaveLength(1);
    // 自分の試合は再生でき、作戦は自分の側だけ見える
    const g = h.last!.path[0]!;
    const rp = call('GET', `/cup/1/games/${g.round}/${g.i}/replay`, a.token).body as {
      replay: { builds: { chips: unknown }[] };
    };
    const mine = g.a?.me ? 0 : 1;
    expect(rp.replay.builds[mine]!.chips).toEqual(DEFAULT_BUILD.chips);
    expect(rp.replay.builds[1 - mine]!.chips).toEqual({ mv: [], at: [], df: [] });
    expect(env.store.battles().some((l) => l.mode === 'cup')).toBe(true);
  });

  it('上のシードどうしは決勝まで当たらない', () => {
    const { env, call, login, at } = setup(cupClose(CUP, 1) - 1000);
    for (let i = 0; i < 8; i++) {
      const p = login(`p${i}`);
      call('POST', '/cup/entry', p.token, { build: DEFAULT_BUILD });
      env.store.putRank({ account: p.account.id, rating: 1500 - 50 * i, wins: 0, losses: 0, draws: 0 });
    }
    at(cupClose(CUP, 1));
    runCups(env.store, env.now(), 1);
    const c = env.store.cup(1)!;
    expect(c.games![0]!.map((g) => [g.a, g.b])).toEqual([
      [0, 7],
      [3, 4],
      [1, 6],
      [2, 5],
    ]);
    expect(c.players!.every((p) => !p.owner.startsWith('npc:'))).toBe(true);
  });
});
