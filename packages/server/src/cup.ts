// 世界大会（ADR-183）。hisato:「機体をエントリーすると、バックエンドで何分〜何十分に一度、スコアの近しい相手同士が
// ランダムにn組試合を組まれて、その勝ち負けでレート変動して順位が変わっていくもの。定期開催で、入賞や高順位で様々なアイテムが
// 手にはいる」「ランクマッチと世界大会的な、分ける」「世界大会は、さっき伝えた自動マッチの件」
// - いつでも1試合するランクマッチ（ranked.ts、ADR-150）とは別。こちらは週ごとの開催で、スコアは毎回 1000 から
// - エントリーした構成を写して持つ。試合はサーバーが決まった間隔で組んで計算する（cup-round.ts）
// - 相手の作戦チップは見せない（ADR-049）。報酬はサーバーが財布に入れる（ADR-125）
// ここは窓口: エントリー・取り下げ・成績・試合の再生
import { CUP } from '@toybot/data';
import { cupOf, cupSpan, dayEnd, dayOf, nextRoundAt } from '@toybot/economy';
import { ENGINE_VERSION } from '@toybot/engine';
import type { Build, CupReward, DayReward, Winner } from '@toybot/types';
import { ServerError } from './accounts';
import { ghostCard, registerGhost, type GhostCard } from './ghosts';
import { checkEntry, isNpc } from './house';
import { runReplay, type Replay } from './replay';
import type { CupBout, CupRank, CupResult, Store } from './store';

/** 成績の窓に出す、新しい試合の数 */
const BOUTS_SHOWN = 12;

export interface CupView {
  npcName?: string;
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
  result: 'win' | 'lose' | 'draw';
  ko: boolean;
  stage: string;
  before: number;
  after: number;
  opp: { name: string; rating: number; npc: boolean; card: GhostCard };
  /** 前に成績を見たあとの試合 */
  fresh: boolean;
}

export interface CupHome {
  /** サーバーの今の時刻（残り時間は手元の時計でなくこれとの差で出す） */
  now: number;
  cup: { id: number; start: number; end: number };
  nextRound: number;
  me: CupView;
  place: number | null;
  players: number;
  top: CupView[];
  /** エントリー中の機体。stale = エンジンの版が変わったので出し直しが要る */
  entry: { card: GhostCard; at: number; stale: boolean } | null;
  bouts: BoutView[];
  /** まだ見ていない報酬の知らせ（日ごと・回の終わり）と、もらった勲章 */
  prizes: NonNullable<CupRank['prizes']>;
  medals: NonNullable<CupRank['medals']>;
  /** 回の終わりの報酬の段と、もらうのに要る試合数 */
  rewards: CupReward[];
  minGames: number;
  /** 日ごとの報酬: 今日の終わり・今日の自分の試合数・要る試合数・段 */
  day: { end: number; games: number; minGames: number; rewards: DayReward[] };
  /** ひとつ前の回の上位 */
  lastCup: CupResult | null;
}

export const freshCupRank = (account: string, now: number): CupRank => ({
  account,
  cup: cupOf(CUP, now),
  rating: CUP.start,
  wins: 0,
  losses: 0,
  draws: 0,
});

/** 旧版の本体にも NPC の印を出し、新しい本体には翻訳に使う元の名前も渡す。 */
export function cupName(store: Store, r: CupRank) {
  if (!isNpc(r.account)) return { name: store.accountById(r.account)?.name ?? '?' };
  const npcName = r.entry!.build.name;
  return { name: '[NPC] ' + npcName, npcName };
}

const view = (store: Store, r: CupRank): CupView => ({
  ...cupName(store, r),
  rating: r.rating,
  wins: r.wins,
  losses: r.losses,
  draws: r.draws,
});

export const gamesOf = (r: CupRank) => r.wins + r.losses + r.draws;

/** その回で1試合以上した人を、スコアの高い順に */
export function standings(store: Store, cup: number): CupRank[] {
  return store
    .cupRanks()
    .filter((r) => r.cup === cup && gamesOf(r) > 0)
    .sort((a, b) => b.rating - a.rating || (a.account < b.account ? -1 : 1));
}

