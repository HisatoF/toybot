/**
 * 星のリーグ（ADR-217）の今の様子（画面に依存しない。star-board.ts が描き、menu-panels の NextMatch が持つ）。
 */
import type { League, StarGoal, StarTask } from '@toybot/types';
import { SHOP } from '@toybot/data';
import { PLAY_LEAGUES } from './demo';
import {
  STAR_FULL,
  leagueStars,
  maxStars,
  nextOpponent,
  promoOf,
  starGroups,
  starOpps,
  type Progress,
} from '@toybot/economy';

/** 星のリーグの今の様子（main.ts が進みから作り、対戦の画面とガレージが描く） */
export interface StarView {
  league: League;
  have: number;
  need: number;
  max: number;
  promo: string;
  /** 星をもらえる相手（並び順）と、その星の印・課題 */
  opps: { name: string; bits: number; tasks: [StarTask, StarTask] }[];
  /** 相手の組（ADR-295）。1 画面に出すのは 1 組だけ */
  groups: { at: number; opps: string[]; open: boolean }[];
  /** 今見せる組（次の試合の相手がいる組。昇格戦なら -1） */
  shown: number;
  /** 直前に負けた相手と、続けて負けた数 */
  lost?: { name: string; run: number };
  /** 新しい星 1 つのコイン */
  coins: number;
  /** 昇格戦に勝つともらえる品（店の鍵） */
  prize: string[];
  /** 次の試合の相手（選んだ相手、なければ既定） */
  pick: string;
  /** 直前の試合で新しく付いた星（相手と印。勝った直後の動きに使う） */
  fresh?: { name: string; bits: number };
}

/** 今のリーグが星のリーグなら、その様子 */
export function starView(p: Progress, pick: string | null, fresh?: StarView['fresh']): StarView | undefined {
  const lg = PLAY_LEAGUES[p.league];
  if (!lg?.stars) return undefined;
  const have = leagueStars(p.stars, lg);
  const pickName = nextOpponent(p, PLAY_LEAGUES, pick) ?? promoOf(lg);
  const groups = starGroups(lg).map((g) => ({ ...g, open: have >= g.at }));
  const mine = groups.findIndex((g) => g.opps.includes(pickName));
  const inGoal = new Set(lg.stars.goals?.map((g) => g.item));
  return {
    league: lg,
    have,
    groups,
    shown: mine,
    ...(p.lostTo ? { lost: { name: p.lostTo, run: p.lostRun ?? 1 } } : {}),
    coins: SHOP.prize.star?.[p.league] ?? 0,
    prize: Object.entries(SHOP.items)
      .filter(([k, it]) => it.reward === p.league && !inGoal.has(k))
      .map(([k]) => k),
    need: lg.stars.need,
    max: maxStars(lg),
    promo: promoOf(lg),
    opps: starOpps(lg).map((name) => ({ name, bits: p.stars?.[name] ?? 0, tasks: lg.stars!.tasks[name] })),
    pick: pickName,
    ...(fresh ? { fresh } : {}),
  };
}

/** 昇格戦に挑めるか */
export const promoOpen = (v: StarView) => v.have >= v.need;

/** 星の道に並べる節目 1 つ。promo は昇格戦（need）の印 */
export interface RoadStep extends StarGoal {
  promo?: boolean;
}

/** 星の道（ADR-295）: 昇格戦が開くまでは昇格戦までの節目だけ、開いた後はその先も見せる */
export function roadOf(v: StarView): RoadStep[] {
  const steps: RoadStep[] = [...(v.league.stars!.goals ?? []), { at: v.need, promo: true }];
  return steps.filter((s) => promoOpen(v) || s.at <= v.need).sort((a, b) => a.at - b.at);
}
