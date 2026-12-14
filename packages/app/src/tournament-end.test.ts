import { describe, expect, it } from 'vitest';
import { LEAGUES } from '@toybot/data';
import { afterMatch } from '@toybot/economy';
import { completedTournament } from './tournament-end';

describe('トーナメント終了の区切り', () => {
  const firstStars = LEAGUES.findIndex((l) => l.stars);
  const prev = firstStars - 1;
  const league = LEAGUES[prev];
  const final = { league: prev, beaten: league.npcs.length - 1, lostTo: null };

  it('星のリーグへ昇格して進みが切り替わっても、優勝した前の表を渡す', () => {
    const outcome = afterMatch(final, LEAGUES, 0);
    expect(outcome.progress.league).toBe(firstStars);
    expect(outcome.promotedTo?.stars).toBeDefined();
    expect(completedTournament(league, outcome)).toBe(league);
  });

  it('前半どうしの移行でも、優勝した表を渡す', () => {
    const early = LEAGUES[0];
    const outcome = afterMatch({ league: 0, beaten: early.npcs.length - 1, lostTo: null }, LEAGUES, 0);
    expect(outcome.progress.league).toBe(1);
    expect(completedTournament(early, outcome)).toBe(early);
  });

  it('途中の勝利・決勝の敗戦・星のリーグには別の優勝画面を挟まない', () => {
    expect(completedTournament(league, afterMatch({ ...final, beaten: final.beaten - 1 }, LEAGUES, 0))).toBeUndefined();
    expect(completedTournament(league, afterMatch(final, LEAGUES, 1))).toBeUndefined();
    expect(completedTournament(LEAGUES[firstStars], { progress: final, champion: true })).toBeUndefined();
  });
});
