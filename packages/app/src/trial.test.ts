import { describe, expect, it, vi } from 'vitest';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import { t } from './i18n';
import { recordOf } from './live-battle';
import type { MatchSetup } from './match-setup';
import { resultActions } from './result';
import { reviewOf, type ChipUse } from './review';
import { soloMatch, soloSettings } from './solo-match';
import { TrialSession, trialChips, trialOf, trialPair, type Trial } from './trial';
import { trialView } from './trial-view';

const setup = { a: NPCS[2], b: NPCS[7], stage: 'open', seed: 0, mine: true, canCompare: true };
function run(m: MatchSetup) {
  const r = sim(GAME_DATA, m.a, m.b, m.stage, m.seed, true);
  const { rec, stats } = recordOf(r, m);
  const review = reviewOf(rec.frames, rec.events, m.a, 0);
  return { rec, stats, review, r, trial: trialOf(m, rec, stats, review)! };
}
const base = run(setup);
const next = { opp: NPCS[0], league: LEAGUES[0], beaten: 0, retry: false };
function compare(last: Trial, a: MatchSetup['a']) {
  const previous = { b: last.b, stage: last.stage, compare: last };
  const match = soloMatch('practice', 0, next, previous);
  const settings = soloSettings(match.kind, previous, null, false);
  const { trial } = run({ a, mine: true, ...match, ...settings });
  return trialPair(settings.compare, trial)!;
}

