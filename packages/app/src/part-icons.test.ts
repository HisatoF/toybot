import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import { partKind } from './part-icons';

describe('パーツの絵', () => {
  it('「なし」以外のパーツには、どれも絵が付く（data に足すだけで絵が決まる）', () => {
    for (const [slot, parts] of Object.entries(GAME_DATA.parts))
      for (const [k, p] of Object.entries(parts)) expect([k, partKind(slot, p) === 'none']).toEqual([k, k === 'none']);
  });
  it('性質から選ぶ: 近接・光線・足回り', () => {
    expect(partKind('main', GAME_DATA.parts.main.hammer)).toBe('melee');
    expect(partKind('main', GAME_DATA.parts.main.laser)).toBe('beam');
    expect(partKind('legs', GAME_DATA.parts.legs.treads)).toBe('treads');
  });
});
