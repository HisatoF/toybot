/** 通常の対戦と練習で、どの相手・ステージを使うかを決める。 */
import type { Build, StageKey } from '@toybot/types';
import { LEAGUES, NPCS } from '@toybot/data';
import type { NextMatch } from './menu-panels';
import { npc, pick, randomStage } from './watch-build';

export type Kind = 'league' | 'free' | 'practice';
/** 練習に持ち越すのは相手と場所だけ。自機・試合券・勝敗は含めない。 */
export interface Rival {
  b: Build;
  stage: StageKey;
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
