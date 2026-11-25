// 保存先の窓口。手元と自動テストでは MemoryStore、置き場所（VM）では SQLite に差し替える（ADR-093・124）
import type { Build, StageKey, Winner } from '@toybot/types';

export interface Account {
  id: string;
  name: string;
  /** オンライン用のコイン（予想に使う） */
  coins: number;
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

export interface Store {
  accountByToken(token: string): Account | undefined;
  accountById(id: string): Account | undefined;
  createAccount(name: string, token: string, coins: number): Account;
  setCoins(id: string, coins: number): void;
  putGhost(g: Ghost): void;
  ghost(owner: string): Ghost | undefined;
  ghosts(): Ghost[];
  putMatch(m: Match): void;
  match(id: string): Match | undefined;
  matches(): Match[];
}

/** すべてメモリに置く保存先（再起動で消える） */
export class MemoryStore implements Store {
  private byToken = new Map<string, Account>();
  private byId = new Map<string, Account>();
  private gh = new Map<string, Ghost>();
  private ms = new Map<string, Match>();
  private seq = 0;
  accountByToken(token: string) {
    return this.byToken.get(token);
  }
  accountById(id: string) {
    return this.byId.get(id);
  }
  createAccount(name: string, token: string, coins: number): Account {
    const a = { id: `u${++this.seq}`, name, coins };
    this.byToken.set(token, a);
    this.byId.set(a.id, a);
    return a;
  }
  setCoins(id: string, coins: number) {
    const a = this.byId.get(id);
    if (a) a.coins = coins;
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
}
