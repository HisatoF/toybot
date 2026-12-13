// NPC の構成が出られる形か（重量の上限内か、ADR-184）を確かめる。NPC を足したときの書き間違いを止める
import { describe, expect, it } from 'vitest';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { actUsable, stats } from '../src';

describe('NPC の構成', () => {
  it('NPC は全員、重量の上限内で、試合に出られる', () => {
    const bad = NPCS.filter((n) => !stats(GAME_DATA, n).valid).map((n) => n.name);
    expect(bad).toEqual([]);
  });

  it('NPC の作戦でパーツを必要とする行動は、その機体の装備で選べる', () => {
    const bad: string[] = [];
    for (const n of NPCS) {
      const { acts } = stats(GAME_DATA, n);
      for (const list of Object.values(n.chips))
        for (const c of list) {
          if (!actUsable(GAME_DATA, c.do, acts)) bad.push(`${n.name}（${c.if} → ${c.do}）`);
        }
    }
    expect(bad).toEqual([]);
  });
});

describe('2周目のリーグ（ADR-118）', () => {
  it('2周目のリーグは1周目と同じ並びの強化版「改」で、全員が NPC にいる', () => {
    const first = LEAGUES.filter((l) => !l.lap);
    const second = LEAGUES.filter((l) => l.lap === 2);
    expect(second.map((l) => l.npcs)).toEqual(first.map((l) => l.npcs.map((n) => n + '改')));
    const names = new Set(NPCS.map((n) => n.name));
    expect(second.flatMap((l) => l.npcs).filter((n) => !names.has(n))).toEqual([]);
  });
});

describe('NPC の作戦幅（P1-2）', () => {
  it('チーム専用を除く条件と、全ての行動を、NPC の誰かが使っている', () => {
    const conds = new Set<string>();
    const acts = new Set<string>();
    for (const n of NPCS)
      for (const list of Object.values(n.chips))
        for (const c of list) {
          conds.add(c.if);
          acts.add(c.do);
        }
    const soloConds = Object.entries(GAME_DATA.conditions)
      .filter(([, d]) => d.g !== 'チーム')
      .map(([k]) => k);
    expect(soloConds.filter((k) => !conds.has(k))).toEqual([]);
    expect(Object.keys(GAME_DATA.actions).filter((k) => !acts.has(k))).toEqual([]);
  });

  it('ねらい撃ちボウとロケット砲台を使う NPC がいる', () => {
    expect(NPCS.some((n) => n.main === 'bow')).toBe(true);
    expect(NPCS.some((n) => n.device === 'rocketpod')).toBe(true);
  });
});
