// 手元で動かす: npm run server（PORT・SCHEDULE_MS・DB・SNAPSHOT_DIR で変えられる。DB はファイルの場所、既定 data/toybot.db、:memory: でメモリ）
// SNAPSHOT_DIR（既定 data/snapshots）には1日1回 DB の写しを置く（解析用、ADR-136。開き方は packages/server/README.md）
import { randomBytes, randomInt } from 'node:crypto';
import { startHttp } from './http';
import { scheduleMatch, settleDue } from './matches';
import { runRankRound } from './rank-round';
import { runCups } from './cup';
import { RANKED } from '@toybot/data';
import { nextRoundAt } from '@toybot/economy';
import { existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { SqliteStore } from './sqlite-store';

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
startHttp(env, port);

// 決まった間隔で試合を組み、締め切りを過ぎたものを片づける
setInterval(() => {
  const now = Date.now();
  store.transaction(() => settleDue(store, now));
  try {
    store.transaction(() => scheduleMatch(store, `m${now.toString(36)}`, now >>> 0, now + every));
  } catch {
    // ゴーストが2台そろうまで待つ
  }
}, every);
// ランクマッチと世界大会（ADR-183）: 決まった間隔の区切りごとに、エントリー中の人どうしで試合を組み（シーズンの締めも）、
// 締め切りを過ぎた大会を1回戦ずつ進める（大会の回戦の間隔はランクマッチと同じ15分）
function rankRound() {
  const now = Date.now();
  try {
    const n = store.transaction(() => runRankRound(store, now, randomInt(0, 2 ** 32 - 1)).length);
    if (n) console.log(`ランクマッチ: ${n} 試合`);
    store.transaction(() => runCups(store, now, randomInt(0, 2 ** 32 - 1)));
  } catch (e) {
    console.error('ランクマッチ・世界大会の計算に失敗', e);
  }
  setTimeout(rankRound, nextRoundAt(RANKED.roundMinutes, Date.now()) - Date.now() + 1000);
}
setTimeout(rankRound, nextRoundAt(RANKED.roundMinutes, Date.now()) - Date.now() + 1000);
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
