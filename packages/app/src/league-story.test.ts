import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEAGUES } from '@toybot/data';
import { promoOf } from '@toybot/economy';
import { npc } from './watch-build';
import { chapterScript, earned, firstLook, inCase, leagueStory, prizeBadge, robbed } from './league-story';
import { badgeRow } from './badge-row';
import { setLang } from './i18n';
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

  it('2 周目は、はじめから満員で、相手があやまりに来て挑んでくる', () => {
    for (let i = 4; i < LEAGUES.length; i++) {
      const { state, chapter } = leagueStory(i, starred(i, 0));
      expect(chapter).toBe('arrive');
      expect(state).toMatchObject({ crowd: 1, back: 0, badge: LEAGUES[i].key });
    }
  });

  it('いたずら団がバッジを持っていくのは、ブリキリーグに着いたときの 1 回だけ。それまではケースに 4 つある', () => {
    const states = LEAGUES.flatMap((lg, i) => lg.npcs.map((_, k) => leagueStory(i, next(i, k)).state));
    expect(states.map((s) => !!s.heist).indexOf(true)).toBe(1);
    expect(states.filter((s) => s.heist)).toHaveLength(1);
    expect(ROUNDS[0].state.badges).toHaveLength(4);
    expect(ROUNDS[1].state.badges).toHaveLength(0);
    // 着く前は、メニューにケースを出さない。机の奥のケースは、試合の種類が違っても同じ
    expect(robbed({ league: 0, beaten: 0 })).toBe(false);
    expect(inCase({ league: 0, beaten: 0 })).toHaveLength(4);
    expect(badgeRow(0, 0)).toEqual([]);
    // 着いた場面を見るか、2 人目に勝つと、もう持っていかれている
    expect(robbed({ league: 0, beaten: 1 })).toBe(false);
    expect(robbed({ league: 0, beaten: 2 })).toBe(true);
    expect(inCase({ league: 0, beaten: 2 })).toEqual([]);
    expect(inCase({ league: 2, beaten: 0 })).toEqual(['tin', 'windup']);
  });

  /** 1 周目を通して、せりふを順に並べる */
  const tale = (from: number, to: number) =>
    LEAGUES.slice(from, to).flatMap((lg) => [
      ...(['arrive', 'boss'] as const).flatMap((c) => chapterScript(lg, c).lines.map((l) => l.text())),
      ...leagueScript(lg, leagueShow(lg)).lines.map((l) => l.text()),
    ]);
  it.each([
    ['ja', 'いたずら団', 'バッジ', /あやまり|仲直り/],
    ['en', 'Mischief Gang', 'badge', /sorry|make up|friends/],
  ] as const)('%s: 1 周目は同じ相手とバッジの話でつながり、2 周目は仲直りの話になる', (lang, gang, thing, peace) => {
    vi.stubGlobal('document', { documentElement: {} });
    setLang(lang);
    const first = tale(0, 4),
      second = tale(4, 8);
    // 1 リーグに 6 つずつで、同じ文をくり返さない
    expect(new Set(first).size).toBe(24);
    // どのリーグにも、だれが相手かと、何のために勝つかが出る
    for (let i = 0; i < 4; i++) {
      const own = first.slice(i * 6, i * 6 + 6).join();
      expect(own, LEAGUES[i].key).toContain(gang);
      expect(own.toLowerCase(), LEAGUES[i].key).toContain(thing.toLowerCase());
    }
    expect(second.join()).not.toContain(gang);
    expect(second.join()).toMatch(peace);
    setLang('ja');
    vi.unstubAllGlobals();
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
      expect(scripts.flatMap((s) => s.lines.map((l) => l.text())).join(), lg.key).toContain(promoOf(lg));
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
