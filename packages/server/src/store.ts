// 保存先の窓口。手元と自動テストでは MemoryStore、置き場所（VM）では SQLite に差し替える（ADR-093・124）
import type { SoloState } from '@toybot/economy';

export type { SoloState };
import type { Build, CupMedal, Prize, StageKey, Winner } from '@toybot/types';
import type { Loot } from '@toybot/economy';
import { buildKeys, type BattleLog, type BuildKey } from '@toybot/record';

export interface Account {
  id: string;
  name: string;
  /** 一人遊びと予想で共通の財布とリーグの進み。正はサーバーが持つ（ADR-125） */
  save: SoloState;
}

/** 試合券: 一人遊びの1試合に使う種。つながっている間に前もって受け取る（ADR-126） */
export interface Ticket {
  id: string;
  account: string;
  /** 試合のシード */
  seed: number;
  /** ドロップの抽選の種 */
  dropSeed: number;
  used: boolean;
}

/** 登録したゴースト（相手として出るマシン） */
export interface Ghost {
  owner: string;
  build: Build;
  wins: number;
  losses: number;
  /** 登録したエンジンの版。版が変わったら登録し直してもらう */
  engineVersion: string;
}

/**
 * ランクマッチの成績（レートと勝ち負け）。last は直前の相手（続けて同じ相手を出さない）。
 * away は、自分が挑んでいない間に、出してあるマシンが守った結果（次に自分で対戦するまで貯める。画面で「留守のあいだ」として出す）
 */
export interface Rank {
  account: string;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  last?: string;
  away?: { wins: number; losses: number; delta: number };
  /** その日にコインをもらった回数（ADR-221） */
  coinDay?: { day: number; n: number };
  /** 今の季節の成績（ADR-221）。季節が変わったら締めて勲章を渡す */
  season?: import('@toybot/economy').SeasonStat;
}

/**
 * 世界大会の成績（ADR-183）。cup はこの成績の開催の回（回が変わったら締めて、スコアは最初から）。
 * entry = エントリーしてある機体（出したときの構成を写して持つ。後でガレージを直しても試合は変わらない。次の回にもそのまま出る）
 */
export interface CupRank {
  account: string;
  cup: number;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  /** 直前の相手（続けて同じ相手と組まない） */
  last?: string;
  entry?: { build: Build; at: number; engineVersion: string };
  /** 試合の上限で組まれなかった回数（次の回で先に組む）。組まれたら 0 */
  waited?: number;
  /** 最後に成績を見た時刻（それより後の試合を「新しい」として出す） */
  seen?: number;
  /** 今日（日の番号）と、今日の試合数（日ごとの報酬に使う） */
  day?: number;
  dayGames?: number;
  /** もらった勲章（見た目だけ）と、まだ見ていない報酬の知らせ（日ごと・回の終わり） */
  medals?: { cup: number; place: number; medal: CupMedal }[];
  prizes?: CupPrizeNote[];
}
/** 届いた報酬の知らせ。kind = day（日ごと、id は日の番号）か cup（回の終わり、id は回） */
export interface CupPrizeNote {
  kind: 'day' | 'cup';
  id: number;
  place: number;
  players: number;
  prize: Prize;
  medal?: CupMedal;
  loot: Loot[];
}

/** 世界大会の1試合（サーバーが組んで計算した物） */
export interface CupBout {
  id: string;
  cup: number;
  at: number;
  owners: [string, string];
  names: [string, string];
  builds: [Build, Build];
  stage: StageKey;
  seed: number;
  engineVersion: string;
  win: Winner;
  t: number;
  ko: boolean;
  before: [number, number];
  after: [number, number];
}

/** 締めた回の結果（上位の並び） */
export interface CupResult {
  id: number;
  settledAt: number;
  players: number;
  top: { account: string; npcName?: string; name: string; rating: number; place: number; medal: CupMedal | null }[];
}

/** 予想（賭け）。side 0 = A が勝つ、1 = B が勝つ */
export interface Bet {
  account: string;
  side: 0 | 1;
  amount: number;
}

