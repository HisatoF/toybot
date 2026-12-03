// ランクマッチ（ADR-183、ADR-150 の「いつでも1試合」を置き換え）。hisato:「機体をエントリーすると、バックエンドで
// 何分〜何十分に一度、スコアの近しい相手同士がランダムにn組試合を組まれて、その勝ち負けでレート変動して順位が変わっていくもの」
// 「ランクマッチと世界大会的な、分ける」→ 定期開催で報酬が出るのは世界大会（cup.ts）。ここは常設のレート戦
// - エントリーした構成を写して持つ。試合はサーバーが決まった間隔で組んで計算する（rank-round.ts）
// - 相手の作戦チップは見せない（ADR-049）。シーズンの報酬はサーバーが財布に入れる（ADR-125）
// ここは窓口: エントリー・取り下げ・成績・試合の再生
import { RANKED } from '@toybot/data';
import { nextRoundAt, seasonOf, seasonSpan } from '@toybot/economy';
import { ENGINE_VERSION } from '@toybot/engine';
import type { Build, Winner } from '@toybot/types';
import { ServerError } from './accounts';
import { ghostCard, registerGhost, type GhostCard } from './ghosts';
import { checkEntry, isNpc } from './house';
import { runReplay, type Replay } from './replay';
import type { Rank, RankBout, Store } from './store';

/** 最初のレートと、1試合で動く大きさ（データの ranked.json） */
export const RANK_START = RANKED.start;
export const RANK_K = RANKED.k;
/** 成績の窓に出す、新しい試合の数 */
const BOUTS_SHOWN = 12;

export interface RankView {
  name: string;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
}

/** 自分から見た1試合 */
export interface BoutView {
  id: string;
  at: number;
  /** 自分の結果 */
  result: 'win' | 'lose' | 'draw';
  ko: boolean;
  stage: string;
  before: number;
  after: number;
  opp: { name: string; rating: number; npc: boolean; card: GhostCard };
  /** 前に成績を見たあとの試合 */
  fresh: boolean;
}

export interface RankedHome {
  /** サーバーの今の時刻（残り時間は手元の時計でなくこれとの差で出す） */
  now: number;
  season: { id: number; start: number; end: number };
  nextRound: number;
  me: RankView;
  /** シーズン中に届いた一番高いレート */
  peak: number;
  place: number | null;
  players: number;
  top: RankView[];
  /** エントリー中の機体。stale = エンジンの版が変わったので出し直しが要る */
  entry: { card: GhostCard; at: number; stale: boolean } | null;
  bouts: BoutView[];
  /** まだ見ていないシーズンの報酬 */
  seasonPrize: Rank['seasonPrize'] | null;
  /** 階級（下から）とシーズンの報酬、もらうのに要る試合数 */
  tiers: typeof RANKED.tiers;
  minGames: number;
}

export const freshRank = (account: string, now: number): Rank => ({
  account,
  rating: RANK_START,
  wins: 0,
  losses: 0,
  draws: 0,
  season: seasonOf(RANKED, now),
});

const view = (store: Store, r: Rank): RankView => ({
  name: store.accountById(r.account)?.name ?? '?',
  rating: r.rating,
  wins: r.wins,
  losses: r.losses,
  draws: r.draws,
});

export const gamesOf = (r: Rank) => r.wins + r.losses + r.draws;

/** そのシーズンで1試合以上した人を、レートの高い順に */
export function standings(store: Store, season: number): Rank[] {
  return store
    .ranks()
    .filter((r) => (r.season ?? 0) === season && gamesOf(r) > 0)
    .sort((a, b) => b.rating - a.rating || (a.account < b.account ? -1 : 1));
}

export const cardOf = (owner: string, build: Build): GhostCard =>
  ghostCard({ owner, build, wins: 0, losses: 0, engineVersion: ENGINE_VERSION });

const resultOf = (win: Winner, side: 0 | 1): BoutView['result'] =>
  win === -1 ? 'draw' : win === side ? 'win' : 'lose';

