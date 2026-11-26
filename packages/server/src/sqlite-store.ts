// SQLite の保存先（ADR-093: 置き場所の VM では Node＋SQLite）。Node 22 の node:sqlite を使う
// 中身は JSON で持ち、引く鍵だけを列にする（形を変えても表を作り直さずに済む）
import { DatabaseSync } from 'node:sqlite';
import type { SoloState } from '@toybot/economy';
import type { Account, Ghost, Match, Store, Ticket } from './store';

const SCHEMA = `
create table if not exists accounts (
  n integer primary key autoincrement,
  id text unique not null,
  token text unique not null,
  name text not null,
  save text not null
);
create table if not exists tickets (
  n integer primary key autoincrement,
  id text unique not null,
  account text not null,
  seed integer not null,
  drop_seed integer not null,
  used integer not null default 0
);
create index if not exists tickets_account on tickets(account, used, n);
create table if not exists ghosts (owner text primary key, body text not null);
create table if not exists matches (id text primary key, closes_at integer not null, body text not null);
`;

type Row = Record<string, unknown>;

export class SqliteStore implements Store {
  private db: DatabaseSync;
  private depth = 0;

  /** path は保存するファイル（':memory:' でメモリ） */
  constructor(path: string) {
    this.db = new DatabaseSync(path);
    this.db.exec('pragma journal_mode = wal; pragma foreign_keys = on;');
    this.db.exec(SCHEMA);
  }

  close(): void {
    this.db.close();
  }

  transaction<T>(fn: () => T): T {
    if (this.depth > 0) return fn();
    this.db.exec('begin immediate');
    this.depth++;
    try {
      const r = fn();
      this.db.exec('commit');
      return r;
    } catch (e) {
      this.db.exec('rollback');
      throw e;
    } finally {
      this.depth--;
    }
  }

  private one(sql: string, ...args: (string | number)[]): Row | undefined {
    return this.db.prepare(sql).get(...args) as Row | undefined;
  }
  private all(sql: string, ...args: (string | number)[]): Row[] {
    return this.db.prepare(sql).all(...args) as Row[];
  }
  private run(sql: string, ...args: (string | number)[]): void {
    this.db.prepare(sql).run(...args);
  }

  private account(r: Row | undefined): Account | undefined {
    return r && { id: String(r.id), name: String(r.name), save: JSON.parse(String(r.save)) as SoloState };
  }
  accountByToken(token: string) {
    return this.account(this.one('select * from accounts where token = ?', token));
  }
  accountById(id: string) {
    return this.account(this.one('select * from accounts where id = ?', id));
  }
  createAccount(name: string, token: string, save: SoloState): Account {
    return this.transaction(() => {
      const r = this.one('select coalesce(max(n), 0) + 1 as n from accounts')!;
      const id = `u${Number(r.n)}`;
      this.run(
        'insert into accounts (id, token, name, save) values (?, ?, ?, ?)',
        id,
        token,
        name,
        JSON.stringify(save),
      );
      return { id, name, save: structuredClone(save) };
    });
  }
  setSave(id: string, save: SoloState) {
    this.run('update accounts set save = ? where id = ?', JSON.stringify(save), id);
  }

  private ticketOf(r: Row | undefined): Ticket | undefined {
    return (
      r && {
        id: String(r.id),
        account: String(r.account),
        seed: Number(r.seed),
        dropSeed: Number(r.drop_seed),
        used: Number(r.used) === 1,
      }
    );
  }
  putTicket(t: Ticket) {
    this.run(
      `insert into tickets (id, account, seed, drop_seed, used) values (?, ?, ?, ?, ?)
       on conflict(id) do update set used = excluded.used`,
      t.id,
      t.account,
      t.seed,
      t.dropSeed,
      t.used ? 1 : 0,
    );
  }
  ticket(id: string) {
    return this.ticketOf(this.one('select * from tickets where id = ?', id));
  }
  tickets(account: string) {
    return this.all('select * from tickets where account = ? order by n', account).map((r) => this.ticketOf(r)!);
  }

  putGhost(g: Ghost) {
    this.run(
      'insert into ghosts (owner, body) values (?, ?) on conflict(owner) do update set body = excluded.body',
      g.owner,
      JSON.stringify(g),
    );
  }
  ghost(owner: string) {
    const r = this.one('select body from ghosts where owner = ?', owner);
    return r && (JSON.parse(String(r.body)) as Ghost);
  }
  ghosts() {
    return this.all('select body from ghosts order by owner').map((r) => JSON.parse(String(r.body)) as Ghost);
  }

  putMatch(m: Match) {
    this.run(
      'insert into matches (id, closes_at, body) values (?, ?, ?) on conflict(id) do update set body = excluded.body',
      m.id,
      m.closesAt,
      JSON.stringify(m),
    );
  }
  match(id: string) {
    const r = this.one('select body from matches where id = ?', id);
    return r && (JSON.parse(String(r.body)) as Match);
  }
  matches() {
    return this.all('select body from matches order by closes_at').map((r) => JSON.parse(String(r.body)) as Match);
  }
}
