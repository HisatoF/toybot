// SQLite の保存先（ADR-093: 置き場所の VM では Node＋SQLite）。Node 22 の node:sqlite を使う
// 中身は JSON で持ち、引く鍵だけを列にする（形を変えても表を作り直さずに済む）
import { DatabaseSync } from 'node:sqlite';
import type { SoloState } from '@toybot/economy';
import { buildKeys, type BattleLog, type BuildKey, type BuildKeyKind } from '@toybot/record';
import type { Build } from '@toybot/types';
import { throwIfMissing } from './sim-runner';
import type { Account, DailyRow, Ghost, Match, Rank, CupBout, CupRank, CupResult, Store, Ticket } from './store';

const SCHEMA = `
create table if not exists accounts (
  n integer primary key autoincrement,
  id text unique not null,
  token text unique not null,
  name text not null,
  save text not null
);
-- Steam のログイン（ADR-092）: SteamID とアカウントの対応。accounts は作り直さずに足す
create table if not exists steam_ids (steam_id text primary key, account text unique not null);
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
create table if not exists ranks (account text primary key, rating integer not null, body text not null);
create index if not exists ranks_rating on ranks(rating);
-- 世界大会（ADR-183）: 成績（エントリーを含む）・試合（引く鍵は両側の持ち主と時刻だけ）・締めた回の結果
create table if not exists cup_ranks (account text primary key, body text not null);
create table if not exists cup_bouts (
  n integer primary key autoincrement,
  id text unique not null,
  at integer not null,
  owner_a text not null,
  owner_b text not null,
  body text not null
);
create index if not exists cup_bouts_a on cup_bouts(owner_a, n);
create index if not exists cup_bouts_b on cup_bouts(owner_b, n);
create table if not exists cup_results (id integer primary key, body text not null);
-- 戦績の記録（ADR-133）。構成は見た目を外してハッシュで1回だけ、試合は入力＋結果の要約だけ
create table if not exists builds (hash text primary key, body text not null);
create table if not exists build_keys (
  hash text not null references builds(hash) on delete cascade,
  kind text not null,
  key text not null,
  primary key (hash, kind, key)
) without rowid;
create index if not exists build_keys_key on build_keys(kind, key);
create table if not exists battles (
  n integer primary key autoincrement,
  id text unique not null,
  at integer not null,
  lag_ms integer,
  offline integer not null,
  mode text not null,
  engine text not null,
  stage text not null,
  seed integer not null,
  build_a text not null,
  build_b text not null,
  owner_a text not null,
  owner_b text not null,
  league integer,
  win integer not null,
  ko integer not null,
  t real not null,
  sides text not null
);
create index if not exists battles_engine on battles(engine, mode, at);
create index if not exists battles_owner on battles(owner_a);
-- 日ごとの集計（プレイヤー側だけ、消さない）。長い期間の移り変わりを速く引くため
create table if not exists daily_stats (
  day text not null,
  engine text not null,
  mode text not null,
  offline integer not null,
  league integer not null,
  kind text not null,
  key text not null,
  games integer not null,
  wins integer not null,
  draws integer not null,
  ko_wins integer not null,
  dealt real not null,
  taken real not null,
  time real not null,
  primary key (day, engine, mode, offline, league, kind, key)
) without rowid;
create index if not exists daily_stats_key on daily_stats(kind, key, day);
-- 解析用のビュー（ADR-136）。Datasette などで写しを開いたとき、絞り込みだけで集計できる形
-- battle_sides: 試合 × 左右で1行（won = その側が勝ったか、npc = NPC の側か）
create view if not exists battle_sides as
  select b.id, b.at, b.mode, b.offline, b.engine, b.stage, b.league, 0 as side,
    b.build_a as build, b.owner_a as owner, b.owner_a like 'npc:%' as npc,
    b.build_b as opp_build, b.owner_b as opp_owner,
    b.win = 0 as won, b.win = -1 as draw, b.ko, b.t,
    json_extract(b.sides, '$[0].dealt') as dealt, json_extract(b.sides, '$[0].taken') as taken,
    json_extract(b.sides, '$[0].shots') as shots, json_extract(b.sides, '$[0].hits') as hits,
    json_extract(b.sides, '$[0].reads') as reads
  from battles b
  union all
  select b.id, b.at, b.mode, b.offline, b.engine, b.stage, b.league, 1 as side,
    b.build_b as build, b.owner_b as owner, b.owner_b like 'npc:%' as npc,
    b.build_a as opp_build, b.owner_a as opp_owner,
    b.win = 1 as won, b.win = -1 as draw, b.ko, b.t,
    json_extract(b.sides, '$[1].dealt') as dealt, json_extract(b.sides, '$[1].taken') as taken,
    json_extract(b.sides, '$[1].shots') as shots, json_extract(b.sides, '$[1].hits') as hits,
    json_extract(b.sides, '$[1].reads') as reads
  from battles b;
-- battle_parts: 試合 × 左右 × 構成の索引（パーツ・大きさ・チップ・癖・エンチャント）で1行
create view if not exists battle_parts as
  select s.*, k.kind, k.key from battle_sides s join build_keys k on k.hash = s.build;
-- part_stats: プレイヤー側（NPC を除く）の、版 × 遊び方 × オフラインか × 索引ごとの試合数と勝率
create view if not exists part_stats as
  select engine, mode, offline, kind, key, count(*) as games, sum(won) as wins,
    round(1.0 * sum(won) / count(*), 3) as win_rate, count(distinct owner) as players,
    round(avg(dealt), 1) as avg_dealt, round(avg(taken), 1) as avg_taken,
    round(1.0 * sum(won and ko) / max(sum(won), 1), 3) as ko_win_rate
  from battle_parts where not npc group by engine, mode, offline, kind, key;
-- part_daily: 日ごとの集計に勝率などを足したもの。key で絞って day で並べると移り変わりが見える
create view if not exists part_daily as
  select day, engine, mode, offline, league, kind, key, games, wins,
    round(1.0 * wins / games, 3) as win_rate, round(1.0 * ko_wins / max(wins, 1), 3) as ko_win_rate,
    round(dealt / games, 1) as avg_dealt, round(taken / games, 1) as avg_taken, round(time / games, 1) as avg_time
  from daily_stats;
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
      // 計算待ちの試合が残っていれば書き込みを残さない（やり直しで書く、ADR-233）
      throwIfMissing();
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
  private run(sql: string, ...args: (string | number | null)[]): number {
    return Number(this.db.prepare(sql).run(...args).changes);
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
  /** VM 内のコマンド専用。名前では検索せず、Steam とも独立した 1 件の対応で本人を識別する。 */
  ownerSession(token: string, initial: SoloState): void {
    this.transaction(() => {
      this.db.exec(
        'create table if not exists owner_account (slot integer primary key check(slot=1), account text unique not null references accounts(id))',
      );
      const row = this.one('select account from owner_account where slot=1');
      if (row) this.setToken(String(row.account), token);
      else {
        const account = this.createAccount('player', token, initial);
        this.run('insert into owner_account values (1, ?)', account.id);
      }
    });
  }
  accountBySteam(steamId: string) {
    const r = this.one('select account from steam_ids where steam_id = ?', steamId);
    return r ? this.accountById(String(r.account)) : undefined;
  }
  linkSteam(id: string, steamId: string) {
    this.run('insert into steam_ids (steam_id, account) values (?, ?)', steamId, id);
  }
  setToken(id: string, token: string) {
    this.run('update accounts set token = ? where id = ?', token, id);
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

  putRank(r: Rank) {
    this.run(
      `insert into ranks (account, rating, body) values (?, ?, ?)
       on conflict(account) do update set rating = excluded.rating, body = excluded.body`,
      r.account,
      r.rating,
      JSON.stringify(r),
    );
  }
  rank(account: string) {
    const r = this.one('select body from ranks where account = ?', account);
    return r && (JSON.parse(String(r.body)) as Rank);
  }
  ranks() {
    return this.all('select body from ranks order by rating desc, account').map(
      (r) => JSON.parse(String(r.body)) as Rank,
    );
  }

  putBout(b: CupBout) {
    this.run(
      `insert into cup_bouts (id, at, owner_a, owner_b, body) values (?, ?, ?, ?, ?)
       on conflict(id) do update set body = excluded.body`,
      b.id,
      b.at,
      b.owners[0],
      b.owners[1],
      JSON.stringify(b),
    );
  }
  bout(id: string) {
    const r = this.one('select body from cup_bouts where id = ?', id);
    return r && (JSON.parse(String(r.body)) as CupBout);
  }
  bouts(account: string, limit: number) {
    return this.all(
      'select body from cup_bouts where owner_a = ? or owner_b = ? order by n desc limit ?',
      account,
      account,
      limit,
    ).map((r) => JSON.parse(String(r.body)) as CupBout);
  }
  putCupResult(x: CupResult) {
    this.run(
      'insert into cup_results (id, body) values (?, ?) on conflict(id) do update set body = excluded.body',
      x.id,
      JSON.stringify(x),
    );
  }
  cupResult(id: number) {
    const r = this.one('select body from cup_results where id = ?', id);
    return r && (JSON.parse(String(r.body)) as CupResult);
  }
  putCupRank(r: CupRank) {
    this.run(
      'insert into cup_ranks (account, body) values (?, ?) on conflict(account) do update set body = excluded.body',
      r.account,
      JSON.stringify(r),
    );
  }
  cupRank(account: string) {
    const r = this.one('select body from cup_ranks where account = ?', account);
    return r && (JSON.parse(String(r.body)) as CupRank);
  }
  cupRanks() {
    return this.all('select body from cup_ranks order by account').map((r) => JSON.parse(String(r.body)) as CupRank);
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

  putBuild(hash: string, b: Build) {
    this.transaction(() => {
      if (
        !this.run('insert into builds (hash, body) values (?, ?) on conflict(hash) do nothing', hash, JSON.stringify(b))
      )
        return;
      for (const k of buildKeys(b))
        this.run('insert or ignore into build_keys (hash, kind, key) values (?, ?, ?)', hash, k.kind, k.key);
    });
  }
  build(hash: string) {
    const r = this.one('select body from builds where hash = ?', hash);
    return r && (JSON.parse(String(r.body)) as Build);
  }
  buildKeys(hash: string): BuildKey[] {
    return this.all('select kind, key from build_keys where hash = ? order by kind, key', hash).map((r) => ({
      kind: String(r.kind) as BuildKeyKind,
      key: String(r.key),
    }));
  }
  putBattle(x: BattleLog) {
    return !!this.run(
      `insert into battles (id, at, lag_ms, offline, mode, engine, stage, seed, build_a, build_b, owner_a, owner_b,
         league, win, ko, t, sides) values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
       on conflict(id) do nothing`,
      x.id,
      x.at,
      x.lagMs,
      x.offline ? 1 : 0,
      x.mode,
      x.engineVersion,
      x.stage,
      x.seed,
      x.builds[0],
      x.builds[1],
      x.owners[0],
      x.owners[1],
      x.league,
      x.win,
      x.ko ? 1 : 0,
      x.t,
      JSON.stringify(x.sides),
    );
  }
  private battleOf(r: Row): BattleLog {
    return {
      id: String(r.id),
      at: Number(r.at),
      lagMs: r.lag_ms == null ? null : Number(r.lag_ms),
      offline: Number(r.offline) === 1,
      mode: String(r.mode) as BattleLog['mode'],
      engineVersion: String(r.engine),
      stage: String(r.stage),
      seed: Number(r.seed),
      builds: [String(r.build_a), String(r.build_b)],
      owners: [String(r.owner_a), String(r.owner_b)],
      league: r.league == null ? null : Number(r.league),
      win: Number(r.win) as BattleLog['win'],
      ko: Number(r.ko) === 1,
      t: Number(r.t),
      sides: JSON.parse(String(r.sides)) as BattleLog['sides'],
    };
  }
  battles(version?: string) {
    const rows =
      version === undefined
        ? this.all('select * from battles order by n')
        : this.all('select * from battles where engine = ? order by n', version);
    return rows.map((r) => this.battleOf(r));
  }
  addDaily(rows: DailyRow[]) {
    this.transaction(() => {
      for (const r of rows)
        this.run(
          `insert into daily_stats (day, engine, mode, offline, league, kind, key, games, wins, draws, ko_wins, dealt, taken, time)
           values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
           on conflict (day, engine, mode, offline, league, kind, key) do update set
             games = games + excluded.games, wins = wins + excluded.wins, draws = draws + excluded.draws,
             ko_wins = ko_wins + excluded.ko_wins, dealt = dealt + excluded.dealt, taken = taken + excluded.taken,
             time = time + excluded.time`,
          r.day,
          r.engineVersion,
          r.mode,
          r.offline ? 1 : 0,
          r.league,
          r.kind,
          r.key,
          r.games,
          r.wins,
          r.draws,
          r.koWins,
          r.dealt,
          r.taken,
          r.time,
        );
    });
  }
  daily(): DailyRow[] {
    return this.all('select * from daily_stats order by day, engine, mode, offline, league, kind, key').map((r) => ({
      day: String(r.day),
      engineVersion: String(r.engine),
      mode: String(r.mode),
      offline: Number(r.offline) === 1,
      league: Number(r.league),
      kind: String(r.kind),
      key: String(r.key),
      games: Number(r.games),
      wins: Number(r.wins),
      draws: Number(r.draws),
      koWins: Number(r.ko_wins),
      dealt: Number(r.dealt),
      taken: Number(r.taken),
      time: Number(r.time),
    }));
  }

  /** 動かしたまま、その時点の写しをファイルに書く（解析用、ADR-136）。path に同名のファイルがあると失敗する */
  snapshot(path: string): void {
    this.db.prepare('vacuum into ?').run(path);
  }
}
