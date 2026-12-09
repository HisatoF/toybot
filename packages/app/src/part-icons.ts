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
  | 'armor'
  | 'bouncer'
  | 'gatling'
  | 'aa'
  | 'superball'
  | 'bow'
  | 'cluster'
  | 'bazooka'
  | 'rockets'
  | 'lowmissile'
  | 'sky'
  | 'sticky'
  | 'net2'
  | 'bigmine'
  | 'magnet'
  | 'chaff'
  | 'rocketpod'
  | 'reflector'
  | 'pea'
  | 'pile'
  | 'roller'
  | 'plate'
  | 'mortar'
  | 'fireball'
  | 'firebomb'
  | 'clusterbomb'
  | 'spray'
  | 'anchor'
  | 'sponge'
  | 'mud'
  | 'underdog'
  | 'glare';

type P = Part &
  Record<string, unknown> & {
    sh?: { shape?: string; n?: number; burst?: number; splash?: number; home?: number };
  };

/**
 * パーツの性質から絵の種類を決める。異なるパーツは同じ絵を使わない（ADR-182。part-icons.test.ts が見る）ので、
 * 性質の似たパーツを足して絵が重なったら、見分ける性質の分かれ目と絵をここに足す
 */
export function partKind(slot: string, part: Part): PartKind {
  const p = part as P;
  if (!p.w && !p.o) return 'none';
  if (slot === 'legs' && p.anchor) return 'anchor';
  if (slot === 'defense' && p.sponge) return 'sponge';
  if (slot === 'legs')
    return (p.mul ?? 1) >= 1.4
      ? 'roller'
      : p.noKB
        ? 'treads'
        : p.hover
          ? 'hover'
          : p.blink
            ? 'blink'
            : p.act
              ? 'booster'
              : 'wheels';
  if (slot === 'defense')
    return (p.armor ?? 0) >= 2 ? 'plate' : p.hp || p.armor ? 'armor' : p.reflect ? 'reflector' : 'shield';
  if (slot === 'device') {
    if (p.mud) return 'mud';
    if (p.decoy) return 'decoy';
    if (p.spring) return 'spring';
    if (p.magnet) return 'magnet';
    if (p.chaff) return 'chaff';
    if (p.sh || p.rate) return p.sh?.splash ? 'rocketpod' : 'turret';
    return p.dmg ? (p.trig ? 'bigmine' : 'mine') : 'field';
  }
  if (p.melee) return p.pierce ? 'pile' : p.launch ? 'upper' : p.kb ? 'melee' : 'drill';
  if (p.mist) return 'spray';
  if (p.underdog) return 'underdog';
  if (p.glare) return 'glare';
  if (p.swap) return 'beacon';
  if (p.hack) return 'hack';
  if (p.beam) return 'beam';
  if (p.radius && !p.sh) {
    if (p.bomblets) return 'clusterbomb';
    return p.salvo ? 'mortar' : p.burn ? 'firebomb' : p.sky ? 'sky' : p.follow ? 'sticky' : 'bomb';
  }
  if (p.burn) return 'fireball';
  const shape = p.sh?.shape,
    n = p.sh?.n ?? 1;
  if (p.aa) return 'aa';
  if (shape === 'curve') return 'curve';
  if (shape === 'net') return n > 1 ? 'net2' : 'net';
  if (shape === 'hook') return 'hook';
  if (shape === 'cluster') return 'cluster';
  if (shape === 'shell') return 'bazooka';
  if (shape === 'rocket') return n > 1 ? 'rockets' : p.aim ? 'rocket' : 'lowmissile';
  if (shape === 'superball') return 'superball';
  if (shape === 'bouncer') return 'bouncer';
  if (shape === 'ball') return 'cannon';
  if (shape === 'needle') return p.bounce ? 'bow' : 'rifle';
  if (n > 1) return 'shotgun';
  if ((p.sh?.burst ?? 1) > 3) return p.aim ? 'gatling' : 'pea';
  return 'gun';
}

