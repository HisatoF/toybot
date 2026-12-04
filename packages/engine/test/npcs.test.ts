// NPC の構成が出られる形か（重量の上限内か、ADR-184）を確かめる。NPC を足したときの書き間違いを止める
import { describe, expect, it } from 'vitest';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { stats } from '../src';

describe('NPC の構成', () => {
  it('NPC は全員、重量の上限内で、試合に出られる', () => {
    const bad = NPCS.filter((n) => !stats(GAME_DATA, n).valid).map((n) => n.name);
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
