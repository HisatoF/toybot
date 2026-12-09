/**
 * オンラインの財布の手元側（ADR-125・126）。正はサーバーが持つ「確定」の財布と進み。
 * 手元で遊んだ試合と買い物は順に並べておき、確定に順に当て直したものを画面に出す（確認待ち）。
 * サーバーも同じ economy の計算をするので、当て直した結果はサーバーの確定と一致する。
 * 画面にも通信にも触らない純粋な計算だけを置く。
 */
import { GAME_DATA, LEAGUES, SHOP } from '@toybot/data';
import {
  buy,
  buyLook,
  scrap,
  settleSolo,
  tradeLock,
  type MatchKind,
  type SoloResult,
  type SoloState,
  type StarMatch,
} from '@toybot/economy';
import { rngF } from '@toybot/engine';
import type { BattleRecord } from '@toybot/record';

/** サーバーから受け取った試合券 */
export interface TicketView {
  id: string;
  seed: number;
  dropSeed: number;
}

export type Queued =
  | {
      type: 'match';
      ticket: TicketView;
      kind: MatchKind;
      record: BattleRecord;
      playedAt?: number;
      /** 星のリーグの相手と課題を見る中身（ADR-217。サーバーは記録から同じものを作る） */
      star?: StarMatch;
    }
  | { type: 'buy'; key: string }
  | { type: 'scrap'; loot: number }
  | { type: 'lock' }
  | { type: 'look'; key: string };

export interface OnlineState {
  /** サーバーの確定（まだ一度もつながっていなければ null） */
  confirmed: SoloState | null;
  /** まだ送っていない試合と買い物（遊んだ順） */
  queue: Queued[];
  /** まだ使っていない試合券（渡された順） */
  tickets: TicketView[];
}

/** 1つ当てる。買えない買い物・できない分解はそのまま（エンチャントはサーバーが抽選するので列に入れない、ADR-131）（サーバーでも断られる） */
export function applyOne(s: SoloState, q: Queued): { state: SoloState; result?: SoloResult } {
  if (q.type === 'buy') {
    const w = buy(s.wallet, SHOP, q.key, s.progress.league);
    return { state: w ? { ...s, wallet: w } : s };
  }
  if (q.type === 'look') {
    const w = buyLook(s.wallet, SHOP, q.key);
    return { state: w ? { ...s, wallet: w } : s };
  }
  if (q.type === 'lock') {
    const w = tradeLock(s.wallet, SHOP);
    return { state: w ? { ...s, wallet: w } : s };
  }
  if (q.type === 'scrap') {
    const w = scrap(s.wallet, SHOP, q.loot);
    return { state: w ? { ...s, wallet: w } : s };
  }
  const win = q.record.result.win;
  const result = settleSolo(s, GAME_DATA, SHOP, LEAGUES, win, q.kind, rngF(q.ticket.dropSeed), q.star);
  return { state: result.state, result };
}

/** 確定に、送っていないものを順に当て直した「今」の財布と進み */
export function current(o: OnlineState): SoloState | null {
  if (!o.confirmed) return null;
  return o.queue.reduce((s, q) => applyOne(s, q).state, o.confirmed);
}

/** 確認待ちのコイン（今 − 確定） */
export function pendingCoins(o: OnlineState): number {
  const now = current(o);
  return now && o.confirmed ? now.wallet.money - o.confirmed.wallet.money : 0;
}

/** 次の試合に使う券を取り出す（なければ null） */
export function takeTicket(o: OnlineState): { state: OnlineState; ticket: TicketView | null } {
  const [ticket, ...rest] = o.tickets;
  return ticket ? { state: { ...o, tickets: rest }, ticket } : { state: o, ticket: null };
}

/**
 * サーバーから届いた券の一覧を取り込む（送り待ちの試合で使った券は除く）。
 * 並びは、サーバーの順（渡した順）にそろえる。サーバーは渡した順にしか受け付けないので、
 * 取り出したのに結果を送れなかった券（試合の途中でアプリが落ちた）が戻ってきたとき、後ろに足すと順番がずれて進めなくなる
 */
export function mergeTickets(o: OnlineState, fromServer: readonly TicketView[]): OnlineState {
  const used = new Set(o.queue.flatMap((q) => (q.type === 'match' ? [q.ticket.id] : [])));
  return { ...o, tickets: fromServer.filter((t) => !used.has(t.id)) };
}

/** 保存から読んだ値を確かめる */
export function sanitizeOnline(x: unknown): OnlineState {
  const o = x as Partial<OnlineState> | null;
  if (!o || typeof o !== 'object') return { confirmed: null, queue: [], tickets: [] };
  return {
    confirmed: o.confirmed && typeof o.confirmed === 'object' ? o.confirmed : null,
    queue: Array.isArray(o.queue) ? o.queue : [],
    tickets: Array.isArray(o.tickets) ? o.tickets : [],
  };
}