/** 時刻を決めて行う賭け試合（ADR-017）。登録したときの構成を写して持つので、後で直しても試合は変わらない */
export interface Match {
  id: string;
  owners: [string, string];
  builds: [Build, Build];
  stage: StageKey;
  seed: number;
  engineVersion: string;
  /** 予想の締め切り（ミリ秒）。過ぎたら試合を計算して配る */
  closesAt: number;
  bets: Bet[];
  result?: { win: Winner; t: number; ko: boolean };
  /** 配った額（アカウントごと） */
  payouts?: Record<string, number>;
}

/** 日ごとの集計の1行（ADR-133）。鍵は day・engineVersion・mode・offline・league・kind・key、残りは足し込む数 */
export interface DailyRow {
  day: string;
  engineVersion: string;
  mode: string;
  offline: boolean;
  /** 一人遊び以外は -1 */
  league: number;
  kind: string;
  key: string;
  games: number;
  wins: number;
  draws: number;
  koWins: number;
  dealt: number;
  taken: number;
  /** 試合時間の合計（秒） */
  time: number;
}

export const dailyKey = (r: DailyRow) =>
  [r.day, r.engineVersion, r.mode, r.offline ? 1 : 0, r.league, r.kind, r.key].join('\u0000');

export interface Store {
  /** まとめて書く（途中で失敗したら全部なかったことにする）。1つの要求・1回の片づけを1つにまとめる */
  transaction<T>(fn: () => T): T;
  accountByToken(token: string): Account | undefined;
  accountById(id: string): Account | undefined;
  createAccount(name: string, token: string, save: SoloState): Account;
  /** Steam のログイン（ADR-092）: SteamID に紐づくアカウント・紐づけ・トークンの付け替え（前のトークンは使えなくなる） */
  accountBySteam(steamId: string): Account | undefined;
  linkSteam(id: string, steamId: string): void;
  setToken(id: string, token: string): void;
  setSave(id: string, save: SoloState): void;
  putTicket(t: Ticket): void;
  ticket(id: string): Ticket | undefined;
  tickets(account: string): Ticket[];
  putGhost(g: Ghost): void;
  ghost(owner: string): Ghost | undefined;
  ghosts(): Ghost[];
  putMatch(m: Match): void;
  match(id: string): Match | undefined;
  matches(): Match[];
  /** ランクマッチの成績 */
  putRank(r: Rank): void;
  rank(account: string): Rank | undefined;
  ranks(): Rank[];
  /** 世界大会の成績・試合（bouts は新しい順に limit 件まで）・締めた回の結果 */
  putCupRank(r: CupRank): void;
  cupRank(account: string): CupRank | undefined;
  cupRanks(): CupRank[];
  putBout(b: CupBout): void;
  bout(id: string): CupBout | undefined;
  bouts(account: string, limit: number): CupBout[];
  putCupResult(r: CupResult): void;
  cupResult(id: number): CupResult | undefined;
  /** 戦績の記録（ADR-133）。構成はハッシュで1回だけ保存し、索引（パーツ・チップなど）も付ける */
  putBuild(hash: string, b: Build): void;
  build(hash: string): Build | undefined;
  buildKeys(hash: string): BuildKey[];
  /** 新しく書けたら true（同じ id がすでにあれば何もしない） */
  putBattle(log: BattleLog): boolean;
  /** 日ごとの集計に足し込む（同じ鍵の行は数を足す）。消さずに持ち続ける */
  addDaily(rows: DailyRow[]): void;
  daily(): DailyRow[];
  /** 記録した順。version を渡すとその版だけ */
  battles(version?: string): BattleLog[];
}

