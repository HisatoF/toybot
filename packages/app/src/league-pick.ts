/**
 * リーグの次の試合（main.ts から分けた）。星のリーグ（ADR-217）では、相手を選べる。選んだ相手は手元に覚える
 * （オンラインでも進みの正はサーバーだが、誰を選んでいるかは手元だけの物。サーバーは記録の相手から戦った相手を見る）。
 */
import type { Build } from '@toybot/types';
import { factsOf, inStarLeague, nextOpponent, type Progress, type StarMatch } from '@toybot/economy';
import type { BattleResult } from '@toybot/engine';
import type { BattleRecord } from '@toybot/record';
import { PLAY_LEAGUES as LEAGUES } from './demo';
import { starView, type StarView } from './star-view';
import { npc } from './watch-build';
import type { NextMatch } from './menu-panels';

const KEY = 'toybot.pick.v1';
let chosen: string | null = null;
try {
  chosen = localStorage.getItem(KEY);
} catch {
  /* 覚えられなくても遊べる */
}
/** 勝った直後の星（対戦の画面で、いま付いた星を光らせる） */
let fresh: StarView['fresh'];

/** 星のリーグで戦う相手を選ぶ */
export function choose(name: string): void {
  chosen = name;
  try {
    localStorage.setItem(KEY, name);
  } catch {
    /* 覚えられなくても遊べる */
  }
}

/** 次の相手の名前（制覇後は null） */
export const nextName = (p: Progress) => nextOpponent(p, LEAGUES, chosen);

/** ガレージと対戦の画面に出す次の試合。other = 全制覇の後のフリー対戦の相手 */
export function matchOf(p: Progress, other: () => Build): NextMatch {
  const name = nextName(p);
  const opp = (name && npc(name)) || other();
  const league = name ? LEAGUES[p.league] : null;
  const stars = starView(p, chosen, fresh);
  // 星のリーグでは、並びの何人目と戦うか（曲・絵の並びに使う。昇格戦は最後）
  const beaten = stars && name ? league!.npcs.indexOf(name) : p.beaten;
  return { opp, league, beaten, retry: !!name && p.lostTo === name, ...(stars ? { stars } : {}) };
}

/** 星のリーグの試合なら、相手と課題を見る中身（settleSolo に渡す） */
export function starMatchOf(p: Progress, rec: BattleRecord, run: BattleResult): StarMatch {
  if (!inStarLeague(p, LEAGUES)) return {};
  return { opp: nextName(p), facts: factsOf(run, rec.input.a) };
}

/** 試合の後の星の様子を覚える（いま付いた印） */
export function markFresh(before: Progress, after: Progress, name: string | null): void {
  const b = (name && before.stars?.[name]) || 0,
    a = (name && after.stars?.[name]) || 0;
  fresh = name && a !== b ? { name, bits: a & ~b } : undefined;
}
