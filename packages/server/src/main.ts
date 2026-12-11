// 手元で動かす: npm run server（PORT・SCHEDULE_MS・DB・SNAPSHOT_DIR で変えられる。DB はファイルの場所、既定 data/toybot.db、:memory: でメモリ）
// SNAPSHOT_DIR（既定 data/snapshots）には1日1回 DB の写しを置く（解析用、ADR-136。開き方は packages/server/README.md）
import { randomBytes, randomInt } from 'node:crypto';
import { startHttp } from './http';
import { scheduleMatch, settleDue } from './matches';
import { grantPredictTitles } from './predict-week';
import { closeRankSeasons } from './rank-season';
import { runCupRound } from './cup-round';
import { CUP } from '@toybot/data';
import { nextRoundAt } from '@toybot/economy';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SqliteStore } from './sqlite-store';
import { startSimPool } from './sim-pool';
import { withSims } from './sim-runner';

const port = Number(process.env.PORT ?? 8787);
const every = Number(process.env.SCHEDULE_MS ?? 5 * 60_000);
const db = process.env.DB ?? 'data/toybot.db';
if (db !== ':memory:') mkdirSync(dirname(db), { recursive: true });
const store = new SqliteStore(db);
const env = {
  store,
  now: () => Date.now(),
  makeToken: () => randomBytes(18).toString('base64url'),
  rand: () => randomInt(0, 2 ** 32 - 1),
  dev: true,
};
// 試合の計算は別のスレッドで（ADR-233）。SIM_THREADS で数を変えられる（0 でその場で計算）
const threads = process.env.SIM_THREADS === undefined ? undefined : Number(process.env.SIM_THREADS);
const pool = threads === 0 ? undefined : startSimPool(threads);
startHttp(env, port, pool?.batch);

// 決まった間隔で試合を組み、締め切りを過ぎたものを片づける
setInterval(() => {
  const now = Date.now();
  store.transaction(() => settleDue(store, now));
  store.transaction(() => grantPredictTitles(store, now));
  store.transaction(() => closeRankSeasons(store, now));
  try {
    store.transaction(() => scheduleMatch(store, `m${now.toString(36)}`, now >>> 0, now + every));
  } catch {
    // ゴーストが2台そろうまで待つ
  }
}, every);
// 世界大会（ADR-183）: 決まった間隔の区切りごとに、エントリー中の人どうしで試合を組む（開催の回の締めと報酬も）
async function cupRound() {
  const now = Date.now();
  const seed = randomInt(0, 2 ** 32 - 1);
  const run = () => store.transaction(() => runCupRound(store, now, seed).length);
  try {
    const n = pool ? await withSims(pool.batch, run) : run();
    if (n) console.log(`世界大会: ${n} 試合`);
  } catch (e) {
    console.error('世界大会の組み合わせに失敗', e);
  }
  setTimeout(cupRound, nextRoundAt(CUP.roundMinutes, Date.now()) - Date.now() + 1000);
}
setTimeout(cupRound, nextRoundAt(CUP.roundMinutes, Date.now()) - Date.now() + 1000);
// 1日に1回、解析用の写しを置く（ADR-136）。写しはどれも全期間の戦績を持つので、ファイルは新しい7日分だけ残す
const snapDir = process.env.SNAPSHOT_DIR ?? 'data/snapshots';
const SNAP_KEEP = 7;
function daily() {
  if (db === ':memory:') return;
  mkdirSync(snapDir, { recursive: true });
  const file = join(snapDir, `toybot-${new Date().toISOString().slice(0, 10)}.db`);
  if (!existsSync(file)) store.snapshot(file);
  const old = readdirSync(snapDir)
    .filter((f) => /^toybot-\d{4}-\d{2}-\d{2}\.db$/.test(f))
    .sort()
    .slice(0, -SNAP_KEEP);
  for (const f of old) rmSync(join(snapDir, f));
}
daily();
setInterval(daily, 86_400_000);
console.log(`toybot server http://localhost:${port}（試合は ${every / 1000} 秒ごと、保存先 ${db}）`);
