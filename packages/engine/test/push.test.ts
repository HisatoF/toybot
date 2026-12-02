import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { GameData } from '@toybot/types';
import { sim } from '../src';
import { pushShare } from '../src/push';
import type { Machine } from '../src/state';
import type { World } from '../src/world';

/** 押し込みと壁ばさみ（ADR-171）。hisato: カードで「L の押し込みだけ」 */
const P = GAME_DATA.rules.push!;
const m = (weight: number) => ({ s: { weight } }) as unknown as Machine;

describe('押し込みと壁ばさみ', () => {
  it('重なりは重さの比で分けて解く（軽い方が多く下がる）。規則がなければ半分ずつ', () => {
    expect(pushShare({ push: P } as unknown as World, m(70), m(30))).toBeCloseTo(0.7, 6);
    expect(pushShare({ push: null } as unknown as World, m(70), m(30))).toBe(0.5);
  });

  it('重い詰め役は、軽い相手を壁に挟んで傷を入れる。規則がなければ挟みの傷は出ない', () => {
    const heavy = NPCS.find((n) => n.name === 'ドスコイ')!;
    const lights = NPCS.filter((n) => n.frame !== 'L');
    const off: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete off.rules.push;
    let on = 0,
      none = 0;
    for (const l of lights) {
      const pins = (d: GameData) =>
        (sim(d, heavy, l, 'open', 5, true).E as { kind?: string; hit?: boolean }[]).filter(
          (e) => e.hit && e.kind === 'pin',
        ).length;
      on += pins(GAME_DATA);
      none += pins(off);
    }
    expect(on).toBeGreaterThan(0);
    expect(none).toBe(0);
  });
});
