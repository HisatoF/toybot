import { describe, expect, it } from 'vitest';
import { LEAGUES, NPCS } from '@toybot/data';
import { soloMatch } from './solo-match';

const last = { b: NPCS[3], stage: 'town', seed: 1, hand: [12, 18] };
const next = { opp: NPCS[0], league: LEAGUES[0], beaten: 0, retry: false };

describe('ガレージからの対戦', () => {
  it('前の相手との練習には相手と場所だけを持ち越す。次戦や全制覇後の抽選に左右されない', () => {
    for (const league of [LEAGUES[0], null]) {
      expect(soloMatch('practice', 0, { ...next, league }, last)).toEqual({
        b: last.b,
        stage: last.stage,
        kind: 'practice',
        rematch: 'always',
      });
    }
  });

  it('通常の練習は次の相手と同じ場所。リーグ戦は前の試合を参照せず現在の進行に従う', () => {
    const pair = { b: next.opp, stage: LEAGUES[0].stage };
    expect(soloMatch('practice', 0, next)).toEqual({ ...pair, kind: 'practice', rematch: 'always' });
    expect(soloMatch('league', 0, next, last)).toEqual({ ...pair, kind: 'league', rematch: 'loss' });
  });

  it('フリーと全制覇後の本戦には再挑戦と表示しない', () => {
    for (const match of [
      soloMatch('free', 0, next, last),
      soloMatch('league', LEAGUES.length, { ...next, league: null }, last),
    ]) {
      expect(match.kind).toBe('free');
      expect(match.rematch).toBeUndefined();
    }
  });
});
