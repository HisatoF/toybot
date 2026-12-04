import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import { partKind } from './part-icons';

describe('パーツの絵', () => {
  it('「なし」以外のパーツには、どれも絵が付く（data に足すだけで絵が決まる）', () => {
    for (const [slot, parts] of Object.entries(GAME_DATA.parts))
      for (const [k, p] of Object.entries(parts)) expect([k, partKind(slot, p) === 'none']).toEqual([k, k === 'none']);
  });
  it('異なるパーツは同じ絵を使わない（ADR-182）', () => {
    const seen = new Map<string, string>();
    const twins: string[] = [];
    for (const [slot, parts] of Object.entries(GAME_DATA.parts))
      for (const [k, p] of Object.entries(parts)) {
        const kind = partKind(slot, p);
        if (kind === 'none') continue;
        if (seen.has(kind)) twins.push(`${seen.get(kind)} と ${slot}.${k}（${kind}）`);
        else seen.set(kind, `${slot}.${k}`);
      }
    expect(twins).toEqual([]);
  });
  it('性質から選ぶ: 近接・光線・足回り', () => {
    expect(partKind('main', GAME_DATA.parts.main.hammer)).toBe('melee');
    expect(partKind('main', GAME_DATA.parts.main.laser)).toBe('beam');
    expect(partKind('legs', GAME_DATA.parts.legs.treads)).toBe('treads');
  });
});
