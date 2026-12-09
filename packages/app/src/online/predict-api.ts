/**
 * 勝敗予想（ADR-017・049・100・123）のサーバーとの型。サーバーの MatchView・GhostCard・Replay と同じ形
 * （本体は server を使わないので、形だけをここに写す。共有の場所へまとめるのは節目の見直しの候補）
 */
import type { SoloState } from '@toybot/economy';
import type { BattleEvent, Build, FrameRecord, Role, StageKey, Winner } from '@toybot/types';
import type { SideStats } from '../result';

export interface GhostCard {
  owner: string;
  name: string;
  frame: Build['frame'];
  parts: Pick<Build, 'main' | 'sub' | 'device' | 'legs' | 'defense'>;
  opts: NonNullable<Build['opts']>;
  paint?: Build['paint'];
  wins: number;
  losses: number;
  chips: Record<Role, number>;
}

export interface MatchView {
  id: string;
  stage: StageKey;
  closesAt: number;
  cards: [GhostCard, GhostCard];
  /** 票の数 [A, B] と、今の票でその側を当てたらもらえる予想ポイント（ADR-222） */
  pools: [number, number];
  points: [number, number];
  result?: { win: Winner; t: number; ko: boolean };
  mine?: { bets: { side: 0 | 1; amount: number }[]; payout: number };
}

export interface Replay {
  builds: [Build, Build];
  stage: StageKey;
  win: Winner;
  ko: boolean;
  t: number;
  maxHp: [number, number];
  stats: [SideStats, SideStats];
  frames: FrameRecord[];
  events: BattleEvent[];
}

/** 週の予想ランキング（サーバーの PredictWeekView と同じ形、ADR-222） */
export interface PredictLine {
  rank: number;
  name: string;
  points: number;
  hits: number;
  votes: number;
  title?: string;
  me?: boolean;
}
export interface PredictWeekView {
  week: number;
  endsAt: number;
  minVotes: number;
  top: PredictLine[];
  mine?: PredictLine;
  myTitle?: string;
}

export interface BetResult {
  match: MatchView;
  save: SoloState;
}

/** ランクマッチ（サーバーの RankView・rankedHome・RankedResult と同じ形） */
export interface RankView {
  name: string;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
}
export interface RankedHome {
  me: RankView;
  /** 留守のあいだに、出してあるマシンが守った結果（次に自分で対戦するまで出る）。なければ null */
  away: { wins: number; losses: number; delta: number } | null;
  /** 順位（1 が一番上）。まだ1試合もしていなければ null */
  place: number | null;
  players: number;
  top: RankView[];
  /** 今日あと何回、勝ってコインがもらえるか（ADR-221）と、その額。古いサーバーにはない */
  coinsLeft?: number;
  coinPrize?: number;
  /** 季節と勲章（ADR-221）。古いサーバーにはない */
  season?: SeasonInfo;
}
/** ランクマッチの季節（サーバーの SeasonView と同じ形） */
export interface SeasonInfo {
  id: number;
  endsAt: number;
  games: number;
  minGames: number;
  peak: number;
  medal?: SeasonMedal;
  /** 勲章の段（順位だけで決まる。pct = 上位何 % まで） */
  tiers: { medal: SeasonMedal; top?: number; pct?: number }[];
  /** 今の季節の順位と、今のままで付く飾り（ADR-221） */
  place?: number;
  ribbon?: string;
  ranked: number;
  places: { key: string; top?: number; pct?: number }[];
  medals: { season: number; medal?: SeasonMedal; peak: number; place?: number; ribbon?: string }[];
}
export type SeasonMedal = 'gold' | 'silver' | 'bronze';
export interface RankedResult {
  replay: Replay;
  opp: { card: GhostCard; rating: number; npc: boolean };
  win: Winner;
  before: number;
  after: number;
  me: RankView;
  place: number | null;
  /** もらったコインと、今日あと何回もらえるか（ADR-221）。save は新しい確定。古いサーバーにはない */
  coins?: number;
  coinsLeft?: number;
  save?: SoloState;
}

/** NPC のゴースト（遊ぶ人がそろうまでの相手） */
export const isNpcOwner = (owner: string) => owner.startsWith('npc:');
