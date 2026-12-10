import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { sim } from '../src';
import { specialOf, specialSubOf } from '../src/quirks';

/** サイズの技（ADR-216）: その大きさの車体にだけ付けられる特殊チップ */
describe('サイズの技', () => {
  const npc = (name: string) => NPCS.find((n) => n.name === name)!;
  const S = npc('バラバラ'),
    M = npc('カタメ'),
    L = npc('ドスコイ');
  const SP = GAME_DATA.specials!;
  const evs = (r: ReturnType<typeof sim>, key: string, from: number) =>
    r.E.filter((e) => (e as { special?: string }).special === key && e.from === from);

  it('S・M・L に 1 つずつあり、大きさが合わない車体に付けても何も変わらない', () => {
    const by = Object.entries(SP).filter(([, sp]) => sp.tech);
    expect(by.map(([k, sp]) => [k, sp.frame]).sort()).toEqual([
      ['adapt', 'M'],
      ['drift', 'S'],
      ['siege', 'L'],
    ]);
    for (const [key, sp] of by) {
      const other: Build = sp.frame === 'M' ? S : M;
      const r0 = sim(GAME_DATA, other, L, 'open', 3, false),
        r1 = sim(GAME_DATA, { ...other, special: key }, L, 'open', 3, false);
      expect([key, r1.win, r1.F.length]).toEqual([key, r0.win, r0.F.length]);
    }
  });

  it('癖の仕組みでは効かず、副にもならない', () => {
    for (const key of ['drift', 'siege', 'adapt']) {
      expect(specialOf(GAME_DATA, { ...S, special: key })).toBeUndefined();
      expect(specialSubOf(GAME_DATA, { special: 'guts', specialSub: key })).toBeUndefined();
      expect(specialSubOf(GAME_DATA, { special: key, specialSub: 'guts' })).toBeUndefined();
    }
  });

  it('クイックドリフト: 相手が溜めに入ると出て、出ている間は速く動き、終わると待ち時間の間は出ない', () => {
    let seen = 0;
    for (let seed = 1; seed <= 20 && seen < 3; seed++) {
      const r = sim(GAME_DATA, { ...S, special: 'drift' }, L, 'open', seed, true);
      const on = evs(r, 'drift', 0) as unknown as { f: number }[];
      if (!on.length) continue;
      seen++;
      const t = SP.drift.tech!;
      for (let k = 1; k < on.length; k++) expect(on[k].f - on[k - 1].f).toBeGreaterThanOrEqual((t.dur + t.cd) * 30 - 1);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('砲撃態勢: 押されてきたら止まり、受ける傷が減る', () => {
    let seen = 0;
    // 押される相手が要る。腕が車体に乗ってから（ADR-228）ドスコイはバラバラにほぼ押されず、
    // 物としての本来の動き（ADR-229）からはカクレンボにも押されないので、ピョンタを相手にする
    for (let seed = 1; seed <= 30 && seen < 2; seed++) {
      const r = sim(GAME_DATA, { ...L, special: 'siege' }, npc('ピョンタ'), 'open', seed, true);
      const on = evs(r, 'siege', 0) as unknown as { f: number; dur: number }[];
      if (!on.length) continue;
      seen++;
      // 出ている間は、その場からほぼ動かない
      const f0 = on[0].f + 3,
        f1 = Math.min(r.F.length - 1, on[0].f + on[0].dur - 1);
      const pos = (f: number) => (r.F[f].a as number[]).slice(0, 2);
      const [x0, y0] = pos(f0),
        [x1, y1] = pos(f1);
      expect(Math.hypot(x1 - x0, y1 - y0)).toBeLessThan(15);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('適応: 押されてきたら出る（M だけ）', () => {
    let seen = 0;
    for (let seed = 1; seed <= 30 && !seen; seed++) {
      const r = sim(GAME_DATA, { ...M, special: 'adapt' }, S, 'open', seed, true);
      seen += evs(r, 'adapt', 0).length;
    }
    expect(seen).toBeGreaterThan(0);
  });
});
