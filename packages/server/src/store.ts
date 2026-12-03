// 保存先の窓口。手元と自動テストでは MemoryStore、置き場所（VM）では SQLite に差し替える（ADR-093・124）
import type { SoloState } from '@toybot/economy';

export type { SoloState };
import type { Build, CupMedal, CupReward, Prize, StageKey, TierKey, Winner } from '@toybot/types';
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
 * ランクマッチの成績（ADR-183）。勝ち負けはシーズンの中の数で、レートはシーズンの切り替えで半分だけ戻る。
 * entry = エントリーしてある機体（出したときの構成を写して持つので、後でガレージを直しても試合は変わらない）。
 * 世界大会の勲章と、まだ見ていない報酬の知らせもここに置く（オンラインの対戦の成績表）
 */
export interface Rank {
  account: string;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
  /** この成績のシーズン。今のシーズンより古ければ、締めの計算がまだ */
  season?: number;
  /** シーズン中に届いた一番高いレート（階級の報酬に使う） */
  peak?: number;
  /** 直前の相手（続けて同じ相手と組まない） */
  last?: string;
  entry?: { build: Build; at: number; engineVersion: string };
  /** 試合の上限で組まれなかった回数（次の回で先に組む）。組まれたら 0 */
  waited?: number;
  /** 最後に成績を見た時刻（それより後の試合を「新しい」として出す） */
  seen?: number;
  /** まだ見ていないシーズンの報酬（見たら消す） */
  seasonPrize?: { season: number; tier: TierKey; prize: Prize; loot: Loot[] };
  /** 世界大会の勲章（見た目だけ）と、まだ見ていない大会の報酬 */
  medals?: { cup: number; best: number; medal: CupMedal }[];
  cupPrize?: { cup: number; best: number; reward: CupReward; loot: Loot[] };
}

/** ランクマッチの1試合（サーバーが組んで計算した物） */
export interface RankBout {
  id: string;
  season: number;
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

/** 世界大会の出場者（表の上の1人）。owner が npc: で始まれば NPC */
export interface CupPlayer {
  owner: string;
  name: string;
  build: Build;
  rating: number;
}
/** 表の1試合。a・b は players の番号（null は不戦勝の空き枠）。w は勝ち上がった側 */
export interface CupGame {
  a: number | null;
  b: number | null;
  w?: 0 | 1;
  stage?: StageKey;
  seed?: number;
  ko?: boolean;
  t?: number;
  /** 引き分けを残りの耐久の割合で決めた */
  tie?: boolean;
}
/** 世界大会の1回。受付中は entries だけ、締めたら players と表（games は回戦ごと）を持つ */
export interface Cup {
  id: number;
  entries: { account: string; build: Build; at: number }[];
  players?: CupPlayer[];
  size?: number;
  engineVersion?: string;
  games?: CupGame[][];
  /** 報酬を配り終えた時刻 */
  settledAt?: number;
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
  /** ランク戦の試合。bouts は新しい順に limit 件まで */
  putBout(b: RankBout): void;
  bout(id: string): RankBout | undefined;
  bouts(account: string, limit: number): RankBout[];
  /** 世界大会 */
  putCup(c: Cup): void;
  cup(id: number): Cup | undefined;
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
  private gh = new Map<string, Ghost>();
  private ms = new Map<string, Match>();
  private tk = new Map<string, Ticket>();
  private rk = new Map<string, Rank>();
  private bo = new Map<string, RankBout>();
  private cu = new Map<number, Cup>();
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
    this.rk.set(r.account, structuredClone(r));
  }
  rank(account: string) {
    const r = this.rk.get(account);
    return r && structuredClone(r);
  }
  ranks() {
    return [...this.rk.values()].map((r) => structuredClone(r));
  }
  putBout(b: RankBout) {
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
  putCup(c: Cup) {
    this.cu.set(c.id, structuredClone(c));
  }
  cup(id: number) {
    const c = this.cu.get(id);
    return c && structuredClone(c);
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
