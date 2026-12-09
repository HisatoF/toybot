/**
 * 星のリーグ（ADR-217）の今の様子（画面に依存しない。star-board.ts が描き、menu-panels の NextMatch が持つ）。
 */
import type { League, StarTask } from '@toybot/types';
import { LEAGUES } from '@toybot/data';
import { leagueStars, maxStars, nextOpponent, promoOf, starOpps, type Progress } from '@toybot/economy';

/** 星のリーグの今の様子（main.ts が進みから作り、対戦の画面とガレージが描く） */
export interface StarView {
  league: League;
  have: number;
  need: number;
  max: number;
  promo: string;
  /** 星をもらえる相手（並び順）と、その星の印・課題 */
  opps: { name: string; bits: number; tasks: [StarTask, StarTask] }[];
  /** 次の試合の相手（選んだ相手、なければ既定） */
  pick: string;
  /** 直前の試合で新しく付いた星（相手と印。勝った直後の動きに使う） */
  fresh?: { name: string; bits: number };
}

/** 今のリーグが星のリーグなら、その様子 */
export function starView(p: Progress, pick: string | null, fresh?: StarView['fresh']): StarView | undefined {
  const lg = LEAGUES[p.league];
  if (!lg?.stars) return undefined;
  return {
    league: lg,
    have: leagueStars(p.stars, lg),
    need: lg.stars.need,
    max: maxStars(lg),
    promo: promoOf(lg),
    opps: starOpps(lg).map((name) => ({ name, bits: p.stars?.[name] ?? 0, tasks: lg.stars!.tasks[name] })),
    pick: nextOpponent(p, LEAGUES, pick) ?? promoOf(lg),
    ...(fresh ? { fresh } : {}),
  };
}

/** 昇格戦に挑めるか */
export const promoOpen = (v: StarView) => v.have >= v.need;
