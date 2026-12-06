/**
 * 観戦の ?a= などに書く NPC。名前の後ろに「~枠.パーツ」を並べると、その枠だけ差し替えた構成になる
 * （足したパーツを試合で見るための、開発用の書き方。例: ?a=カタメ~main.mortar~sub.firebomb）
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';

export function npc(spec: string | null): Build | undefined {
  const [name, ...swaps] = (spec ?? '').split('~');
  const base = NPCS.find((n) => n.name === name);
  if (!base || !swaps.length) return base;
  const b: Build = structuredClone(base);
  for (const s of swaps) {
    const [slot, key] = s.split('.') as ['main' | 'sub' | 'device' | 'legs' | 'defense', string];
    if (GAME_DATA.parts[slot]?.[key]) b[slot] = key;
  }
  return b;
}
