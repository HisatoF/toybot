import { describe, expect, it } from 'vitest';
import { LEAGUES, NPCS } from '@toybot/data';
import { tryRival } from './trial-garage';
import { rateText, TRIES } from './try-many';

const [a, b] = NPCS;
const last = { b: a, stage: 'open' };
const next = { opp: b, league: LEAGUES[0], beaten: 1, retry: false };

describe('まとめて試す（ADR-316）', () => {
  it('試せるのは、負けた相手だけ。初めての相手と、勝った相手は試せない', () => {
    expect(tryRival(last, next)).toBeUndefined();
    expect(tryRival({ ...last, lost: false }, next)).toBeUndefined();
    expect(tryRival({ ...last, lost: true }, next)).toMatchObject({ b: a });
    expect(tryRival({ ...last, lost: true }, { ...next, league: null })).toMatchObject({ b: a });
  });
  it('前に負けた相手がこれからの相手なら、間に別の相手と練習しても、その相手を試す', () => {
    expect(tryRival(last, { ...next, retry: true })).toEqual({ b, stage: LEAGUES[0].stage });
  });
  it('勝ち数は割で出し、全部勝っても負けても言い切らない', () => {
    expect(rateText(TRIES * 0.8)).toBe('8 割くらい勝てる');
    expect(rateText(TRIES * 0.8 + 1)).toBe('8 割くらい勝てる');
    expect(rateText(TRIES)).toBe('ほぼ勝てる');
    expect(rateText(0)).toBe('ほとんど勝てない');
  });
});
