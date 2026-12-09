import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '../src';
import { specialSubOf } from '../src/quirks';

/** 特殊チップ（1枚だけ付ける切り札）: 付けた側だけに、きっかけから数秒だけ効く */
describe('特殊チップ', () => {
  const a = NPCS.find((n) => n.name === 'カタメ')!,
    b = NPCS.find((n) => n.name === 'ドスコイ')!;
  const FPS = 30;
  const run = (special: string | undefined, seed = 7) =>
    sim(GAME_DATA, special ? { ...a, special } : a, b, 'open', seed, true);
  const ev = (r: ReturnType<typeof run>, key: string) =>
    r.E.filter((e) => (e as { special?: string }).special === key) as unknown as {
      f: number;
      from: number;
      dur: number;
    }[];

  it('付けていない構成は、今までと同じ結果（特殊チップの出来事も出ない）', () => {
    const r = run(undefined);
    // 相手（ドスコイ）はサイズの技を持つので、付けていない側（先手）の出来事だけを見る
    expect(r.E.some((e) => 'special' in e && e.from === 0)).toBe(false);
    // 付けても、効き始めるまでは同じ試合になる（底力は耐久が3割を切るまで何もしない）
    const g = run('guts');
    const at = ev(g, 'guts')[0]?.f ?? g.F.length;
    for (const f of [0, Math.floor(at / 2), Math.max(0, at - 2)])
      expect((g.F[f].a as number[]).slice(0, 3)).toEqual((r.F[f].a as number[]).slice(0, 3));
  });

  /** 底力が効き始める試合の種（負けかけないと効かないので、効く種を探す） */
  const gutsSeed = () => {
    for (let seed = 1; seed <= 40; seed++) if (ev(run('guts', seed), 'guts').length) return seed;
    throw new Error('底力が効く試合がない');
  };

  it('底力: 耐久が初めて3割以下になったフレームに1回だけ効き始め、5秒ぶんの長さを持つ', () => {
    const g = run('guts', gutsSeed());
    const hits = ev(g, 'guts');
    expect(hits.length).toBe(1);
    expect(hits[0].from).toBe(0);
    expect(hits[0].dur).toBe(5 * FPS);
    const max = (g.F[0].a as number[])[2];
    const hp = (f: number) => (g.F[f].a as number[])[2];
    expect(hp(hits[0].f)).toBeLessThanOrEqual(max * 0.3);
    expect(hp(hits[0].f - 1)).toBeGreaterThan(max * 0.3);
  });

  it('効き終わりも残す: ロケットスタートは始めに効き始め、6 秒後に spEnd（画面は、その間を効果中として描く）', () => {
    const g = run('opening');
    const on = ev(g, 'opening');
    const off = g.E.filter((e) => (e as { spEnd?: string }).spEnd === 'opening') as unknown as { f: number }[];
    expect(on.map((e) => e.f)).toEqual([0]);
    expect(g.F.length).toBeGreaterThan(6 * FPS + 10);
    expect(off.length).toBe(1);
    expect(off[0].f).toBeGreaterThanOrEqual(6 * FPS);
    expect(off[0].f).toBeLessThanOrEqual(6 * FPS + 2);
  });

  it('底力が効いている間は、与える傷が増える（効き始めてから最初の命中を、付けない試合の同じ命中と比べる）', () => {
    type Hit = { f: number; from: number; hit?: boolean; dmg?: number; kind?: string };
    let n = 0;
    for (let seed = 1; seed <= 40 && n < 4; seed++) {
      const g = run('guts', seed),
        r = run(undefined, seed);
      const on = ev(g, 'guts')[0];
      if (!on) continue;
      // 効き始めるまでは同じ試合なので、そのあと最初に当てた一発は、同じフレームの同じ攻撃になる
      const first = (E: readonly unknown[]) =>
        (E as Hit[]).find((e) => e.f > on.f && e.from === 0 && e.hit && (e.dmg ?? 0) > 0);
      const hg = first(g.E),
        hr = first(r.E);
      if (!hg || !hr || hg.f > on.f + on.dur) continue;
      expect([hg.f, hg.kind]).toEqual([hr.f, hr.kind]);
      expect(hg.dmg!).toBeGreaterThan(hr.dmg!);
      n++;
    }
    expect(n).toBeGreaterThan(0);
  });

  it('ロケットスタート: 試合の最初のフレームから効く', () => {
    const hits = ev(run('opening'), 'opening');
    expect(hits.length).toBe(1);
    expect(hits[0].f).toBe(0);
  });

  it('データにある特殊チップは、どれも付けて試合ができる', () => {
    for (const key of Object.keys(GAME_DATA.specials ?? {})) {
      const r = run(key, 3);
      expect([key, r.t > 0]).toEqual([key, true]);
    }
  });

  it('15 種類（サイズの技を除く）あり、主と副はどちらも同じ表から選ぶ。副は自分のきっかけで、弱く（rules.specialSub 倍）効く', () => {
    const S = Object.fromEntries(Object.entries(GAME_DATA.specials!).filter(([, sp]) => !sp.tech)),
      k = GAME_DATA.rules.specialSub!;
    expect(Object.keys(S).length).toBe(15);
    expect(k).toBeGreaterThan(0);
    expect(k).toBeLessThan(1);
    for (const [key, sp] of Object.entries(S)) {
      const main = Object.keys(S).find((x) => x !== key)!;
      const q = specialSubOf(GAME_DATA, { ...a, special: main, specialSub: key })!;
      // きっかけと長さは元のまま。倍率は 1 からの差を縮め、回復は量を縮める
      expect([key, q.when, q.dur]).toEqual([key, sp.when, sp.dur]);
      expect(q.v).toBeCloseTo(sp.eff === 'heal' ? sp.v * k : 1 + (sp.v - 1) * k, 9);
    }
    // 主がない・主と同じ副は効かない
    expect(specialSubOf(GAME_DATA, { ...a, specialSub: 'guts' })).toBeUndefined();
    expect(specialSubOf(GAME_DATA, { ...a, special: 'guts', specialSub: 'guts' })).toBeUndefined();
    // 副（ロケットスタート）は、主（底力）が効く前でも、試合の最初のフレームから効き始める。合図には sub の印
    const r = sim(GAME_DATA, { ...a, special: 'guts', specialSub: 'opening' }, b, 'open', 7, true);
    const subs = r.E.filter((e) => (e as { sub?: boolean }).sub) as unknown as { f: number; special: string }[];
    expect(subs[0]).toMatchObject({ f: 0, special: 'opening' });
  });

  it('巻き直し（効き目 heal）: 耐久が初めて3割以下になった時に1回だけ、耐久が上限の v 倍回復する', () => {
    const heal = GAME_DATA.specials!.rewind.v;
    let seen = 0;
    for (let seed = 1; seed <= 40 && seen < 3; seed++) {
      const g = sim(GAME_DATA, { ...a, special: 'rewind' }, b, 'open', seed, true);
      const hits = g.E.filter((e) => (e as { special?: string }).special === 'rewind') as unknown as {
        f: number;
        heal?: number;
      }[];
      if (!hits.length) continue;
      seen++;
      expect(hits.length).toBe(1);
      const max = g.M[0].s.hp;
      expect(hits[0].heal!).toBeGreaterThan(0);
      expect(hits[0].heal!).toBeLessThanOrEqual(Math.round(max * heal));
    }
    expect(seen).toBeGreaterThan(0);
  });
});
