/**
 * デザインの見本ページの「ランクマッチと世界大会」（ADR-183）。本番の RankPanel・CupPanel を、
 * サーバーにつながずに決まった中身で描く（見本用の組み立てを二重に持たない）。
 */
import { CUP, DEFAULT_BUILD, NPCS, RANKED } from '@toybot/data';
import { ROLES, type Build, type Role } from '@toybot/types';
import { CupPanel } from './cup';
import { RankPanel } from './ranked';
import type { GhostCard } from './online/predict-api';
import type { CupGameView, CupHome, CupSeat, RankedHome } from './online/ranked-api';

const $ = (id: string) => document.getElementById(id)!;
const NOW = RANKED.seasonEpoch + 9 * 86_400_000 + 5 * 60_000;

const card = (b: Build, owner = `npc:${b.name}`): GhostCard => ({
  owner,
  name: b.name,
  frame: b.frame,
  parts: { main: b.main, sub: b.sub, device: b.device, legs: b.legs, defense: b.defense },
  opts: b.opts ?? {},
  wins: 0,
  losses: 0,
  chips: Object.fromEntries(ROLES.map((r) => [r, 0])) as Record<Role, number>,
});
const npc = (i: number) => NPCS[i % NPCS.length]!;
const hooks = { build: () => DEFAULT_BUILD, watch: () => {} };

const rank: RankedHome = {
  now: NOW,
  season: { id: 1, start: RANKED.seasonEpoch, end: RANKED.seasonEpoch + RANKED.seasonDays * 86_400_000 },
  nextRound: NOW + 10 * 60_000,
  me: { name: 'あなた', rating: 1112, wins: 14, losses: 9, draws: 1 },
  peak: 1160,
  place: 7,
  players: 312,
  top: [
    { name: 'ネジマキ', rating: 1388, wins: 40, losses: 12, draws: 0 },
    { name: 'あなた', rating: 1112, wins: 14, losses: 9, draws: 1 },
  ],
  entry: { card: card(DEFAULT_BUILD, 'me'), at: NOW - 3600_000, stale: false },
  bouts: (['win', 'lose', 'win', 'draw'] as const).map((result, i) => ({
    id: `b${i}`,
    at: NOW - i * 900_000,
    result,
    ko: i === 0,
    stage: 'blocks',
    before: 1100 - i * 8,
    after: 1100 - i * 8 + (result === 'win' ? 14 : result === 'lose' ? -15 : 0),
    opp: { name: npc(i + 3).name, rating: 1090 + i * 20, npc: true, card: card(npc(i + 3)) },
    fresh: i < 2,
  })),
  seasonPrize: { season: 0, tier: 'gear', prize: RANKED.tiers[1]!.reward, loot: [] },
  tiers: RANKED.tiers,
  minGames: RANKED.minGames,
};

const seat = (i: number, me = false): CupSeat => ({
  seed: i + 1,
  name: me ? 'あなた' : npc(i + 5).name,
  npc: !me,
  rating: 1300 - i * 20,
  card: me ? card(DEFAULT_BUILD, 'me') : card(npc(i + 5)),
  me,
});
const game = (round: number, i: number, a: number, b: number, w: 0 | 1 | null, me = -1): CupGameView => ({
  round,
  i,
  a: seat(a, a === me),
  b: seat(b, b === me),
  w,
  ko: w !== null,
  tie: false,
  bye: false,
});
const cup: CupHome = {
  now: NOW,
  open: { id: 3, closeAt: NOW + 2 * 86_400_000, entrants: 128, entry: { card: card(DEFAULT_BUILD, 'me'), at: NOW } },
  last: {
    id: 2,
    size: 32,
    rounds: 5,
    played: 4,
    nextAt: NOW + 7 * 60_000,
    top: [
      [game(3, 0, 0, 7, 0), game(3, 1, 3, 4, 1, 4), game(3, 2, 1, 6, 0), game(3, 3, 2, 5, 1)],
      [game(4, 0, 0, 4, 1, 4), game(4, 1, 1, 5, 0)],
      [game(5, 0, 4, 1, null, 4)],
    ],
    path: [game(1, 6, 4, 27, 0, 4), game(2, 3, 4, 12, 0, 4)],
    best: null,
    champion: null,
  },
  prize: { cup: 1, best: 4, reward: CUP.rewards[2]!, loot: [] },
  medals: [
    { cup: 1, best: 4, medal: 'bronze' },
    { cup: 0, best: 16, medal: 'entry' },
  ],
  rewards: CUP.rewards,
};

new RankPanel(null, hooks, $('dsRanked')).preview(rank);
new CupPanel(null, hooks, $('dsCup')).preview(cup);
