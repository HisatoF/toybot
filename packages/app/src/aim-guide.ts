/**
 * 開発用の主武器の向きのガイド（ADR-227）の形を、構成から作る。
 * 届く距離は大きさに合わせた主武器の射程、撃てる向きの半角はエンジンと同じ決め方（パーツの arc → 近接は rules の2倍 → rules.facing.arc）。
 */
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { AimGuideSpec } from '@toybot/render';
import type { Build } from '@toybot/types';

export function aimGuideSpec(b: Build): AimGuideSpec {
  const w = stats(GAME_DATA, b).p.main,
    base = GAME_DATA.rules.facing?.arc ?? 180,
    melee = !!w.melee;
  return { range: w.range || 0, arc: w.arc ?? (melee ? base * 2 : base), melee };
}
