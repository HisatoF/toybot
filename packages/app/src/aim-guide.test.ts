import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { aimGuideSpec } from './aim-guide';

describe('主武器の向きのガイドの形（ADR-227）', () => {
  it('近接主武器は発射角が射撃の2倍で、届く距離は相手の半径を描画で足す', () => {
    const drill = NPCS.find((n) => n.main === 'drill')!;
    const g = aimGuideSpec(drill);
    expect(g.melee).toBe(true);
    expect(g.arc).toBe(GAME_DATA.rules.facing!.arc * 2);
    expect(g.range).toBeGreaterThan(0);
  });
  it('射撃の主武器は rules.facing.arc の半角', () => {
    const gun = NPCS.find((n) => !GAME_DATA.parts.main[n.main]?.melee && !GAME_DATA.parts.main[n.main]?.arc)!;
    const g = aimGuideSpec(gun);
    expect(g.melee).toBe(false);
    expect(g.arc).toBe(GAME_DATA.rules.facing!.arc);
  });
});