export function boutView(b: RankBout, account: string, seen: number): BoutView {
  const k = b.owners[0] === account ? 0 : 1;
  const o = (1 - k) as 0 | 1;
  return {
    id: b.id,
    at: b.at,
    result: resultOf(b.win, k),
    ko: b.ko,
    stage: b.stage,
    before: b.before[k],
    after: b.after[k],
    opp: { name: b.names[o], rating: b.before[o], npc: isNpc(b.owners[o]), card: cardOf(b.owners[o], b.builds[o]) },
    fresh: b.at > seen,
  };
}

/** ランクマッチの入口: 自分の成績・順位・エントリー・最近の試合・シーズンの報酬 */
export function rankedHome(store: Store, account: string, now: number): RankedHome {
  const sid = seasonOf(RANKED, now);
  const mine = store.rank(account) ?? freshRank(account, now);
  // 締めの計算がまだ（前のシーズンの成績）なら、今のシーズンでは順位なしで見せる
  const old = (mine.season ?? 0) !== sid;
  const cur = old ? { ...mine, wins: 0, losses: 0, draws: 0 } : mine;
  const all = standings(store, sid);
  const at = all.findIndex((r) => r.account === account);
  const e = mine.entry;
  return {
    now,
    season: { id: sid, ...seasonSpan(RANKED, sid) },
    nextRound: nextRoundAt(RANKED.roundMinutes, now),
    me: view(store, cur),
    peak: old ? cur.rating : Math.max(cur.peak ?? cur.rating, cur.rating),
    place: at < 0 ? null : at + 1,
    players: all.length,
    top: all.slice(0, 10).map((r) => view(store, r)),
    entry: e ? { card: cardOf(account, e.build), at: e.at, stale: e.engineVersion !== ENGINE_VERSION } : null,
    bouts: store.bouts(account, BOUTS_SHOWN).map((b) => boutView(b, account, mine.seen ?? 0)),
    seasonPrize: mine.seasonPrize ?? null,
    tiers: RANKED.tiers,
    minGames: RANKED.minGames,
  };
}

/** エントリーする（出し直しも同じ）。build は今の自分の構成（持っている物だけで組んであること） */
export function enterRanked(store: Store, account: string, build: Build, now: number): RankedHome {
  checkEntry(store, account, build);
  const r = store.rank(account) ?? freshRank(account, now);
  store.putRank({ ...r, entry: { build: structuredClone(build), at: now, engineVersion: ENGINE_VERSION } });
  // 出した構成は賭け試合のゴーストにもなる
  registerGhost(store, account, build);
  return rankedHome(store, account, now);
}

/** エントリーを取り下げる（成績はそのまま） */
export function leaveRanked(store: Store, account: string, now: number): RankedHome {
  const r = store.rank(account);
  if (r?.entry) {
    const next = { ...r };
    delete next.entry;
    store.putRank(next);
  }
  return rankedHome(store, account, now);
}

/** 成績を見た: 新しい試合の印と、受け取ったシーズンの報酬の知らせを消す */
export function seenRanked(store: Store, account: string, now: number): void {
  const r = store.rank(account);
  if (!r) return;
  const next = { ...r, seen: now };
  delete next.seasonPrize;
  store.putRank(next);
}

export interface BoutReplay {
  replay: Replay;
  /** 自分の側（自分の試合でなければ 0 で、作戦はどちらも見せない） */
  side: 0 | 1;
  bout: BoutView;
}

/** ランクマッチの試合の再生用の記録。見せる作戦は自分の側だけ（ADR-049） */
export function boutReplay(store: Store, id: string, account: string): BoutReplay {
  const b = store.bout(id);
  if (!b) throw new ServerError(404, '試合がない');
  const mine = b.owners.includes(account);
  const side = mine && b.owners[1] === account ? 1 : 0;
  const replay = runReplay(b.builds, b.stage, b.seed, [mine && side === 0, mine && side === 1]);
  return { replay, side, bout: boutView(b, mine ? account : b.owners[0], Infinity) };
}
