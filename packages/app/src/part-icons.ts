/**
 * パーツの絵（線の絵、24×24）。パーツの名前ではなく性質から選ぶので、
 * data の JSON にパーツを足すだけで絵が付く（足しても描画やエンジンは触らない）。
 */
import type { Part } from '@toybot/types';

export type PartKind =
  | 'none'
  | 'gun'
  | 'shotgun'
  | 'rifle'
  | 'cannon'
  | 'beam'
  | 'melee'
  | 'drill'
  | 'curve'
  | 'beacon'
  | 'hack'
  | 'decoy'
  | 'spring'
  | 'blink'
  | 'upper'
  | 'rocket'
  | 'bomb'
  | 'net'
  | 'hook'
  | 'mine'
  | 'field'
  | 'turret'
  | 'wheels'
  | 'treads'
  | 'hover'
  | 'booster'
  | 'shield'
  | 'armor';

type P = Part & Record<string, unknown> & { sh?: { shape?: string; n?: number } };

/** パーツの性質から絵の種類を決める */
export function partKind(slot: string, part: Part): PartKind {
  const p = part as P;
  if (!p.w && !p.o) return 'none';
  if (slot === 'legs') return p.noKB ? 'treads' : p.hover ? 'hover' : p.blink ? 'blink' : p.act ? 'booster' : 'wheels';
  if (slot === 'defense') return p.hp || p.armor ? 'armor' : 'shield';
  if (slot === 'device')
    return p.decoy ? 'decoy' : p.spring ? 'spring' : p.sh || p.rate ? 'turret' : p.dmg ? 'mine' : 'field';
  if (p.melee) return p.launch ? 'upper' : p.kb ? 'melee' : 'drill';
  if (p.swap) return 'beacon';
  if (p.hack) return 'hack';
  if (p.beam) return 'beam';
  if (p.radius && !p.sh) return 'bomb';
  const shape = p.sh?.shape;
  if (shape === 'curve') return 'curve';
  if (shape === 'net') return 'net';
  if (shape === 'hook') return 'hook';
  if (shape === 'rocket' || shape === 'cluster' || shape === 'shell') return 'rocket';
  if (shape === 'ball') return 'cannon';
  if (shape === 'needle') return 'rifle';
  if ((p.sh?.n ?? 1) > 1) return 'shotgun';
  return 'gun';
}

const PATHS: Record<PartKind, string> = {
  none: '<circle cx="12" cy="12" r="8"/><path d="M6.5 17.5l11-11"/>',
  drill: '<path d="M3 12h5"/><path d="M8 8v8l13-4z"/><path d="M12 9.5l1.5 4M16 10.5l1 2.5"/>',
  curve: '<path d="M3 18c4 0 6-12 12-12"/><path d="M12 4l3 2-2 3"/><circle cx="19" cy="6" r="2"/>',
  beacon:
    '<path d="M12 21v-9"/><path d="M8 21h8"/><circle cx="12" cy="9" r="2"/><path d="M7.5 4.5a6.5 6.5 0 0 0 0 9M16.5 4.5a6.5 6.5 0 0 1 0 9"/>',
  hack: '<rect x="4" y="5" width="16" height="12" rx="2"/><path d="M8 10l2 2-2 2M12 14h4"/><path d="M9 21h6"/>',
  decoy: '<circle cx="12" cy="6" r="3"/><path d="M12 9v7M8 12h8M9 21l3-5 3 5"/>',
  spring: '<path d="M4 20h16M4 4h16"/><path d="M8 20l8-2.7-8-2.6 8-2.7-8-2.6 8-2.7-8-2.7"/>',
  blink:
    '<circle cx="6" cy="12" r="2.5" stroke-dasharray="2 2"/><circle cx="18" cy="12" r="3"/><path d="M9 12h5M12 9.5l2.5 2.5L12 14.5"/>',
  gun: '<path d="M3 10h13l2-2h3v5h-3l-2 1H9v4H5v-4H3z"/>',
  shotgun: '<path d="M3 11h10v3H3z"/><path d="M15 12.5h2M18 9.5l3-2M18 12.5h3.5M18 15.5l3 2"/>',
  rifle: '<path d="M2 12h15l1-2h4"/><path d="M5 12v4h4l1-4"/><circle cx="13" cy="9" r="1.5"/>',
  cannon: '<path d="M4 15l11-6 2 4-11 6z"/><circle cx="7" cy="18" r="2.5"/><circle cx="20" cy="9" r="1.6"/>',
  beam: '<path d="M3 10h7v4H3z"/><path d="M10 12h11"/><path d="M14 9l2 3-2 3"/>',
  melee: '<path d="M5 19l9-9"/><path d="M12 4l8 8-3 3-8-8z"/>',
  upper: '<path d="M8 21v-6l-2-2V8a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v6l-2 2v6"/><path d="M12 3V1"/>',
  rocket: '<path d="M4 20l3-3"/><path d="M7 17l-2-2 9-9c2-2 5-2 6-2 0 1 0 4-2 6z"/><path d="M14 6l4 4"/>',
  bomb: '<circle cx="10" cy="15" r="6"/><path d="M9 9V7h3v2"/><path d="M10.5 7c0-3 4-4 6-2"/><path d="M19 2.5v2M21.5 5h-2M20.8 3.2l-1.3 1.3"/>',
  net: '<path d="M4 4h16v16H4z"/><path d="M4 9.3h16M4 14.6h16M9.3 4v16M14.6 4v16"/>',
  hook: '<path d="M14 3v9a4 4 0 0 1-8 0v-2"/><path d="M4 12l2-2 2 2"/><path d="M14 3h4"/>',
  mine: '<path d="M4 17h16"/><path d="M6 17a6 6 0 0 1 12 0"/><path d="M12 8V5M8 9.5L6.5 7.5M16 9.5l1.5-2"/>',
  field: '<circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="7" stroke-dasharray="2.5 2.5"/>',
  turret: '<path d="M5 20h14"/><path d="M7 20v-4h10v4"/><path d="M9 16v-3h6v3"/><path d="M15 14.5h6"/>',
  wheels: '<circle cx="7" cy="16" r="3"/><circle cx="17" cy="16" r="3"/><path d="M4 12h16l-2-4H7z"/>',
  treads:
    '<rect x="3" y="11" width="18" height="8" rx="4"/><circle cx="7.5" cy="15" r="1.5"/><circle cx="16.5" cy="15" r="1.5"/><path d="M6 11l2-4h8l2 4"/>',
  hover: '<path d="M4 12h16l-3-4H7z"/><path d="M6 16h3M10.5 18h3M15 16h3"/>',
  booster: '<path d="M4 9h11l3 3-3 3H4z"/><path d="M1 10.5h2M1 13.5h2"/><path d="M18 12h4"/>',
  shield: '<path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>',
  armor: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14h16M12 5v14"/>',
};

/** 絵の SVG（文字列）。色は文字の色に従う */
export function partIcon(kind: PartKind, size = 22): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[kind]}</svg>`;
}
