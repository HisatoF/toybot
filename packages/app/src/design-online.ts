/**
 * デザインの見本ページの「世界大会」（ADR-183）。本番の CupPanel を、サーバーにつながずに決まった中身で描く
 * （見本用の組み立てを二重に持たない）。ランクマッチ（いつでも1試合）の窓は ADR-150 のまま。
 */
import { CUP, DEFAULT_BUILD, NPCS } from '@toybot/data';
import { ROLES, type Build, type Role } from '@toybot/types';
import { CupPanel } from './cup';
import { pointShelf, predictWeekBoard } from './predict-week-ui';
import { seasonStrip } from './ranked-season-ui';
import type { GhostCard, SeasonInfo } from './online/predict-api';
import type { CupHome } from './online/cup-api';
import { $ } from './dom';

const DAY = 86_400_000;
const NOW = CUP.epoch + 3 * DAY + 14 * 3600_000 + 5 * 60_000;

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
const { minGames, rewards } = CUP.daily;

const cup: CupHome = {
  now: NOW,
  cup: { id: 2, start: CUP.epoch, end: CUP.epoch + CUP.days * DAY },
  nextRound: NOW + 10 * 60_000,
  me: { name: 'あなた', rating: 1112, wins: 14, losses: 9, draws: 1 },
  place: 2,
  players: 30,
  top: [
    { name: npc(0).name, npcName: npc(0).name, rating: 1388, wins: 40, losses: 12, draws: 0 },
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
  prizes: [
    { kind: 'day', id: 2, place: 5, players: 280, prize: rewards[2]!, loot: [] },
    { kind: 'cup', id: 1, place: 3, players: 250, prize: CUP.rewards[1]!, medal: 'silver', loot: [] },
  ],
  medals: [
    { cup: 1, place: 3, medal: 'silver' },
    { cup: 0, place: 40, medal: 'star' },
  ],
  rewards: CUP.rewards,
  minGames: CUP.minGames,
  day: { end: CUP.epoch + 4 * DAY, games: 3, minGames, rewards },
  lastCup: {
    id: 1,
    players: 250,
    top: [
      { account: 'npc:' + npc(0).name, name: npc(0).name, npcName: npc(0).name, rating: 1420, place: 1, medal: 'gold' },
      { account: 'b', name: 'カタカタ', rating: 1390, place: 2, medal: 'silver' },
      { account: 'c', name: 'あなた', rating: 1350, place: 3, medal: 'silver' },
    ],
  },
};

new CupPanel(null, { build: () => DEFAULT_BUILD, watch: () => {} }, $('dsCup')).preview(cup);

// 週の予想ランキング（ADR-222）: 自分が 7 位で、上位 5 人の下に出る
$('dsPredWeek').replaceChildren(
  predictWeekBoard(
    {
      week: 2,
      endsAt: NOW + 2 * DAY + 3600_000,
      minVotes: 5,
      myTitle: 'sharp',
      top: [
        { rank: 1, name: 'ネジマキ', points: 820, hits: 31, votes: 40, title: 'seer' },
        { rank: 2, name: 'カタカタ', points: 640, hits: 28, votes: 41, title: 'sharp' },
        { rank: 3, name: 'ポンコ', points: 600, hits: 22, votes: 30, title: 'reader' },
        { rank: 4, name: 'ゼンマイ屋', points: 410, hits: 20, votes: 35, title: 'reader' },
        { rank: 5, name: 'ブリキ', points: 380, hits: 12, votes: 20 },
      ],
      mine: { rank: 7, name: 'あなた', points: 300, hits: 14, votes: 22, me: true },
    },
    NOW,
  )!,
);
// 予想ポイントで交換する棚: 1 つは交換でき、1 つは足りない
$('dsPredShop').replaceChildren(pointShelf(300, [], () => {}));

// ランクマッチの季節（ADR-221）: 7 位（トップ10）・1 位（金）・まだ順位に載っていない、の 3 つ
const SEASON: SeasonInfo = {
  id: 3,
  endsAt: NOW + 9 * DAY,
  games: 12,
  minGames: 10,
  peak: 1184,
  place: 7,
  ribbon: 'top10',
  ranked: 140,
  places: [
    { key: 'top5', top: 5 },
    { key: 'top10', top: 10 },
    { key: 'top50', top: 50 },
    { key: 'top100', top: 100 },
    { key: 'top500', top: 500 },
  ],
  tiers: [
    { medal: 'gold', top: 1 },
    { medal: 'silver', top: 2 },
    { medal: 'bronze', top: 3 },
  ],
  medals: [
    { season: 1, peak: 1080, place: 38, ribbon: 'top50' },
    { season: 2, medal: 'gold', peak: 1312, place: 1 },
  ],
};
$('dsRankSeason').replaceChildren(
  seasonStrip(SEASON, NOW),
  seasonStrip({ ...SEASON, place: 1, ribbon: undefined, medal: 'gold', peak: 1342, games: 31 }, NOW),
  seasonStrip({ ...SEASON, place: undefined, ribbon: undefined, peak: 1032, games: 4 }, NOW),
);