/**
 * 絵の出どころ: 意味がそのまま合う絵は、フリーの一式の物をそのまま使う（stat-icons.ts と同じ決まり）。
 * - Lucide（v1.82.0、ISC License）: beam = laser、melee = hammer、drill = drill、rocket = rocket、bomb = bomb、net = grid-3x3、hook = fishing-hook、beacon = radio-tower、hack = square-terminal、field = circle-dot-dashed、decoy = person-standing、shield = shield、none = ban、fireball = flame、anchor = anchor
 * - Tabler Icons（v3.52.0、MIT License）: wheels = wheel、booster = jetpack
 * - 手描きのまま（合う絵がどちらの一式にもない）: gun・shotgun・rifle・cannon・upper・curve・mine・turret・spring・treads・hover・blink・armor、
 *   と ADR-182 で足した bouncer・gatling・aa・superball・bow・cluster・bazooka・rockets・lowmissile・sky・sticky・net2・
 *   bigmine・magnet・chaff・rocketpod・reflector、ピーキーなパーツで足した pea・pile・roller・plate、
 *   範囲系の武装（ADR-208・209）で足した mortar・firebomb・clusterbomb、改の癖パーツ（ADR-218）で足した spray・sponge・mud、予想専用（ADR-222）の underdog・glare
 */
