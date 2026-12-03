/** ランクマッチと世界大会の窓口の形（サーバーの ranked.ts・cup.ts と同じ形、ADR-183） */
import type { CupMedal, CupReward, Prize, RankTier, TierKey } from '@toybot/types';
import type { Loot } from '@toybot/economy';
import type { GhostCard, Replay } from './predict-api';

export interface RankView {
  name: string;
  rating: number;
  wins: number;
  losses: number;
  draws: number;
}
export interface BoutView {
  id: string;
  at: number;
  result: 'win' | 'lose' | 'draw';
  ko: boolean;
  stage: string;
  before: number;
  after: number;
  opp: { name: string; rating: number; npc: boolean; card: GhostCard };
  fresh: boolean;
}
export interface RankedHome {
  now: number;
  season: { id: number; start: number; end: number };
  nextRound: number;
  me: RankView;
  peak: number;
  place: number | null;
  players: number;
  top: RankView[];
  entry: { card: GhostCard; at: number; stale: boolean } | null;
  bouts: BoutView[];
  seasonPrize: { season: number; tier: TierKey; prize: Prize; loot: Loot[] } | null;
  tiers: RankTier[];
  minGames: number;
}
export interface BoutReplay {
  replay: Replay;
  side: 0 | 1;
  bout: BoutView;
}

export interface CupSeat {
  seed: number;
  name: string;
  npc: boolean;
  rating: number;
  card: GhostCard;
  me: boolean;
}
export interface CupGameView {
  round: number;
  i: number;
  a: CupSeat | null;
  b: CupSeat | null;
  w: 0 | 1 | null;
  ko: boolean;
  tie: boolean;
  bye: boolean;
}
export interface CupHome {
  now: number;
  open: { id: number; closeAt: number; entrants: number; entry: { card: GhostCard; at: number } | null };
  last: {
    id: number;
    size: number;
    rounds: number;
    played: number;
    nextAt: number | null;
    top: CupGameView[][];
    path: CupGameView[];
    best?: number | null;
    champion: CupSeat | null;
  } | null;
  prize: { cup: number; best: number; reward: CupReward; loot: Loot[] } | null;
  medals: { cup: number; best: number; medal: CupMedal }[];
  rewards: CupReward[];
}
export interface CupReplay {
  replay: Replay;
  game: CupGameView;
}
