import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { buildHash, createRecord, encodeRecord, type BattleLog } from '@toybot/record';
import { describe, expect, it } from 'vitest';
import {
  devLogin,
  handle,
  issueTickets,
  logBattle,
  MemoryStore,
  registerGhost,
  scheduleMatch,
  settleMatch,
  submitSolo,
  type Store,
} from '../src/index';
import { SqliteStore } from '../src/sqlite-store';

const opp = NPCS.find((x) => x.name === LEAGUES[0]!.npcs[0])!;
const DAY = 86_400_000;

function playFirst(store: Store) {
  let n = 0;
  const { account } = devLogin(store, 'あ', () => `tok${++n}`);
  const [t] = issueTickets(
    store,
    account.id,
    () => (++n * 2654435761) >>> 0,
    () => `t${++n}`,
  );
  const input = { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage: 'open', seed: t!.seed };
  const rec = createRecord(input, sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', t!.seed, false));
  submitSolo(store, account.id, t!.id, rec, 'league', { now: 123, lagMs: 5, offline: false });
  return { me: account.id, ticket: t!, rec };
}

describe('戦績の記録（ADR-133）', () => {
  for (const [name, make] of [
    ['メモリ', () => new MemoryStore()],
    ['SQLite', () => new SqliteStore(':memory:')],
  ] as const) {
    it(`${name}: 一人遊びの試合を入力＋要約で残し、構成は1回だけ保存する`, () => {
      const store: Store = make();
      const { me, ticket, rec } = playFirst(store);
      const [log] = store.battles();
      expect(log).toMatchObject({
        id: ticket.id,
        at: 123,
        lagMs: 5,
        offline: false,
        mode: 'league',
        engineVersion: ENGINE_VERSION,
        stage: 'open',
        seed: ticket.seed,
        owners: [me, `npc:${opp.name}`],
        league: 0,
        win: rec.result.win,
        ko: rec.result.ko,
      });
      expect(log!.builds).toEqual([buildHash(DEFAULT_BUILD), buildHash(opp)]);
      // 構成は見た目を外して戻せる。再計算すると同じ結果になる
      const a = store.build(log!.builds[0])!;
      expect(sim(GAME_DATA, a, store.build(log!.builds[1])!, 'open', log!.seed, false).win).toBe(log!.win);
      expect(store.buildKeys(log!.builds[0]).map((k) => k.key)).toContain('main.blaster');
      const run = sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', ticket.seed, false);
      expect(log!.sides[0].hits).toBe(run.M[0]!.hits);
      expect(log!.sides[0].fired.mv).toEqual(run.M[0]!.fired.mv);
    });

    it(`${name}: 賭け試合の確定も両側の持ち主つきで残す`, () => {
      const store: Store = make();
      let n = 0;
      const a = devLogin(store, 'あ', () => `a${++n}`).account.id;
      const b = devLogin(store, 'い', () => `b${++n}`).account.id;
      registerGhost(store, a, DEFAULT_BUILD);
      registerGhost(store, b, opp);
      scheduleMatch(store, 'm1', 7, 100);
      settleMatch(store, 'm1', 100);
      const [log] = store.battles();
      expect(log).toMatchObject({ id: 'm1', mode: 'bet', at: 100, league: null, offline: false });
      expect([...log!.owners].sort()).toEqual([a, b].sort());
    });

    it(`${name}: 日ごとの集計に足し込み、古い日の試合も消さない。同じ試合を2度書いても数えない`, () => {
      const store: Store = make();
      const { rec } = playFirst(store);
      const run = sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', rec.input.seed, false);
      const put = (id: string, v: string, at: number) =>
        logBattle(store, {
          id,
          at,
          mode: 'free',
          engineVersion: v,
          stage: 'open',
          seed: 1,
          builds: [DEFAULT_BUILD, opp],
          owners: ['u9', 'npc:x'],
          run,
        });
      put('old', '0.1.0', 0);
      put('old2', '0.1.0', 1000);
      put('old2', '0.1.0', 1000);
      put('later', ENGINE_VERSION, 400 * DAY);
      expect(store.battles().map((x: BattleLog) => x.id)).toEqual(expect.arrayContaining(['old', 'old2', 'later']));
      expect(store.battles()).toHaveLength(4);
      const blaster = store.daily().filter((r) => r.key === 'main.blaster');
      const first = blaster.find((r) => r.day === '1970-01-01' && r.engineVersion === '0.1.0')!;
      expect(first).toMatchObject({ mode: 'free', offline: false, league: -1, kind: 'part', games: 2 });
      expect(first.wins).toBe(run.win === 0 ? 2 : 0);
      expect(blaster.some((r) => r.day === '1971-02-05')).toBe(true);
      // NPC の側（相手の構成）は集計しない
      const npcOnly = store.daily().filter((r) => r.key === `main.${opp.main}` && r.key !== 'main.blaster');
      expect(npcOnly).toHaveLength(0);
    });
  }

  it('API は遊んだ時刻と送った時刻の差でオフラインを見分ける', () => {
    const store = new MemoryStore();
    let n = 0;
    const env = { store, now: () => 9, makeToken: () => `k${++n}`, rand: () => (++n * 2654435761) >>> 0, dev: true };
    const call = (method: string, path: string, token?: string, body?: unknown) =>
      handle(env, { method, path, token, body });
    const { token } = call('POST', '/login', undefined, { name: 'あ' }).body as { token: string };
    const [t] = call('POST', '/tickets', token).body as { id: string; seed: number }[];
    const input = { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage: 'open', seed: t!.seed };
    const rec = createRecord(input, sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', t!.seed, false));
    const body = { ticket: t!.id, kind: 'free', record: encodeRecord(rec), playedAt: 1_000, sentAt: 1_000 + 3_600_000 };
    expect(call('POST', '/solo', token, body).status).toBe(200);
    expect(store.battles()[0]).toMatchObject({ at: 9, mode: 'free', offline: true, lagMs: 3_600_000 });
  });
});

describe('解析用のビューと写し（ADR-136）', () => {
  it('写しを開くと、パーツごとの勝率がビューから引ける', async () => {
    const { mkdtempSync, rmSync } = await import('node:fs');
    const { tmpdir } = await import('node:os');
    const { join } = await import('node:path');
    const { DatabaseSync } = await import('node:sqlite');
    const dir = mkdtempSync(join(tmpdir(), 'toybot-snap-'));
    try {
      const store = new SqliteStore(':memory:');
      const { rec } = playFirst(store);
      const file = join(dir, 'snap.db');
      store.snapshot(file);
      const db = new DatabaseSync(file, { readOnly: true });
      const sides = db.prepare('select side, npc, won from battle_sides order by side').all();
      expect(sides).toEqual([
        { side: 0, npc: 0, won: rec.result.win === 0 ? 1 : 0 },
        { side: 1, npc: 1, won: rec.result.win === 1 ? 1 : 0 },
      ]);
      const row = db
        .prepare("select games, wins, players from part_stats where kind = 'part' and key = 'main.blaster'")
        .get();
      expect(row).toEqual({ games: 1, wins: rec.result.win === 0 ? 1 : 0, players: 1 });
      // NPC の側は数えない
      const npcKeys = db.prepare('select count(*) as n from part_stats where key = ?').get(`main.${opp.main}`) as {
        n: number;
      };
      expect(npcKeys.n).toBe(opp.main === DEFAULT_BUILD.main ? 1 : 0);
      const daily = db.prepare("select games, wins from part_daily where key = 'main.blaster'").all();
      expect(daily).toEqual([{ games: 1, wins: rec.result.win === 0 ? 1 : 0 }]);
      db.close();
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