const cardOf = (owner: string, build: Build): GhostCard =>
  ghostCard({ owner, build, wins: 0, losses: 0, engineVersion: ENGINE_VERSION });

const resultOf = (win: Winner, side: 0 | 1): BoutView['result'] =>
  win === -1 ? 'draw' : win === side ? 'win' : 'lose';

export function boutView(b: CupBout, account: string, seen: number): BoutView {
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

/** 世界大会の入口: 今の回の成績・順位・エントリー・最近の試合・報酬 */
export function cupHome(store: Store, account: string, now: number): CupHome {
  const id = cupOf(CUP, now);
  const mine = store.cupRank(account) ?? freshCupRank(account, now);
  // 締めの計算がまだ（前の回の成績）なら、今の回は最初から
  const cur = mine.cup === id ? mine : { ...mine, rating: CUP.start, wins: 0, losses: 0, draws: 0 };
  const all = standings(store, id);
  const at = all.findIndex((r) => r.account === account);
  const e = mine.entry;
  return {
    now,
    cup: { id, ...cupSpan(CUP, id) },
    nextRound: nextRoundAt(CUP.roundMinutes, now),
    me: view(store, cur),
    place: at < 0 ? null : at + 1,
    players: all.length,
    top: all.slice(0, 10).map((r) => view(store, r)),
    entry: e ? { card: cardOf(account, e.build), at: e.at, stale: e.engineVersion !== ENGINE_VERSION } : null,
    bouts: store.bouts(account, BOUTS_SHOWN).map((b) => boutView(b, account, mine.seen ?? 0)),
    prizes: mine.prizes ?? [],
    medals: mine.medals ?? [],
    rewards: CUP.rewards,
    minGames: CUP.minGames,
    day: {
      end: dayEnd(CUP, dayOf(CUP, now)),
      games: mine.day === dayOf(CUP, now) ? (mine.dayGames ?? 0) : 0,
      minGames: CUP.daily.minGames,
      rewards: CUP.daily.rewards,
    },
    lastCup: store.cupResult(id - 1) ?? null,
  };
}

/** エントリーする（出し直しも同じ）。build は今の自分の構成（持っている物だけで組んであること） */
export function enterCup(store: Store, account: string, build: Build, now: number): CupHome {
  checkEntry(store, account, build);
  const r = store.cupRank(account) ?? freshCupRank(account, now);
  store.putCupRank({ ...r, entry: { build: structuredClone(build), at: now, engineVersion: ENGINE_VERSION } });
  // 出した構成は賭け試合のゴーストにもなる
  registerGhost(store, account, build);
  return cupHome(store, account, now);
}

/** エントリーを取り下げる（成績はそのまま） */
export function leaveCup(store: Store, account: string, now: number): CupHome {
  const r = store.cupRank(account);
  if (r?.entry) {
    const next = { ...r };
    delete next.entry;
    store.putCupRank(next);
  }
  return cupHome(store, account, now);
}

/** 成績を見た: 新しい試合の印と、受け取った報酬の知らせを消す */
export function seenCup(store: Store, account: string, now: number): void {
  const r = store.cupRank(account);
  if (!r) return;
  const next = { ...r, seen: now };
  delete next.prizes;
  store.putCupRank(next);
}

export interface BoutReplay {
  replay: Replay;
  /** 自分の側（自分の試合でなければ 0 で、作戦はどちらも見せない） */
  side: 0 | 1;
  bout: BoutView;
}

/** 世界大会の試合の再生用の記録。見せる作戦は自分の側だけ（ADR-049） */
export function boutReplay(store: Store, id: string, account: string): BoutReplay {
  const b = store.bout(id);
  if (!b) throw new ServerError(404, '試合がない');
  const mine = b.owners.includes(account);
  const side = mine && b.owners[1] === account ? 1 : 0;
  const replay = runReplay(b.builds, b.stage, b.seed, [mine && side === 0, mine && side === 1]);
  return { replay, side, bout: boutView(b, mine ? account : b.owners[0], Infinity) };
}
