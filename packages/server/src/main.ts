// 手元で動かす: npm run server（PORT・SCHEDULE_MS・DB で変えられる。DB はファイルの場所、既定 data/toybot.db、:memory: でメモリ）
import { randomBytes, randomInt } from 'node:crypto';
import { startHttp } from './http';
import { scheduleMatch, settleDue } from './matches';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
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
console.log(`toybot server http://localhost:${port}（試合は ${every / 1000} 秒ごと、保存先 ${db}）`);
