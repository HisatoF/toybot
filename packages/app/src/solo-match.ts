/** 通常の対戦と練習で、どの相手・ステージを使うかを決める。 */
import type { Build, StageKey } from '@toybot/types';
import { LEAGUES, NPCS } from '@toybot/data';
import type { NextMatch } from './menu-panels';
import { npc, pick, randomSeed, randomStage } from './watch-build';
import type { Trial } from './trial';

export type Kind = 'league' | 'free' | 'practice';
/** 普通の練習には相手と場所だけ、比較試運転には前回の集計も渡す。 */
export interface Rival {
  b: Build;
  stage: StageKey;
  /** 直前にこの相手に負けた（「まとめて試す」を出すか、ADR-316） */
  lost?: boolean;
  compare?: Trial;
}

/** 練習は常にローカル。比較を選んだときだけシードもそろえる。 */
export function soloSettings(kind: Kind, last: Rival | undefined, ticket: { seed: number } | null, online: boolean) {
  const compare = kind === 'practice' ? last?.compare : undefined;
  return {
    compare,
    canCompare: kind === 'practice' || (!online && !ticket),
    seed: ticket?.seed ?? compare?.seed ?? randomSeed(),
  };
}

export function soloMatch(kind: Kind, league: number, next: NextMatch, previous?: Rival) {
  if (kind === 'practice' && previous)
    return { kind, b: previous.b, stage: previous.stage, rematch: 'always' as const };
  if (kind === 'free' || (kind === 'league' && !next.league)) {
    const lg = LEAGUES[league];
    return {
      kind: 'free' as const,
      b: (lg && npc(pick(lg.npcs))) || pick(NPCS),
      stage: randomStage(),
      rematch: undefined,
    };
  }
  return {
    kind,
    b: next.opp,
    stage: next.league?.stage ?? randomStage(),
    rematch: kind === 'practice' ? ('always' as const) : ('loss' as const),
  };
}
