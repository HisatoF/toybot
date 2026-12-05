import { describe, expect, it } from 'vitest';
import { LEAGUES, NPCS } from '@toybot/data';
import { rngF } from '@toybot/engine';
import { mateCandidates, mateOf, pickFoes } from './team-pick';

describe('チーム戦の顔ぶれ', () => {
  it('相棒の候補は、今いるリーグまでの相手。全制覇の後は全員', () => {
    expect(mateCandidates(0).map((b) => b.name)).toEqual(LEAGUES[0].npcs);
    expect(mateCandidates(1)).toHaveLength(LEAGUES[0].npcs.length + LEAGUES[1].npcs.length);
    expect(mateCandidates(LEAGUES.length)).toHaveLength(NPCS.length);
  });

  it('相棒は名前で選ぶ。いない名前なら候補の先頭', () => {
    const second = LEAGUES[0].npcs[1];
    expect(mateOf(0, second).name).toBe(second);
    expect(mateOf(0, 'いない').name).toBe(LEAGUES[0].npcs[0]);
    expect(mateOf(0, null).name).toBe(LEAGUES[0].npcs[0]);
  });

  it('相手は別々の 2 台で、今いるリーグから選ぶ。相棒と同じマシンは選ばない', () => {
    for (let lg = 0; lg <= LEAGUES.length; lg++) {
      const r = rngF(lg + 1);
      for (let n = 0; n < 40; n++) {
        const mate = mateOf(lg, null).name;
        const [a, b] = pickFoes(lg, mate, r);
        expect(a.name).not.toBe(b.name);
        expect([a.name, b.name]).not.toContain(mate);
        if (LEAGUES[lg]) for (const x of [a, b]) expect(LEAGUES[lg].npcs).toContain(x.name);
      }
    }
  });
});
