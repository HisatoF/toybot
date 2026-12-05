/**
 * チーム戦（2 対 2、ADR-196）の顔ぶれの決め方（画面は team-screen.ts）。
 * - 相棒の候補: これまでに出会ったリーグ（今いるリーグまで）の相手。全制覇の後は全員
 * - 相手の 2 台: 今いるリーグの誰か（フリー対戦と同じ。制覇後は全員から）。相棒と同じマシンは、なるべく選ばない
 */
import type { Build } from '@toybot/types';
import { LEAGUES, NPCS } from '@toybot/data';

const npc = (name: string): Build | undefined => NPCS.find((n) => n.name === name);
const builds = (names: readonly string[]): Build[] => names.map(npc).filter((b): b is Build => !!b);

/** 相棒の候補（リーグの順）。league = 今いるリーグの番号（全制覇の後はリーグの数） */
export function mateCandidates(league: number): Build[] {
  if (league >= LEAGUES.length) return [...NPCS];
  return builds(LEAGUES.slice(0, league + 1).flatMap((l) => l.npcs));
}

/** 相棒: 名前で選んだ候補。いなければ（最初・データが変わった）候補の先頭 */
export function mateOf(league: number, name: string | null): Build {
  const all = mateCandidates(league);
  return all.find((b) => b.name === name) ?? all[0] ?? NPCS[0];
}

/** 相手の 2 台。avoid = 相棒の名前、r = 0〜1 の乱数 */
export function pickFoes(league: number, avoid: string, r: () => number): [Build, Build] {
  const lg = LEAGUES[league];
  let pool = (lg ? builds(lg.npcs) : [...NPCS]).filter((b) => b.name !== avoid);
  if (pool.length < 2) pool = NPCS.filter((b) => b.name !== avoid);
  const a = pool[Math.floor(r() * pool.length)];
  const rest = pool.filter((b) => b.name !== a.name);
  return [a, rest[Math.floor(r() * rest.length)]];
}