describe('ガレージの比較試運転', () => {
  it('シード 0 を保ち、組み替えなければ耐久・ダメージ・各チップの出番まで再現する', () => {
    const { trial, r } = base;
    const [before, after] = compare(trial, setup.a);
    expect(after).toEqual(before);
    expect(after).toMatchObject({
      seed: 0,
      hp: Math.max(0, r.M[0].hp),
      taken: r.M[0].taken,
      dealt: r.M[0].dealt,
    });
    expect(after.chips.length).toBeGreaterThan(0);
    expect(after).not.toHaveProperty('frames');
  });

  it('組み替えを繰り返すと直前の試運転が次の比較の基準になる', () => {
    const [original, second] = compare(base.trial, NPCS[0]);
    const [before, third] = compare(second, setup.a);
    expect(second.chips).not.toEqual(original.chips);
    expect(before).toBe(second);
    expect(third).toEqual(original);
    for (const change of [{ seed: 1 }, { b: NPCS[3] }, { stage: 'town' }])
      expect(trialPair(second, { ...third, ...change })).toBeUndefined();
  });

  it('固定した構成とシード 0 を引き継ぎ、解除すると最後の試運転を基準にする', () => {
    const first = new TrialSession(base.trial);
    first.togglePin();
    const pinned = first.baseline;
    expect(pinned.a).not.toBe(setup.a);
    expect(pinned.a.chips).not.toBe(setup.a.chips);
    const second = new TrialSession(run({ ...setup, a: NPCS[0], compare: pinned }).trial);
    const third = new TrialSession(run({ ...setup, a: NPCS[1], compare: second.baseline }).trial);
    expect(third.baseline).toBe(pinned);
    expect(third.baseline.seed).toBe(0);
    expect(third.baseline.a).toEqual(setup.a);
    third.togglePin();
    expect(third.baseline).toBe(third.latest);
    expect(third.baseline.a).toEqual(NPCS[1]);
    expect(third.baseline.pinned).toBeFalsy();
    const fourth = new TrialSession(run({ ...setup, compare: third.baseline }).trial);
    expect(fourth.previous).toEqual(third.latest);
    expect(fourth.previous).not.toHaveProperty('source');
    expect(fourth.baseline.a).toEqual(setup.a);
  });

  it('通常練習ではシードを引き直し、本戦では試合券を優先して比較データを渡さない', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.5);
    try {
      expect(soloSettings('practice', base.rec.input, null, true)).toEqual({
        compare: undefined,
        canCompare: true,
        seed: 500000000,
      });
      const previous = { ...base.rec.input, compare: base.trial };
      for (const kind of ['league', 'free'] as const) {
        expect(soloSettings(kind, previous, { seed: 123 }, true)).toEqual({
          compare: undefined,
          canCompare: false,
          seed: 123,
        });
        expect(soloSettings(kind, previous, null, true).canCompare).toBe(false);
        expect(soloSettings(kind, previous, null, false).canCompare).toBe(true);
      }
    } finally {
      random.mockRestore();
    }
  });

  it('観戦・手動・チーム・オンライン・専用モードと記録のない試合は比較しない', () => {
    const { rec, stats, review } = base;
    for (const change of [{ mine: false }, { canCompare: false }, { manual: true }, { backLabel: '大会へ' }])
      expect(trialOf({ ...setup, ...change }, rec, stats, review)).toBeUndefined();
    expect(trialOf(null, rec, stats, review)).toBeUndefined();
    expect(trialOf(setup, { ...rec, frames: [] }, stats, review)).toBeUndefined();
    const hand = { ...rec.input, hand: [0, 0] };
    expect(trialOf(setup, { ...rec, input: hand }, stats, review)).toBeUndefined();
    const team = { ...rec, input: { ...rec.input, mates: [setup.a, setup.b] as [typeof setup.a, typeof setup.b] } };
    expect(trialOf(setup, team, stats, review)).toBeUndefined();
  });

  it('勝っても組み直しを優先して、比較をやめるボタンは通常練習と明示する', () => {
    const info = { mine: true, win: 0, comparison: [base.trial, base.trial], rematch: 'always' } as const;
    const [leave, replay, again] = [vi.fn(), vi.fn(), vi.fn()];
    const actions = resultActions(info, leave, replay, again);
    expect(actions.map((x) => x.label)).toEqual([t('replay'), t('trialNormal'), t('rebuild')]);
    expect(actions.map((x) => x.run)).toEqual([replay, again, leave]);
  });

  it('作戦の並び替え・重複・追加・取り外しを区別し、出番 0% も正しく比較する', () => {
    const chip = (n: number, share: number, act = 'keep'): ChipUse => ({ role: 'mv', n, share, if: 'always', do: act });
    const a = [chip(0, 0.7), chip(1, 0.2, 'hide'), chip(2, 0), chip(3, 0.1, 'dash')];
    const b = [chip(0, 0.3, 'hide'), chip(1, 0.1), chip(2, 0.6, 'jump'), chip(3, 0)];
    expect(trialChips(a, b).map((c) => [c.before, c.after])).toEqual([
      [0.2, 0.3],
      [0.7, 0.1],
      [undefined, 0.6],
      [0, 0],
      [0.1, undefined],
    ]);
  });

  it('耐久は HUD と同じ切り上げで、被ダメージの減少を改善と示し、装着中の札だけ編集できる', () => {
    const nodes: { className: string; textContent: string; onclick?: () => void }[] = [];
    const createElement = () => {
      const el = { className: '', textContent: '', append() {} };
      nodes.push(el);
      return el;
    };
    vi.stubGlobal('document', { createElement });
    try {
      const edit = vi.fn();
      const before = { ...base.trial, hp: 0, taken: 40, dealt: 21 };
      const [first] = before.chips;
      const after = { ...before, hp: 0.1, taken: 20, dealt: 19, chips: [{ ...first, share: 0 }] };
      trialView([before, after], edit);
      const text = (cls: string) => nodes.filter((x) => x.className === cls).map((x) => x.textContent.trim());
      expect(text('better')).toEqual(['(+1)', '(-20)']);
      expect(text('worse')).toEqual(['(-2)']);
      const rows = nodes.filter((x) => x.className === 'rtrial-chip');
      expect(rows.length).toBeGreaterThan(1);
      for (const row of rows) row.onclick?.();
      expect(edit).toHaveBeenCalledExactlyOnceWith({ tab: 'chips', role: first.role, n: first.n });
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
