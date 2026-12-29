// SSH で入れる運営者の本体からだけ呼ぶ。HTTP の窓口には登録しない（ADR-318）。
import { randomBytes } from 'node:crypto';
import { existsSync } from 'node:fs';
import { startSave } from './accounts';
import { SqliteStore } from './sqlite-store';

const db = process.env.DB;
if (!db || !existsSync(db) || process.stdout.isTTY) throw new Error('本番の DB と専用ランチャーが必要です');
const store = new SqliteStore(db);
try {
  const token = randomBytes(32).toString('base64url');
  store.ownerSession(token, startSave());
  process.stdout.write(token);
} finally {
  store.close();
}
