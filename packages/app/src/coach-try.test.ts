import { describe, expect, it, vi } from 'vitest';
import { COACH, DEFAULT_BUILD, NPCS, PRESETS, presetChips } from '@toybot/data';
import type { Build } from '@toybot/types';
import { findFix, FOUND } from './coach-try';
import { TRIES, winsOf } from './try-many';
import { keepOwnChips, ownChips } from './tactics-memo';
import { GAME_DATA } from '@toybot/data';
import { resultActions } from './result';
import { t } from './i18n';

const rival = NPCS.find((n) => n.name === 'モチモチ号')!;
const plan = COACH['モチモチ号'].fix;

describe('負けた後の直し方（ADR-304）', () => {
  it('用意した直し方で勝てるなら、ほかを探さずにそれを勧める', async () => {
    const wins = vi.fn<typeof winsOf>(async () => 24);
    expect(await findFix(DEFAULT_BUILD, rival, 'open', plan, () => true, wins)).toMatchObject({
      planned: true,
      wins: 24,
    });
    expect(wins).toHaveBeenCalledTimes(1);
  });
  it('効かない組みでは、手持ちの物だけで勝てる形を探し、選んだ試合とは別の試合で確かめる', async () => {
    const drill: Build = { ...DEFAULT_BUILD, main: 'drill' };
    const wins = vi.fn<typeof winsOf>(async (a, _b, _s, n = TRIES) => (a.main === 'blaster' ? n : 0));
    const got = await findFix(drill, rival, 'open', plan, (b) => ['blaster', 'drill'].includes(b.main), wins);
    expect(got).toMatchObject({ planned: false, wins: TRIES, build: { main: 'blaster' } });
    expect(wins.mock.calls.filter((c) => c[3] === TRIES && c[4]! > TRIES).length).toBeGreaterThan(0);
  });
  it('持っている車体への付け替えも探し、動かなくなる札は外す', async () => {
    const guard: Build = { ...DEFAULT_BUILD, chips: { ...DEFAULT_BUILD.chips, df: [{ if: 'ewind', do: 'guard' }] } };
    const armored = Object.values(GAME_DATA.chassis).find((c) => c.defense === 'armor')!;
    const wins = vi.fn<typeof winsOf>(async (a, _b, _s, n = TRIES) => (a.defense === 'armor' ? n : 0));
    const got = await findFix(
      guard,
      rival,
      'open',
      undefined,
      (b) => b.main === guard.main && b.sub === guard.sub,
      wins,
    );
    expect(got).toMatchObject({ planned: false, wins: TRIES, build: { defense: armored.defense, chips: { df: [] } } });
    expect(await findFix(guard, rival, 'open', undefined, (b) => b.defense === guard.defense, wins)).toBeNull();
  });
  it('どれも勝ち数に届かなければ、勧めない', async () => {
    const wins = vi.fn<typeof winsOf>(async () => FOUND - 2);
    expect(await findFix(DEFAULT_BUILD, rival, 'open', undefined, () => true, wins)).toBeNull();
  });
  it('同じ組みは、何度試しても同じ勝ち数になる', async () => {
    const run = () => winsOf(DEFAULT_BUILD, rival, 'open', 3);
    expect(await run()).toBe(await run());
  });
});

describe('作戦の控えと、本番への近道', () => {
  it('自分で組んだ作戦を 3 つまで新しい順に残し、見本そのままと同じ物は残さない', () => {
    const own = (n: number) => ({ mv: Array(n).fill({ if: 'near', do: 'retreat' }), at: [], df: [] });
    keepOwnChips(presetChips(PRESETS[0])!);
    expect(ownChips(GAME_DATA)).toHaveLength(0);
    for (const n of [1, 2, 3, 2, 4]) keepOwnChips(own(n));
    expect(ownChips(GAME_DATA).map((c) => c.mv.length)).toEqual([4, 2, 3]);
    expect(ownChips(GAME_DATA, own(4)).map((c) => c.mv.length)).toEqual([2, 3]);
  });
  it('練習で勝ったときだけ、本番へ進むボタンが主になる', () => {
    const league = vi.fn();
    const act = (win: 0 | 1) =>
      resultActions({ mine: true, rematch: 'always', win, league }, vi.fn(), vi.fn(), vi.fn());
    act(0).at(-1)!.run();
    expect(league).toHaveBeenCalledOnce();
    expect(act(0).at(-1)!.label).toBe(t('trialToLeague'));
    expect(act(1).some((x) => x.key === 'league')).toBe(false);
  });
});
