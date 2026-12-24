import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { sim, type Contribution } from '@toybot/engine';
import { contributionView } from './contribution';
import { recordOf } from './match-record';
import { reviewForMatch, reviewOf, reviewView } from './review';
import { t } from './i18n';

const me = { ...DEFAULT_BUILD, device: 'mine' };
const c: Contribution = {
  dealt: { main: 60.4, sub: 22.4, device: 17.2, other: 0, legs: 0 },
  placed: 3,
  deviceHits: 1,
  guarded: 36,
  armored: 28,
  enemyArmor: 17,
  enemyMainArmor: 12,
  readBonus: 11,
};

describe('自分の装備と作戦の内訳', () => {
  it('壁ばさみは相手のサブ武器のダメージに混ぜない', () => {
    const review = reviewOf([], [{ f: 1, from: 1, hit: true, kind: 'pin', dmg: 3 }], me, 0);
    expect(reviewView(review, { ...me, sub: 'none' }).hurt).toEqual([{ name: t('rvPin'), share: 1 }]);
  });
  it('端数を丸めても合計が合い、読みの上乗せは重ねて足さない', () => {
    const { sources, effects } = contributionView(me, c, 100);
    expect(sources.map((row) => row.value)).toEqual([61, 22, 17]);
    expect(sources[2].note).toContain('3');
    expect(sources[2].note).toContain('1');
    expect(effects.map((row) => row.value)).toEqual(['36', '28', '17', '+11']);
    expect(effects[2].note).toContain('12');
    expect(effects[3].name).toBe(t('rvReadBonus'));
  });

  it('命中なしと、命中を数えない補助装置を分ける', () => {
    const empty = { ...c, dealt: { main: 0, sub: 0, device: 0, other: 0, legs: 0 }, deviceHits: 0 };
    const source = (device: string) => contributionView({ ...me, device }, empty, 0).sources;
    expect(source('none')).toHaveLength(2);
    expect(source('mine')[2]).toMatchObject({ share: 0, value: 0, note: expect.stringContaining('0') });
    expect(source('chaff')[2]).toEqual({ name: expect.any(String), share: 0, note: t('rvPlaced').replace('{n}', '3') });
  });

  it('自機の実戦だけに集計を渡し、旧録画や観戦で補完しない', () => {
    const m = { a: DEFAULT_BUILD, b: NPCS[0], stage: 'open', seed: 7 } as const;
    const r = sim(GAME_DATA, m.a, m.b, m.stage, m.seed, true);
    const { rec, stats } = recordOf(r, m);
    const contribution = { me: m.a, tally: r.M[0].contribution!, total: stats[0].dealt };
    expect(reviewForMatch(rec, false, undefined, undefined, contribution)).toBeNull();
    expect(reviewView(reviewForMatch(rec, true)!, m.b).contribution).toBeUndefined();
    const rv = reviewForMatch(rec, true, stats[0].stop, undefined, contribution)!;
    const view = reviewView(rv, m.b);
    expect(view.contribution!.sources.reduce((n, s) => n + (s.value ?? 0), 0)).toBe(Math.round(stats[0].dealt));
  });
});
