import { describe, expect, it, vi } from 'vitest';
import { COACH, DEFAULT_BUILD, GAME_DATA, NPCS, SHOP } from '@toybot/data';
import { chassisOf, itemsOf, startWallet } from '@toybot/economy';
import { simWithChipReview } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { ANSWER_RUN, applyFix, clueOf, coachView } from './coach';
import { leagueCoach, type Lesson } from './coach-lesson';
import { setLang, t } from './i18n';
import { COACH_HINTS, COACH_NEAR } from './i18n-coach';
import { recordOf } from './match-record';
import { resultActions, resultRows } from './result';
import { restoreTrial, trialChanges } from './trial-changes';

const me = structuredClone(DEFAULT_BUILD);
me.chips.mv.push({ if: 'always', do: 'strafe' });
const owned = startWallet(SHOP, itemsOf(me, chassisOf(GAME_DATA, me)));
const actions = () => ({
  retry: vi.fn<(next: Build, lesson: Lesson) => void>(),
  restore: vi.fn<(old: Build) => void>(),
  shop: vi.fn(),
});
const play = (a: Build, seed: number) => {
  const b = NPCS.find((n) => n.name === 'ネライ')!;
  const { result } = simWithChipReview(GAME_DATA, a, b, 'open', seed);
  return { ...recordOf(result, { a, b, stage: 'open', seed }), result };
};

describe('ブリキリーグの再戦案内', () => {
  it('変更前に差分を見せ、提案を押した次の試合でだけ前の記録と比べて戻せる', () => {
    const wallet = structuredClone(owned);
    const before = structuredClone(me);
    const go = actions();
    const first = play(me, 6);
    expect(first.result.win).toBe(1);
    // 1 敗目は手がかりだけ。2 敗目から「直し方を見る」で開け、3 回続けて負けると初めから出る（ADR-307・317）
    const text = '遠くにいると狙い撃ちされます。';
    expect(leagueCoach(first.rec, first.result, wallet, go)).toEqual({ text });
    const clue = leagueCoach(first.rec, first.result, wallet, go, undefined, 2)!;
    expect(clue).toEqual({ text, answer: expect.anything() });
    const tip = clue.answer!;
    const third = leagueCoach(first.rec, first.result, wallet, go, undefined, ANSWER_RUN)!;
    expect(third).toMatchObject({ text: tip.text, changes: tip.changes, btn: { label: tip.btn!.label } });
    expect(third.answer).toBeUndefined();
    expect(tip.changes).toEqual(trialChanges(before, applyFix(me, COACH['ネライ'].fix!)));
    expect(go.retry).not.toHaveBeenCalled();
    tip.btn!.run();
    expect(go.retry).toHaveBeenCalledTimes(1);
    const [next, lesson] = go.retry.mock.calls[0];
    expect(lesson.original).toEqual(before);
    expect(lesson.original.chips).not.toBe(me.chips);
    const second = play(next, 10);
    expect(second.result.win).toBe(0);
    const won = leagueCoach(second.rec, second.result, wallet, go, lesson)!;
    expect(won.changes).toEqual(tip.changes);
    expect(won.retry).toMatchObject({ won: true, before: 75, now: 511 });
    expect(won.btn).toBeUndefined();
    expect(leagueCoach(second.rec, second.result, wallet, go)).toBeUndefined();
    expect(leagueCoach(second.rec, second.result, wallet, go, { ...lesson, npc: '別の相手' })).toBeUndefined();
    expect(
      leagueCoach(second.rec, second.result, wallet, go, { ...lesson, original: { ...before, name: '別の機体' } }),
    ).toBeUndefined();
    expect(go.restore).not.toHaveBeenCalled();
    won.retry!.restore!();
    expect(go.restore).toHaveBeenCalledWith(before);
    expect(restoreTrial(go.restore.mock.calls[0][0], next, wallet)).toEqual(before);
    expect(me).toEqual(before);
    expect(wallet).toEqual(owned);
  });
  it('直し方がある相手の手がかりは「なぜ負けたか」の 1 文だけで、直し方の言葉を含まない（ADR-307）', () => {
    const near: Build = { ...me, main: 'hammer' };
    vi.stubGlobal('document', { documentElement: { lang: 'ja' } });
    for (const lang of ['ja', 'en'] as const) {
      setLang(lang);
      for (const [npc, { fix }] of Object.entries(COACH))
        for (const b of [me, near]) {
          const clue = clueOf(npc, b);
          const full = ((b === near && COACH_NEAR[npc]) || COACH_HINTS[npc])![lang];
          if (!fix) expect(clue, npc).toBe(full);
          else {
            expect(full.startsWith(clue) && clue.length < full.length, npc).toBe(true);
            expect(clue, npc).toMatch(/^[^。.]+[。.]$/);
          }
        }
    }
    setLang('ja');
    vi.unstubAllGlobals();
  });
  it('バラバラでつまずいたら今の構成のまま再挑戦を主ボタンにする', () => {
    const go = { retry: vi.fn<(next: Build) => void>(), shop: vi.fn() };
    const coach = coachView('バラバラ', false, me, owned.owned, go);
    expect(coach?.text).toBeTruthy();
    expect(coach?.btn).toBeUndefined();
    const again = vi.fn();
    resultActions({ mine: true, rematch: 'loss', coach, win: 1 }, vi.fn(), vi.fn(), again).at(-1)!.run();
    expect(again).toHaveBeenCalledOnce();
    expect(go.retry).not.toHaveBeenCalled();
    expect(coachView('バラバラ', true, me, owned.owned, go)).toBeUndefined();
  });
  it('下にあるチップを重複させず先頭へ移す。変更のない勧めは繰り返さない', () => {
    const go = { retry: vi.fn<(next: Build) => void>(), shop: vi.fn() };
    coachView('モチモチ号', false, me, owned.owned, go)!.btn!.run();
    const [next] = go.retry.mock.calls[0];
    expect(next.chips.mv).toEqual([me.chips.mv.at(-1), ...me.chips.mv.slice(0, -1)]);
    expect(coachView('モチモチ号', false, next, owned.owned, go)).toEqual({ text: t('coachAlready') });
  });
  it('盾やサブ武器が使えないときは装備の案内だけを出す', () => {
    const go = { retry: vi.fn<(next: Build) => void>(), shop: vi.fn() };
    expect(coachView('ガジェットくん', false, { ...me, defense: 'none' }, owned.owned, go)).toEqual({
      text: t('coachShield'),
    });
    expect(coachView('ネライ', false, { ...me, sub: 'none' }, owned.owned, go)).toEqual({
      text: t('coachPresetParts'),
    });
  });
  it('ジャンプを含む試合でも命中率は攻撃の内訳と一致する', () => {
    const { result, stats } = play(me, 6);
    expect(result.M[1].hits).toBeGreaterThan(result.M[1].shots);
    const row = resultRows(stats)[1];
    expect(row.left.text).toBe('71%');
    expect(row.right.text).toBe('100%');
    const replay = { ...stats[1], hits: 7, shots: 4 };
    expect(resultRows([stats[0], replay])[1]).toEqual(row);
    expect(resultRows([stats[0], { ...replay, stop: undefined }])[1].right.text).toBe('—');
  });
});
