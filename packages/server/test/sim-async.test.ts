// 試合の計算を別のスレッドに出す作り（ADR-233）が、その場で計算するのと同じ結果になるか
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { createRecord, encodeRecord } from '@toybot/record';
import { describe, expect, it } from 'vitest';
import { handle, handleAsync, runCupRound, withSims, type ApiEnv, type SimBatch } from '../src/index';
import { startSimPool } from '../src/sim-pool';
import { SqliteStore } from '../src/sqlite-store';

function env(): ApiEnv {
  let n = 0,
    r = 7;
  return {
    store: new SqliteStore(':memory:'),
    now: () => 1_000_000 + n,
    makeToken: () => `k${++n}`,
    rand: () => (r = (Math.imul(r, 1664525) + 1013904223) >>> 0),
    dev: true,
  };
}

/** その場で計算する batch。呼ばれた件数を数える */
function counting() {
  const calls: number[] = [];
  const batch: SimBatch = async (inputs) => (calls.push(inputs.length), inputs.map((x) => sim(GAME_DATA, ...x)));
  return { batch, calls };
}

/** ログイン→券→1試合の提出→ランクマッチ1試合。同期か非同期かを選んで流す */
async function flow(async: SimBatch | null) {
  const e = env();
  const call = (method: string, path: string, token?: string, body?: unknown) => {
    const q = { method, path, token, body: body === undefined ? undefined : JSON.parse(JSON.stringify(body)) };
    return async ? handleAsync(e, q, async) : Promise.resolve(handle(e, q));
  };
  const { token } = (await call('POST', '/login', undefined, { name: 'あ' })).body as { token: string };
  const t = ((await call('POST', '/tickets', token)).body as { id: string; seed: number }[])[0]!;
  const opp = NPCS.find((x) => x.name === LEAGUES[0]!.npcs[0])!;
  const input = { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage: 'open', seed: t.seed };
  const rec = createRecord(input, sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', t.seed, false));
  const solo = await call('POST', '/solo', token, { ticket: t.id, kind: 'league', record: encodeRecord(rec) });
  const ranked = await call('POST', '/ranked/play', token, { build: DEFAULT_BUILD });
  // 間違った記録は断られ、券は使い切る（断るときの書き込みも、計算を待ってから1回だけ残る）
  const t2 = ((await call('POST', '/tickets', token)).body as { id: string; seed: number }[])[0]!;
  const bad = createRecord({ ...input, seed: t2.seed }, { ...rec.result, win: rec.result.win === 0 ? 1 : 0 } as never);
  const reject = await call('POST', '/solo', token, { ticket: t2.id, kind: 'league', record: encodeRecord(bad) });
  const reuse = await call('POST', '/solo', token, { ticket: t2.id, kind: 'league', record: encodeRecord(rec) });
  const me = await call('GET', '/me', token);
  return { solo, ranked, reject, reuse, me };
}

describe('試合の計算を受付から外す（ADR-233）', () => {
  it('非同期で計算しても、その場で計算したのと同じ答えになる', async () => {
    const { batch, calls } = counting();
    const a = await flow(null);
    const b = await flow(batch);
    expect(b).toEqual(a);
    expect(a.solo.status).toBe(200);
    expect(a.ranked.status).toBe(200);
    expect(a.reject.status).toBeGreaterThanOrEqual(400);
    expect(a.reuse.status).toBeGreaterThanOrEqual(400);
    // 試合の提出・ランクマッチ（再生用と記録用）・断る提出で計算を外に出した
    expect(calls.length).toBeGreaterThanOrEqual(3);
  });

  it('世界大会の1回ぶんを、まとめて外で計算しても同じ組み合わせと結果になる', async () => {
    const run = async (batch: SimBatch | null) => {
      const e = env();
      for (let i = 0; i < 6; i++) {
        const { token } = handle(e, { method: 'POST', path: '/login', body: { name: `p${i}` } }).body as {
          token: string;
        };
        handle(e, { method: 'POST', path: '/cup/entry', token, body: { build: { ...DEFAULT_BUILD, name: `p${i}` } } });
      }
      const go = () => e.store.transaction(() => runCupRound(e.store, 2_000_000_000_000, 42));
      return batch ? withSims(batch, go) : go();
    };
    const { batch, calls } = counting();
    expect(await run(batch)).toEqual(await run(null));
    const b = await run(null);
    expect(b.length).toBeGreaterThan(1);
    expect(calls).toEqual([b.length]);
  });

  it('別のスレッドの計算はその場の計算と同じ', async () => {
    const pool = startSimPool(2);
    try {
      const inputs: Parameters<SimBatch>[0] = NPCS.slice(0, 3).map((b, i) => [b, NPCS[i + 3]!, 'town', 100 + i, false]);
      // 空、1 件、スレッド数で割り切れない件数を同じプールに渡しても、入力順に戻る。
      expect(await pool.batch([])).toEqual([]);
      const [many, one] = await Promise.all([pool.batch(inputs), pool.batch(inputs.slice(1, 2))]);
      expect(many).toEqual(inputs.map((x) => sim(GAME_DATA, ...x)));
      expect(one).toEqual([many[1]]);
    } finally {
      await pool.close();
    }
  });
});
