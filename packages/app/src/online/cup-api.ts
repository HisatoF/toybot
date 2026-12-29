/** 世界大会の窓口の形（サーバーの cup.ts と同じ形、ADR-183） */
import type { CupMedal, CupReward, DayReward, Prize } from '@toybot/types';
import type { Loot } from '@toybot/economy';
import type { GhostCard, Replay } from './predict-api';

export interface CupView {
  npcName?: string;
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
export interface CupHome {
  now: number;
  cup: { id: number; start: number; end: number };
  nextRound: number;
  me: CupView;
  place: number | null;
  players: number;
  top: CupView[];
  entry: { card: GhostCard; at: number; stale: boolean } | null;
  bouts: BoutView[];
  /** まだ見ていない報酬の知らせ。kind = day（日ごと、id は日の番号）か cup（回の終わり、id は回） */
  prizes: {
    kind: 'day' | 'cup';
    id: number;
    place: number;
    players: number;
    prize: Prize;
    medal?: CupMedal;
    loot: Loot[];
  }[];
  medals: { cup: number; place: number; medal: CupMedal }[];
  rewards: CupReward[];
  minGames: number;
  day: { end: number; games: number; minGames: number; rewards: DayReward[] };
  lastCup: {
    id: number;
    players: number;
    top: { account: string; npcName?: string; name: string; rating: number; place: number; medal: CupMedal | null }[];
  } | null;
}
export interface BoutReplay {
  replay: Replay;
  side: 0 | 1;
  bout: BoutView;
}
