import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEAGUES } from '@toybot/data';
import { promoOf } from '@toybot/economy';
import { npc } from './watch-build';
import { chapterScript, earned, firstLook, leagueStory, prizeBadge } from './league-story';
import { leagueScript, leagueShow } from './league-show';
import type { NextMatch } from './menu-panels';
import type { StarView } from './star-view';

const tin = LEAGUES[0];
const next = (league: number, beaten: number, retry = false): NextMatch => {
  const lg = LEAGUES[league];
  return { opp: npc(lg.npcs[beaten])!, league: lg, beaten, retry };
};
/** 星のリーグの次の試合。have = 集めた星、foe = 相手の番号、bits = 直前の試合で付いた星の印 */
const starred = (league: number, have: number, foe = 0, bits = 0): NextMatch => {
  const lg = LEAGUES[league];
  const stars = { need: lg.stars!.need, have, ...(bits ? { fresh: { name: lg.npcs[0], bits } } : {}) };
  return { ...next(league, foe), stars: stars as unknown as StarView };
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

  it('ケースには、勝ち抜いたリーグのバッジが入り、2 周目は同じくぼみの金のバッジに入れ替わる', () => {
    expect(LEAGUES.map((_, i) => earned(i).length)).toEqual([0, 1, 2, 3, 4, 4, 4, 4]);
    expect([...earned(5)].sort()).toEqual(['champ', 'rc', 'tin2', 'windup']);
    expect(earned(LEAGUES.length)).toEqual(['tin2', 'windup2', 'rc2', 'champ2']);
    // どのリーグの優勝でも、そのリーグのバッジをはめる
    for (const lg of LEAGUES) {
      expect(prizeBadge(lg)).toBe(lg.key);
      expect(leagueShow(lg).badge).toBe(lg.key);
    }
  });
});

describe('ほかのリーグの物語（ADR-313）', () => {
  it('ゼンマイリーグは着いてすぐ居すわられ、倒した人数で観客が戻る', () => {
    const lg = LEAGUES[1];
    const rounds = lg.npcs.map((_, k) => leagueStory(1, next(1, k)));
    expect(rounds.map((r) => r.chapter)).toEqual(['arrive', ...lg.npcs.slice(2).map(() => undefined), 'boss']);
    expect(rounds[0].state.crowd).toBeLessThan(0.2);
    expect(rounds.at(-1)!.state.crowd).toBeCloseTo(1);
    expect(rounds[0].state.boss?.build.name).toBe(promoOf(lg));
    expect(rounds[0].state.badges).toEqual(['tin']);
  });

  it.each([2, 3])('星のリーグ %i は、集めた星の割合で観客が戻り、昇格戦の前に全員がそろう', (i) => {
    const lg = LEAGUES[i],
      need = lg.stars!.need;
    expect(leagueStory(i, starred(i, 0)).chapter).toBe('arrive');
    // 相手の並びでなく、星の数で決まる
    expect(leagueStory(i, starred(i, 0, 3)).state.crowd).toBe(leagueStory(i, starred(i, 0)).state.crowd);
    let was = 0;
    for (let have = 0; have <= need; have++) {
      const { state, chapter } = leagueStory(i, starred(i, have));
      expect(state.crowd!).toBeGreaterThan(was);
      if (have) expect(chapter).toBeUndefined();
      expect(state.boss?.build.name).toBe(promoOf(lg));
      was = state.crowd!;
    }
    expect(was).toBeCloseTo(1);
    // 直前に付いた星のぶんだけが、席へ戻ってくる
    const two = leagueStory(i, starred(i, 5, 0, 5)).state;
    expect(two.back).toBeCloseTo(two.crowd! - leagueStory(i, starred(i, 3)).state.crowd!);
    expect(leagueStory(i, starred(i, 5)).state.back).toBe(0);
    const promo = leagueStory(i, starred(i, need, lg.npcs.length - 1));
    expect(promo.chapter).toBe('boss');
    expect(promo.state.boss).toBeUndefined();
  });

  it('2 周目は、はじめから満員で、相手が金のバッジを付けて挑んでくる', () => {
    for (let i = 4; i < LEAGUES.length; i++) {
      const { state, chapter } = leagueStory(i, starred(i, 0));
      expect(chapter).toBe('arrive');
      expect(state).toMatchObject({ crowd: 1, back: 0, badge: LEAGUES[i].key });
    }
  });

  it('どのリーグのせりふにも相手の名前が入り、読める長さで、音の順に並ぶ', () => {
    const lines = new Set<string>();
    for (const lg of LEAGUES) {
      const scripts = (['arrive', 'boss'] as const).map((c) => chapterScript(lg, c));
      for (const { lines: said, beats, end } of [...scripts, leagueScript(lg, leagueShow(lg))]) {
        for (const l of said) {
          expect(l.text()).not.toContain('{0}');
          expect(l.to - l.from).toBeGreaterThan(1.6);
          expect(l.to).toBeLessThan(end);
        }
        expect(beats.every((b, k) => b.at >= 0 && (!k || b.at >= beats[k - 1].at))).toBe(true);
        expect(end).toBeLessThan(8);
      }
      for (const { lines: said } of scripts) expect(said.map((l) => l.text()).join(), lg.key).toContain(promoOf(lg));
      lines.add(scripts[0].lines[0].text());
    }
    expect(lines.size).toBe(LEAGUES.length);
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