/** すべてメモリに置く保存先（再起動で消える） */
export class MemoryStore implements Store {
  private byToken = new Map<string, Account>();
  private byId = new Map<string, Account>();
  private steam = new Map<string, string>();
  private gh = new Map<string, Ghost>();
  private ms = new Map<string, Match>();
  private tk = new Map<string, Ticket>();
  private rk = new Map<string, Rank>();
  private cr = new Map<string, CupRank>();
  private bo = new Map<string, CupBout>();
  private cu = new Map<number, CupResult>();
  private bd = new Map<string, Build>();
  private bt = new Map<string, BattleLog>();
  private dl = new Map<string, DailyRow>();
  private seq = 0;
  transaction<T>(fn: () => T): T {
    // メモリでは巻き戻さない（テストと手元用）
    return fn();
  }
  accountByToken(token: string) {
    const a = this.byToken.get(token);
    return a && structuredClone(a);
  }
  accountById(id: string) {
    const a = this.byId.get(id);
    return a && structuredClone(a);
  }
  createAccount(name: string, token: string, save: SoloState): Account {
    const a = { id: `u${++this.seq}`, name, save: structuredClone(save) };
    this.byToken.set(token, a);
    this.byId.set(a.id, a);
    return structuredClone(a);
  }
  accountBySteam(steamId: string) {
    const id = this.steam.get(steamId);
    return id === undefined ? undefined : this.accountById(id);
  }
  linkSteam(id: string, steamId: string) {
    this.steam.set(steamId, id);
  }
  setToken(id: string, token: string) {
    const a = this.byId.get(id);
    if (!a) return;
    for (const [t, b] of this.byToken) if (b === a) this.byToken.delete(t);
    this.byToken.set(token, a);
  }
  setSave(id: string, save: SoloState) {
    const a = this.byId.get(id);
    if (a) a.save = structuredClone(save);
  }
  putTicket(t: Ticket) {
    this.tk.set(t.id, { ...t });
  }
  ticket(id: string) {
    const t = this.tk.get(id);
    return t && { ...t };
  }
  tickets(account: string) {
    return [...this.tk.values()].filter((t) => t.account === account).map((t) => ({ ...t }));
  }
  putGhost(g: Ghost) {
    this.gh.set(g.owner, structuredClone(g));
  }
  ghost(owner: string) {
    const g = this.gh.get(owner);
    return g && structuredClone(g);
  }
  ghosts() {
    return [...this.gh.values()].map((g) => structuredClone(g));
  }
  putMatch(m: Match) {
    this.ms.set(m.id, structuredClone(m));
  }
  match(id: string) {
    const m = this.ms.get(id);
    return m && structuredClone(m);
  }
  matches() {
    return [...this.ms.values()].map((m) => structuredClone(m));
  }
  putRank(r: Rank) {
    this.rk.set(r.account, { ...r });
  }
  rank(account: string) {
    const r = this.rk.get(account);
    return r && { ...r };
  }
  ranks() {
    return [...this.rk.values()].map((r) => ({ ...r }));
  }
  putCupRank(r: CupRank) {
    this.cr.set(r.account, structuredClone(r));
  }
  cupRank(account: string) {
    const r = this.cr.get(account);
    return r && structuredClone(r);
  }
  cupRanks() {
    return [...this.cr.values()].map((r) => structuredClone(r));
  }
  putBout(b: CupBout) {
    this.bo.set(b.id, structuredClone(b));
  }
  bout(id: string) {
    const b = this.bo.get(id);
    return b && structuredClone(b);
  }
  bouts(account: string, limit: number) {
    return [...this.bo.values()]
      .filter((b) => b.owners.includes(account))
      .reverse()
      .slice(0, limit)
      .map((b) => structuredClone(b));
  }
  putCupResult(r: CupResult) {
    this.cu.set(r.id, structuredClone(r));
  }
  cupResult(id: number) {
    const r = this.cu.get(id);
    return r && structuredClone(r);
  }
  putBuild(hash: string, b: Build) {
    if (!this.bd.has(hash)) this.bd.set(hash, structuredClone(b));
  }
  build(hash: string) {
    const b = this.bd.get(hash);
    return b && structuredClone(b);
  }
  buildKeys(hash: string) {
    const b = this.bd.get(hash);
    return b ? buildKeys(b) : [];
  }
  putBattle(log: BattleLog) {
    if (this.bt.has(log.id)) return false;
    this.bt.set(log.id, structuredClone(log));
    return true;
  }
  addDaily(rows: DailyRow[]) {
    for (const r of rows) {
      const k = dailyKey(r);
      const o = this.dl.get(k);
      if (!o) this.dl.set(k, { ...r });
      else for (const f of ['games', 'wins', 'draws', 'koWins', 'dealt', 'taken', 'time'] as const) o[f] += r[f];
    }
  }
  daily() {
    return [...this.dl.values()].map((r) => ({ ...r }));
  }
  battles(version?: string) {
    return [...this.bt.values()]
      .filter((x) => version === undefined || x.engineVersion === version)
      .map((x) => structuredClone(x));
  }
}