const PATHS: Record<PartKind, string> = {
  underdog:
    '<path d="M3 15h9v-4H3z"/><path d="M12 13h3"/><circle cx="18.5" cy="13" r="2.5"/><path d="M6 8l2-3 2 3"/><path d="M8 5v6"/>',
  glare:
    '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M8.5 11c1.5-2 5.5-2 7 0-1.5 2-5.5 2-7 0z"/><circle cx="12" cy="11" r="1"/>',
  spray:
    '<rect x="3" y="9" width="7" height="12" rx="1"/><path d="M5 9V6h3v3"/><path d="M8 6h3"/><circle cx="15" cy="5" r="1"/><circle cx="18" cy="8" r="1"/><circle cx="15" cy="11" r="1"/><circle cx="20" cy="4" r="1"/><circle cx="20" cy="12" r="1"/>',
  anchor:
    '<path d="M12 6v16"/><path d="m19 13 2-1a9 9 0 0 1-18 0l2 1"/><path d="M9 11h6"/><circle cx="12" cy="4" r="2"/>',
  sponge:
    '<rect x="3" y="6" width="18" height="12" rx="3"/><circle cx="8" cy="10" r="1.2"/><circle cx="14" cy="9" r="1"/><circle cx="16" cy="14" r="1.3"/><circle cx="10" cy="14.5" r="1"/>',
  mud: '<path d="M4 16c-1-3 3-4 5-3 1-3 6-3 7 0 3-1 6 1 4 3-2 2-14 2-16 0z"/><circle cx="9" cy="8" r="1"/><circle cx="15" cy="6" r="1"/>',
  none: '<circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/>',
  drill:
    '<path d="M10 18a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H5a3 3 0 0 1-3-3 1 1 0 0 1 1-1z"/><path d="M13 10H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1l-.81 3.242a1 1 0 0 1-.97.758H8"/><path d="M14 4h3a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1h-3"/><path d="M18 6h4"/><path d="m5 10-2 8"/><path d="m7 18 2-8"/>',
  curve: '<path d="M3 18c4 0 6-12 12-12"/><path d="M12 4l3 2-2 3"/><circle cx="19" cy="6" r="2"/>',
  beacon:
    '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/><path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><circle cx="12" cy="9" r="2"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/><path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/><path d="M9.5 18h5"/><path d="m8 22 4-11 4 11"/>',
  hack: '<path d="m7 11 2-2-2-2"/><path d="M11 13h4"/><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/>',
  decoy: '<circle cx="12" cy="5" r="1"/><path d="m9 20 3-6 3 6"/><path d="m6 8 6 2 6-2"/><path d="M12 10v4"/>',
  spring: '<path d="M4 20h16M4 4h16"/><path d="M8 20l8-2.7-8-2.6 8-2.7-8-2.6 8-2.7-8-2.7"/>',
  blink:
    '<circle cx="6" cy="12" r="2.5" stroke-dasharray="2 2"/><circle cx="18" cy="12" r="3"/><path d="M9 12h5M12 9.5l2.5 2.5L12 14.5"/>',
  gun: '<path d="M3 10h13l2-2h3v5h-3l-2 1H9v4H5v-4H3z"/>',
  shotgun: '<path d="M3 11h10v3H3z"/><path d="M15 12.5h2M18 9.5l3-2M18 12.5h3.5M18 15.5l3 2"/>',
  rifle: '<path d="M2 12h15l1-2h4"/><path d="M5 12v4h4l1-4"/><circle cx="13" cy="9" r="1.5"/>',
  cannon: '<path d="M4 15l11-6 2 4-11 6z"/><circle cx="7" cy="18" r="2.5"/><circle cx="20" cy="9" r="1.6"/>',
  beam: '<path d="m13 8 .95-.95"/><path d="M13.95 16.95 13 16"/><path d="M22 12h-9"/><path d="M4 12H2"/><path d="M4.05 16.95 5 16"/><path d="m5 8-.95-.95"/><path d="M9 12h.01"/><path d="M9 19v-2"/><path d="M9 7V5"/>',
  melee:
    '<path d="m15 12-9.373 9.373a1 1 0 0 1-3.001-3L12 9"/><path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>',
  upper: '<path d="M8 21v-6l-2-2V8a2 2 0 0 1 4 0V6a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v6l-2 2v6"/><path d="M12 3V1"/>',
  rocket:
    '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"/><path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"/>',
  bomb: '<circle cx="11" cy="13" r="9"/><path d="M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95"/><path d="m22 2-1.5 1.5"/>',
  net: '<rect width="18" height="18" x="3" y="3" rx="2"/><path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
  hook: '<path d="m17.586 11.414-5.93 5.93a1 1 0 0 1-8-8l3.137-3.137a.707.707 0 0 1 1.207.5V10"/><path d="M20.414 8.586 22 7"/><circle cx="19" cy="10" r="2"/>',
  mine: '<path d="M4 17h16"/><path d="M6 17a6 6 0 0 1 12 0"/><path d="M12 8V5M8 9.5L6.5 7.5M16 9.5l1.5-2"/>',
  field:
    '<path d="M10.1 2.18a9.93 9.93 0 0 1 3.8 0"/><path d="M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7"/><path d="M21.82 10.1a9.93 9.93 0 0 1 0 3.8"/><path d="M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69"/><path d="M13.9 21.82a9.94 9.94 0 0 1-3.8 0"/><path d="M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7"/><path d="M2.18 13.9a9.93 9.93 0 0 1 0-3.8"/><path d="M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69"/><circle cx="12" cy="12" r="1"/>',
  turret: '<path d="M5 20h14"/><path d="M7 20v-4h10v4"/><path d="M9 16v-3h6v3"/><path d="M15 14.5h6"/>',
  wheels:
    '<path d="M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0"/><path d="M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0m-6 0h6m6 0h6m-7.4-2.6L17 4.6m-6.6 10L7 19.4M7 4.6l3.4 4.8m3.2 5.2l3.4 4.8"/>',
  treads:
    '<rect x="3" y="11" width="18" height="8" rx="4"/><circle cx="7.5" cy="15" r="1.5"/><circle cx="16.5" cy="15" r="1.5"/><path d="M6 11l2-4h8l2 4"/>',
  hover: '<path d="M4 12h16l-3-4H7z"/><path d="M6 16h3M10.5 18h3M15 16h3"/>',
  booster:
    '<path d="M10 6a3 3 0 1 0-6 0v7h6zm4 7h6V6a3 3 0 0 0-6 0zm-9 3q0 3.5 2 5q2-1.5 2-5m6 0q0 3.5 2 5q2-1.5 2-5m-9-8h4m-4 3h4"/>',
  shield:
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
  armor: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M4 14h16M12 5v14"/>',
  bouncer: '<path d="M4 3v18"/><path d="M15 4 5 11l9 7"/><circle cx="18" cy="18" r="3"/>',
  gatling: '<rect x="2" y="7" width="7" height="10" rx="1.5"/><path d="M9 9h12M9 12h12M9 15h12"/><path d="M5 17v3"/>',
  aa: '<path d="M5 21h14"/><path d="M8 21v-9M12 21V9M16 21v-9"/><path d="M8 5l4-3 4 3"/>',
  superball: '<circle cx="12" cy="10" r="6"/><path d="M6.4 8.6c3.6 2 7.6 2 11.2 0"/><path d="M8 21h8M12 17v2"/>',
  bow: '<path d="M7 3c5 3 5 15 0 18"/><path d="M7 3v18"/><path d="M3 12h18"/><path d="M18 9l3 3-3 3"/>',
  cluster:
    '<circle cx="12" cy="9" r="4"/><path d="M12 5V2"/><circle cx="5" cy="17" r="1.6"/><circle cx="12" cy="20" r="1.6"/><circle cx="19" cy="17" r="1.6"/>',
  bazooka:
    '<rect x="2" y="8" width="16" height="6" rx="1"/><path d="M6 8v6M14 8v6"/><path d="M18 9l4-1v6l-4-1"/><path d="M8 14v4h3"/>',
  rockets:
    '<path d="M4 21l6-12M12 21V8M20 21l-6-12"/><path d="M8 10l2-3 1.5 2.5M10.5 8 12 4l1.5 4M12.5 9.5 14 7l2 3"/>',
  lowmissile: '<path d="M3 14h12l5-2-5-2H3z"/><path d="M3 10 1.5 8M3 14l-1.5 2"/><path d="M2 20h20"/>',
  sky: '<circle cx="12" cy="17" r="4"/><path d="M12 11v2M12 21v2M6 17h2M16 17h2"/><path d="M12 1v6M9 4l3 3 3-3"/>',
  sticky: '<path d="M5 12a7 7 0 0 1 14 0c0 2-1 3-2 3v3a1 1 0 0 1-2 0v-3H9v5a1 1 0 0 1-2 0v-5c-1 0-2-1-2-3z"/>',
  net2: '<path d="M2 5l8-2 1 8-8 2z"/><path d="M6 4l1 8M2.5 9l8-2"/><path d="M14 13l8 2-1 6-8-2z"/><path d="M18 14l-1 6M13.5 16.5l8 2"/>',
  bigmine:
    '<ellipse cx="12" cy="14" rx="9" ry="4"/><path d="M3 14v2c0 2.2 4 4 9 4s9-1.8 9-4v-2"/><ellipse cx="12" cy="12.5" rx="3" ry="1.2"/>',
  magnet: '<path d="M6 3v9a6 6 0 0 0 12 0V3h-4v9a2 2 0 0 1-4 0V3z"/><path d="M6 7h4M14 7h4"/>',
  chaff:
    '<rect x="4" y="9" width="7" height="12" rx="1.5"/><path d="M6 9V6h3v3M9 5h2"/><path d="M15 5h.01M18 3h.01M17 8h.01M21 6h.01M20 11h.01"/>',
  rocketpod:
    '<rect x="7" y="3" width="10" height="8" rx="1"/><path d="M10 6h.01M14 6h.01M10 8.5h.01M14 8.5h.01"/><path d="M12 11v4M12 15l-5 6M12 15l5 6"/>',
  reflector:
    '<rect x="16" y="3" width="4" height="18" rx="1"/><path d="M3 6l12 6L3 18"/><path d="M6.5 15.5 3 18l4 1"/>',
  pea: '<path d="M2 11h12v2H2z"/><circle cx="8" cy="17" r="3"/><circle cx="17" cy="12" r="1"/><circle cx="20" cy="12" r="1"/><circle cx="23" cy="12" r=".8"/>',
  pile: '<rect x="2" y="8" width="10" height="8" rx="1"/><path d="M12 12h8"/><path d="M20 10l3 2-3 2"/><path d="M5 8v8M8 8v8"/>',
  roller:
    '<circle cx="6" cy="18" r="3"/><circle cx="18" cy="18" r="3"/><path d="M5 10h12l3 2-3 2H5z"/><path d="M5 10 2 12l3 2"/>',
  plate: '<rect x="3" y="4" width="18" height="16" rx="1"/><rect x="6" y="7" width="12" height="10"/>',
  mortar:
    '<path d="M3 21h11"/><path d="M6 21 10.5 9.5l3.6 1.5L10 21"/><path d="M15.5 6c2.4-3.2 5.6-1.6 6.3 3.2"/><path d="M19.4 7.6l2.4 1.8 1.2-2.7"/>',
  fireball: '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
  firebomb:
    '<circle cx="12" cy="15.5" r="6.5"/><path d="M12 9c-2.2-1.4-1.9-4 .3-6.2.3 1.6 1.5 2.4 2.1 3.4.6 1.1.1 2.3-1 2.8"/>',
  clusterbomb:
    '<circle cx="12" cy="12.5" r="4.5"/><path d="M12 8V5.5"/><circle cx="12" cy="21.5" r="1.5"/><circle cx="3.2" cy="15" r="1.5"/><circle cx="6.2" cy="4.6" r="1.5"/><circle cx="17.8" cy="4.6" r="1.5"/><circle cx="20.8" cy="15" r="1.5"/>',
};

/** 絵の SVG（文字列）。色は文字の色に従う */
export function partIcon(kind: PartKind, size = 22): string {
  return `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PATHS[kind]}</svg>`;
}
