import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEAGUES } from '@toybot/data';
import { promoOf } from '@toybot/economy';
import { npc } from './watch-build';
import { chapterScript, earned, firstLook, leagueStory, prizeBadge } from './league-story';
import type { NextMatch } from './menu-panels';

const tin = LEAGUES[0];
const next = (league: number, beaten: number, retry = false): NextMatch => {
  const lg = LEAGUES[league];
  return { opp: npc(lg.npcs[beaten])!, league: lg, beaten, retry };
};
const ROUNDS = tin.npcs.map((_, k) => leagueStory(0, next(0, k)));

describe('ブリキリーグの物語（ADR-312）', () => {
  it('初戦の後に最後の相手が居すわり、最後の試合では席を降りて、バッジを付けた相手になる', () => {
    expect(ROUNDS.map((r) => r.chapter)).toEqual([undefined, 'arrive', undefined, undefined, 'boss']);
    expect(ROUNDS.map((r) => r.state.boss?.build.name)).toEqual([
      undefined,
      promoOf(tin),
      promoOf(tin),
      promoOf(tin),
      undefined,
    ]);
    expect(ROUNDS.map((r) => r.state.badge)).toEqual([undefined, 'tin', 'tin', 'tin', 'tin']);
    // 最後の試合の相手が、居すわっていた相手と同じ
    expect(next(0, tin.npcs.length - 1).opp.name).toBe(promoOf(tin));
  });

  it('勝つたびに観客が増え、増えたぶんだけが席へ戻ってくる。最後の試合の前に全員がそろう', () => {
    const share = ROUNDS.slice(1).map((r) => r.state.crowd!);
    expect(share[0]).toBeLessThan(0.2);
    expect(share.at(-1)).toBeCloseTo(1);
    share.forEach((s, i) => {
      if (i) expect(s).toBeGreaterThan(share[i - 1]);
      expect(ROUNDS[i + 1].state.back).toBeCloseTo(i ? s - share[i - 1] : 0);
    });
  });

  it('負けて挑み直すときは、同じ数の観客がはじめから席にいる', () => {
    const again = leagueStory(0, next(0, 3, true)).state;
    expect(again.back).toBe(0);
    expect(again.crowd).toBe(ROUNDS[3].state.crowd);
  });

  it('ケースには、勝ち抜いた 1 周目のリーグのバッジだけが入る', () => {
    expect(LEAGUES.map((_, i) => earned(i).length)).toEqual([0, 1, 2, 3, 4, 4, 4, 4]);
    expect(earned(LEAGUES.length)).toEqual(['tin', 'windup', 'rc', 'champ']);
    // 物語のあるリーグだけ、優勝の場面でバッジをはめる
    expect(LEAGUES.filter(prizeBadge).map((l) => l.key)).toEqual(['tin']);
    expect(leagueStory(5, next(5, 2))).toEqual({ state: { badges: earned(5) } });
  });

  it('せりふには相手の名前が入り、読める長さで出る', () => {
    for (const chapter of ['arrive', 'boss'] as const) {
      const { lines, beats, end } = chapterScript(tin, chapter);
      expect(lines[0].text()).toContain(promoOf(tin));
      for (const l of lines) {
        expect(l.text()).not.toContain('{0}');
        expect(l.to - l.from).toBeGreaterThan(1.6);
        expect(l.to).toBeLessThan(end);
      }
      expect(beats.every((b, i) => !i || b.at >= beats[i - 1].at)).toBe(true);
      expect(end).toBeLessThan(8);
    }
  });
});

describe('場面は 1 回だけ', () => {
  afterEach(() => vi.unstubAllGlobals());
  it('見た場面を覚え、壊れた保存や、保存できない所でも止まらない', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => void store.set(k, v),
    });
    expect(firstLook(tin, 'arrive')).toBe(true);
    expect(firstLook(tin, 'arrive')).toBe(false);
    expect(firstLook(tin, 'boss')).toBe(true);
    store.set('toybot.story.v1', '{こわれた');
    expect(firstLook(tin, 'arrive')).toBe(true);
    vi.stubGlobal('localStorage', {
      getItem: () => {
        throw new Error('使えない');
      },
      setItem: () => {
        throw new Error('使えない');
      },
    });
    expect(firstLook(tin, 'boss')).toBe(true);
  });
});
