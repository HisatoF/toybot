import { DEFAULT_BUILD, NPCS } from '@toybot/data';
import { ENGINE_VERSION } from '@toybot/engine';
import { describe, expect, it } from 'vitest';
import {
  eloDelta,
  handle,
  MemoryStore,
  RANK_K_DEFENSE,
  RANK_START,
  type ApiEnv,
  type RankedResult,
} from '../src/index';

function setup() {
  let n = 0,
    r = 7;
  const env: ApiEnv = {
    store: new MemoryStore(),
    now: () => 1_000_000,
    makeToken: () => `tok${++n}`,
    // 決まった列（線形合同法）。相手・ステージ・種がここから決まる
    rand: () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0),
    dev: true,
  };
  const call = (method: string, path: string, token?: string, body?: unknown) =>
    handle(env, { method, path, token, body });
  const login = (name: string) =>
    call('POST', '/login', undefined, { name }).body as { token: string; account: { id: string } };
  return { env, call, login };
}
type Home = {
  me: { rating: number; wins: number; losses: number; draws: number };
  place: number | null;
  top: unknown[];
};

/** ランクマッチ（ネットの対人戦）: サーバーが相手を選んで計算し、レートを動かす */
describe('ランクマッチ', () => {
  it('イロレーティング: 同じレートに勝てば +16、負ければ −16。格上に勝つほど大きく動く', () => {
    expect(eloDelta(1000, 1000, 1)).toBe(16);
    expect(eloDelta(1000, 1000, 0)).toBe(-16);
    expect(eloDelta(1000, 1000, 0.5)).toBe(0);
    expect(eloDelta(1000, 1200, 1)).toBeGreaterThan(eloDelta(1000, 1000, 1));
    expect(eloDelta(1200, 1000, 0)).toBeLessThan(eloDelta(1000, 1000, 0));
  });

  it('最初はレート 1000・順位なし。1試合すると成績が付き、結果は計算し直しても同じ', () => {
    const { call, login } = setup();
    const a = login('あ');
    const home = call('GET', '/ranked', a.token).body as Home;
    expect(home.me.rating).toBe(RANK_START);
    expect(home.place).toBeNull();

    const res = call('POST', '/ranked/play', a.token, { build: DEFAULT_BUILD });
    expect(res.status).toBe(200);
    const x = res.body as RankedResult;
    // 人がいない間は NPC が相手
    expect(x.opp.npc).toBe(true);
    expect(x.before).toBe(RANK_START);
    expect(x.after - x.before).toBe(eloDelta(x.before, x.opp.rating, x.win === 0 ? 1 : x.win === 1 ? 0 : 0.5));
    expect(x.me.wins + x.me.losses + x.me.draws).toBe(1);
    expect(x.place).toBe(1);
    // 自分の作戦は返り、相手の作戦は抜いてある（ADR-049）
    expect(x.replay.builds[0].chips).toEqual(DEFAULT_BUILD.chips);
    expect(x.replay.builds[1].chips).toEqual({ mv: [], at: [], df: [] });
    // 返ってきた記録は再生できる長さがあり、勝敗は記録と同じ
    expect(x.replay.win).toBe(x.win);
    expect(x.replay.frames.length).toBeGreaterThan(10);
    expect(NPCS.some((n) => n.name === x.opp.card.name)).toBe(true);
  });

  it('出した構成は自分のゴーストになり、ほかの人の相手として出る。守った側のレートも（半分の大きさで）動く', () => {
    const { env, call, login } = setup();
    const a = login('あ'),
      b = login('い');
    call('POST', '/ranked/play', a.token, { build: DEFAULT_BUILD });
    const ghost = env.store.ghost(a.account.id)!;
    expect(ghost.engineVersion).toBe(ENGINE_VERSION);
    let ratingA = env.store.rank(a.account.id)!.rating;
    // い が何度か遊ぶと、レートの近い あ のゴーストに当たる
    // 最初の持ち物だけで組める構成（ガジェットくんの作戦に、最初の主武器）
    const mine = { ...NPCS[3], main: DEFAULT_BUILD.main };
    let met = 0,
      sum = 0,
      won = 0,
      lost = 0;
    // 相手は近いレートの 6 人までから選ばれる。い のレートを あ に揃えて（勝ち負けで離れていかないように）、当たるまで続ける
    for (let i = 0; i < 120 && met < 3; i++) {
      const rb = env.store.rank(b.account.id);
      if (rb) env.store.putRank({ ...rb, rating: ratingA });
      const x = call('POST', '/ranked/play', b.token, { build: mine }).body as RankedResult;
      if (x.opp.npc) continue;
      met++;
      expect(x.opp.card.name).toBe('あ');
      // 守った あ のレートは、い の結果の裏返しで、半分の大きさ（K = 16）だけ動く
      const now = env.store.rank(a.account.id)!.rating;
      const want = eloDelta(ratingA, x.before, x.win === 1 ? 1 : x.win === 0 ? 0 : 0.5, RANK_K_DEFENSE);
      expect(now - ratingA).toBe(want);
      expect(Math.abs(now - ratingA)).toBeLessThanOrEqual(RANK_K_DEFENSE);
      sum += want;
      if (x.win === 1) won++;
      if (x.win === 0) lost++;
      ratingA = now;
    }
    expect(met).toBeGreaterThan(0);
    // 留守のあいだの結果が貯まっていて、あ が次に自分で対戦すると消える
    const home = call('GET', '/ranked', a.token).body as Home & { away: unknown };
    expect(home.away).toEqual({ wins: won, losses: lost, delta: sum });
    call('POST', '/ranked/play', a.token, { build: DEFAULT_BUILD });
    expect((call('GET', '/ranked', a.token).body as { away: unknown }).away).toBeNull();
    // NPC が相手のときは、NPC のレートは決まった値のまま（成績の表に載らない）
    expect((call('GET', '/ranked', b.token).body as Home).top.length).toBe(2);
  });

  it('続けて同じ相手は出ない。戦績の記録に ranked として残る', () => {
    const { env, call, login } = setup();
    const a = login('あ');
    let last = '';
    for (let i = 0; i < 8; i++) {
      const x = call('POST', '/ranked/play', a.token, { build: DEFAULT_BUILD }).body as RankedResult;
      expect(x.opp.card.owner).not.toBe(last);
      last = x.opp.card.owner;
    }
    const logs = env.store.battles();
    expect(logs.length).toBe(8);
    expect(logs.every((l) => l.mode === 'ranked')).toBe(true);
  });

  it('ログインしていない・構成が正しくない・持っていない物を使っている試合は断る（レートは動かない）', () => {
    const { env, call, login } = setup();
    const a = login('あ');
    expect(call('POST', '/ranked/play', undefined, { build: DEFAULT_BUILD }).status).toBe(401);
    expect(call('POST', '/ranked/play', a.token, { build: { ...DEFAULT_BUILD, main: 'nope' } }).status).toBe(400);
    // 最初の持ち物にない主武器
    expect(call('POST', '/ranked/play', a.token, { build: { ...DEFAULT_BUILD, main: 'cannon' } }).status).toBe(400);
    // 持っていない特殊チップ
    expect(call('POST', '/ranked/play', a.token, { build: { ...DEFAULT_BUILD, special: 'keen' } }).status).toBe(400);
    // 最初から持っている特殊チップ（底力）は使える
    expect(call('POST', '/ranked/play', a.token, { build: { ...DEFAULT_BUILD, special: 'guts' } }).status).toBe(200);
    expect(
      env.store.rank(a.account.id)!.wins + env.store.rank(a.account.id)!.losses + env.store.rank(a.account.id)!.draws,
    ).toBe(1);
  });

  it('特殊チップの副はサーバーが引く。引いた副を付けた構成だけが通る', () => {
    const { call, login } = setup();
    const a = login('あ');
    // 持っていない特殊チップの副は引けない。最初から持っている底力も、引くにはコインが要る（最初の 1 回も無料にしない）
    expect(call('POST', '/special-roll', a.token, { key: 'keen' }).status).toBe(409);
    const r = call('POST', '/special-roll', a.token, { key: 'guts' });
    expect(r.status).toBe(200);
    const { sub, save } = r.body as {
      sub: string;
      save: { wallet: { money: number; spSubs: Record<string, string> } };
    };
    expect(save.wallet.spSubs).toEqual({ guts: sub });
    const other = ['brace', 'opening', 'flow'].find((k) => k !== sub)!;
    expect(
      call('POST', '/ranked/play', a.token, { build: { ...DEFAULT_BUILD, special: 'guts', specialSub: other } }).status,
    ).toBe(400);
    expect(
      call('POST', '/ranked/play', a.token, { build: { ...DEFAULT_BUILD, special: 'guts', specialSub: sub } }).status,
    ).toBe(200);
  });
});
