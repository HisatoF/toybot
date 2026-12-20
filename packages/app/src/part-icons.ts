/**
 * パーツと車体の絵（24×24）。パーツの名前ではなく性質から選ぶので、
 * data の JSON にパーツを足すだけで絵が付く（足しても描画やエンジンは触らない）。
 */
import type { Chassis, FrameSize, Part, PartTable } from '@toybot/types';
import { iconSvg } from './ui-icons';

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
  | 'glare'
  | 'lance'
  | 'gallop'
  | 'crest'
  | 'twin'
  | 'comet';

type P = Part &
  Record<string, unknown> & {
    sh?: { shape?: string; n?: number; burst?: number; splash?: number; home?: number; pair?: number };
  };

/**
 * パーツの性質から絵の種類を決める。異なるパーツは同じ絵を使わない（ADR-182。part-icons.test.ts が見る）ので、
 * 性質の似たパーツを足して絵が重なったら、見分ける性質の分かれ目と絵をここに足す
 */
export function partKind(slot: string, part: Part): PartKind {
  const p = part as P;
  if (!p.w && !p.o) return 'none';
  if (slot === 'legs' && p.anchor) return 'anchor';
  if (slot === 'legs' && p.gallop) return 'gallop';
  if (slot === 'legs' && p.comet) return 'comet';
  if (slot === 'defense' && p.sponge) return 'sponge';
  if (slot === 'defense' && p.tilt) return 'crest';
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
  if (p.melee) return p.joust ? 'lance' : p.pierce ? 'pile' : p.launch ? 'upper' : p.kb ? 'melee' : 'drill';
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
  if (p.sh?.pair) return 'twin';
  if (shape === 'needle') return p.bounce ? 'bow' : 'rifle';
  if (n > 1) return 'shotgun';
  if ((p.sh?.burst ?? 1) > 3) return p.aim ? 'gatling' : 'pea';
  return 'gun';
}

/** 同じ車輪や履帯の車体も見分けられるように、車体の定義どおり、車格・足回り・防御から組む。 */
interface ChassisKind {
  frame: FrameSize;
  legs: PartKind;
  defense: PartKind;
}

export type PartMark = PartKind | ChassisKind;

export function chassisKind(c: Chassis, parts: PartTable): ChassisKind {
  return {
    frame: c.frame,
    legs: partKind('legs', parts.legs[c.legs]),
    defense: partKind('defense', parts.defense[c.defense]),
  };
}

/** バギーは低いノーズ、装甲車は横長の窓、重機は高い運転台。右が前。 */
const BODY: Record<FrameSize, string> = {
  S: '<path fill="var(--paper)" d="M6 12 8 7h5l4 5z"/><path fill="var(--a)" d="M2 10h5l13 2 2 4H3z"/>',
  M: '<path fill="var(--trait)" d="M2 16V8l3-3h9l6 5 2 6z"/><path fill="var(--paper)" d="M8 5h6l6 5H8z"/>',
  L: '<path fill="var(--paper)" d="M4 13V4h8l2 9z"/><path fill="var(--b)" d="M2 15V9h10l7 3v3z"/>',
};
const TIRES =
  '<g fill="var(--paper)" stroke-width="2.6"><circle cx="6" cy="17" r="2.7"/><circle cx="17" cy="17" r="2.7"/></g>';
const TRACK =
  '<rect x="2" y="14" width="18" height="6" rx="3" fill="var(--ink)"/><path stroke="var(--paper)" d="M6 17h.1M11 17h.1M16 17h.1"/>';
const DRIVE: Partial<Record<PartKind, string>> = {
  wheels: TIRES,
  treads: TRACK,
  hover: '<path d="M4 16h16M7 20h10"/>',
  booster: TIRES + '<path fill="var(--b)" d="M2 6 6 2l4 4H8v5H4V6z"/>',
  roller: TIRES + '<path fill="var(--b)" d="M2 4h14l5 3-5 3H2l3-3z"/>',
  blink: TIRES + '<ellipse cx="11" cy="5" rx="8" ry="2.7" fill="var(--read)"/><path d="M2 3v3m19-3v3"/>',
  anchor: TRACK + '<path d="M19 4v15m-3-3 3 4 3-4M16 7h6"/>',
  // 丸い台座の下に両輪を収め、盾を畳んだ位置とも分ける。ロケットカーは後輪を大きく。
  gallop:
    '<g fill="var(--paper)" stroke-width="2.2"><circle cx="6" cy="19" r="2.6"/><circle cx="15" cy="19" r="2.6"/></g>',
  comet:
    '<g fill="var(--paper)" stroke-width="2.2"><circle cx="6" cy="18.5" r="3"/><circle cx="17.5" cy="19.2" r="2.3"/></g>',
};
/** 専用の形を持つ車体（ワンオフ機体）は、車格の絵の代わりにその形を描く。ホップナイト = 台座に載った馬の頭、スピードレーサー = 尾びれのある葉巻形の胴 */
const HULL: Partial<Record<PartKind, string>> = {
  gallop:
    '<path fill="var(--trait)" d="M3.5 12V9Q3 5 7 3l1-2 1.6 2.5 4.3 3.1-1.2 2.9-3.2-1 1 3.5z"/><path d="M9 5.7h.1"/><rect x="2" y="12" width="15" height="2.6" rx="1.3" fill="var(--paper)"/>',
  comet:
    '<path fill="var(--paper)" d="M4 9 1.5 3h3.6l4.2 6z"/><path fill="var(--a)" d="M2 9h10q6 0 10 4.4L19 15H4z"/><circle cx="12" cy="6.7" r="2.3" fill="var(--paper)"/>',
};
const GUARD: Partial<Record<PartKind, string>> = {
  shield: '<path fill="var(--paper)" d="m13 8 5-2 4.5 2v4q0 4-4.5 6-5-2-5-6z"/><path d="M18 10v4"/>',
  reflector: '<path fill="var(--paper)" d="m17 4 5-1-2 14-5 1z"/><path d="m11 6 4 4-5 2"/>',
  plate: '<rect x="2" y="3" rx="1.5" width="18" height="11" fill="var(--trait)"/><path d="M6 6.5v4m5-4v4m5-4v4"/>',
  sponge:
    '<rect x="4" y="4" rx="3" width="17" height="10" fill="var(--a)"/><path stroke-width="2.5" d="M8 8h.1M12 11h.1M17 7h.1"/>',
  armor: '<path fill="var(--paper)" d="M19 9q-3 6 3 10h-6l-1-9z"/>',
  crest:
    '<path fill="var(--paper)" d="m15.5 6.5 3.5-1.3 3.5 1.3V10q0 2.7-3.5 4.8-3.5-2.1-3.5-4.8z"/><path d="M19 6v8m-3.5-5h7" stroke-width="1.5"/>',
};

function chassisShape({ frame, legs, defense }: ChassisKind): string {
  return `<g stroke="var(--ink)">${HULL[legs] ?? BODY[frame]}${DRIVE[legs] ?? TIRES}${GUARD[defense] ?? ''}</g>`;
}

/**
 * 色面を載せる本体と、その上の線。18px 以下は線だけでも形を読めるように描く。
 * 原画は手描き。次の絵には一式の原画も使い、色面と細部を調整した。
 * - Lucide（v1.82.0、ISC License）: none = ban、beam = laser、melee = hammer、rocket = rocket、
 *   bomb = bomb、net = grid-3x3、hook = fishing-hook、beacon = radio-tower、field = circle-dot-dashed、
 *   shield = shield、fireball = flame、anchor = anchor
 * - Tabler Icons（v3.52.0、MIT License）: wheels = wheel、booster = jetpack
 */
type Print = [tone: 'a' | 'b' | 'trait' | 'read' | 'none', body: string, lines?: string];
const PATHS: Record<PartKind, Print> = {
  none: ['none', '<circle cx="12" cy="12" r="10"/><path d="M4.929 4.929 19.07 19.071"/>'],
  // 主武器
  gun: ['a', '<path d="M2 8Q2 6 4 6h10l2 2h5v6h-6l-2 2H9l-1 4H4l1-5-3-2z"/>', '<path d="M16 8v6M6 10h4"/>'],
  shotgun: ['b', '<path d="M2 7h11v10H2z"/>', '<path d="M2 12h11M17 12h5M17 7l4-3m-4 13 4 3"/>'],
  rifle: ['trait', '<path d="M2 10h12v5H9l-2 4H3l1-4H2z"/>', '<path d="M14 12h8m0-2v4M7 6h6M10 6v4"/>'],
  cannon: ['b', '<path d="m3 10 13-7 4 8-15 4z"/>', '<path d="m12 5 3 7"/><circle cx="7" cy="18" r="3"/>'],
  bouncer: ['a', '<circle cx="18" cy="18" r="3.5"/>', '<path d="M3 3v18M17 4 4 12l10 5"/>'],
  beam: [
    'b',
    '<circle cx="9" cy="12" r="3"/>',
    '<path d="m13 8 .95-.95"/><path d="M13.95 16.95 13 16"/><path d="M22 12h-9"/><path d="M4 12H2"/><path d="M4.05 16.95 5 16"/><path d="m5 8-.95-.95"/><path d="M9 19v-2"/><path d="M9 7V5"/>',
  ],
  upper: [
    'b',
    '<path d="M8 21v-5L3 11l3-3 3 2V5a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v4l-4 4v4z"/>',
    '<path d="M9 17h8M13 7v3m4-1v2"/>',
  ],
  melee: [
    'b',
    '<path d="m4 17 8-8 3 3-8 8c-2 2-5-1-3-3z"/>',
    '<path d="m18 15 4-4"/><path d="m21.5 11.5-1.914-1.914A2 2 0 0 1 19 8.172v-.344a2 2 0 0 0-.586-1.414l-1.657-1.657A6 6 0 0 0 12.516 3H9l1.243 1.243A6 6 0 0 1 12 8.485V10l2 2h1.172a2 2 0 0 1 1.414.586L18.5 14.5"/>',
  ],
  gatling: ['trait', '<rect x="2" y="6" width="7" height="12" rx="2"/>', '<path d="M9 8h12v8H9m0-4h12m-5-4v8"/>'],
  drill: ['a', '<path d="M3 8h8v10H3zM11 8l11 5-11 5z"/>', '<path d="M6 8v10m9-8-1 6"/>'],
  bow: ['a', '<path d="M5 3q13 9 0 18z"/>', '<path d="M2 12h20m-4-4 4 4-4 4"/>'],
  curve: ['a', '<circle cx="18" cy="7" r="4"/>', '<path d="M3 20q0-10 9-10m-3-3 3 3-3 3"/>'],
  pea: [
    'a',
    '<path d="M2 7h9v6H2z"/>',
    '<circle cx="7" cy="17" r="3"/><path stroke-width="3" d="M15 10h.1M20.5 10h.1"/>',
  ],
  pile: ['trait', '<rect x="2" y="6" width="10" height="12" rx="2"/>', '<path d="M7 6v12m5-6h10m-4-4 4 4-4 4"/>'],
  mortar: ['trait', '<path d="m4 18 5-13 6 2-5 13z"/>', '<path d="M2 21h14M16 3q5 0 5 8m-3-2 3 3 1-4"/>'],
  fireball: [
    'b',
    '<path d="M12 3q1 4 4 6.5t3 5.5a1 1 0 0 1-14 0 5 5 0 0 1 1-3 1 1 0 0 0 5 0c0-2-1.5-3-1.5-5q0-2 2.5-4"/>',
    '<path d="M9 15q0 3 3 3"/>',
  ],
  spray: [
    'trait',
    '<rect x="2" y="9" width="10" height="12" rx="2"/>',
    '<path d="M5 9V5h4v4M9 5h3"/><path stroke-width="3" d="M16 6h.1m4-3h.1M20 10h.1"/>',
  ],
  underdog: ['a', '<path d="M2 11h10v6H2z"/><circle cx="19" cy="14" r="3"/>', '<path d="M7 3v8M3 7l4-4 4 4"/>'],
  // サブ武器
  bomb: [
    'trait',
    '<circle cx="11" cy="13" r="9"/>',
    '<path d="M14.35 4.65 16.3 2.7a2.41 2.41 0 0 1 3.4 0l1.6 1.6a2.4 2.4 0 0 1 0 3.4l-1.95 1.95"/><path d="m22 2-1.5 1.5"/><path d="M6 12q.5-3 4-4"/>',
  ],
  net: [
    'a',
    '<rect width="18" height="18" x="3" y="3" rx="2"/>',
    '<path d="M3 9h18"/><path d="M3 15h18"/><path d="M9 3v18"/><path d="M15 3v18"/>',
  ],
  rocket: [
    'b',
    '<path d="M9 12a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.4 22.4 0 0 1-4 2z"/>',
    '<path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 .05 5 .05"/><circle cx="16" cy="8" r="1.6"/>',
  ],
  cluster: [
    'b',
    '<circle cx="12" cy="8" r="4.5"/>',
    '<path d="M12 3V2"/><circle cx="5" cy="17" r="2"/><circle cx="12" cy="20" r="2"/><circle cx="19" cy="17" r="2"/>',
  ],
  hook: [
    'a',
    '<circle cx="19" cy="10" r="2.7"/>',
    '<path d="m17.586 11.414-5.93 5.93a1 1 0 0 1-8-8l3.137-3.137a.707.707 0 0 1 1.207.5V10"/><path d="M20.414 8.586 22 7"/>',
  ],
  aa: ['trait', '<path d="M4 17h16v4H4z"/>', '<path d="M6 17v-6m6 6V3m6 14v-6M8 7l4-4 4 4"/>'],
  bazooka: [
    'trait',
    '<rect x="2" y="7" width="15" height="8" rx="1"/><path d="m17 8 5-2v10l-5-2z"/>',
    '<path d="M7 7v8m3 0v4h3"/>',
  ],
  sky: ['trait', '<circle cx="12" cy="17" r="4"/>', '<path d="M5 17h2m10 0h2M12 2v7M8 5l4 4 4-4"/>'],
  rockets: [
    'b',
    '<path d="M10 12V6l2-4 2 4v6zM5 17 2 9l5 2 2 5zm14 0 3-8-5 2-2 5z"/>',
    '<path d="m8 20 1 2m3-7v4m4 1-1 2"/>',
  ],
  sticky: [
    'a',
    '<path d="M5 12a7 7 0 0 1 14 0c0 2-1 3-2 3v3a1 1 0 0 1-2 0v-3H9v5a1 1 0 0 1-2 0v-5c-1 0-2-1-2-3z"/>',
    '<path d="M9 10q1-2 3-2"/>',
  ],
  net2: ['a', '<path d="m2 4 9-2-1 9-8 1zm12 9 8 2-1 7-9-2z"/>', '<path d="M6 3v8M3 8l7-2m8 8-2 7m-3-5 8 3"/>'],
  lowmissile: ['b', '<path d="M6 8h10l6 4-6 4H6z"/>', '<path d="M6 8 2 5m4 11-4 2M9 8v8M3 21h18"/>'],
  superball: ['a', '<circle cx="12" cy="9" r="7"/>', '<path d="M5 8q7 4 14 0M7 21h10"/>'],
  beacon: [
    'trait',
    '<circle cx="12" cy="9" r="2.7"/>',
    '<path d="M4.9 16.1C1 12.2 1 5.8 4.9 1.9"/><path d="M7.8 4.7a6.14 6.14 0 0 0-.8 7.5"/><path d="M16.2 4.8c2 2 2.26 5.11.8 7.47"/><path d="M19.1 1.9a9.96 9.96 0 0 1 0 14.1"/><path d="M9.5 18h5"/><path d="m8 22 4-11 4 11"/>',
  ],
  hack: ['read', '<rect x="2" y="4" width="20" height="16" rx="3"/>', '<path d="m7 9 3 3-3 3m6 0h4"/>'],
  firebomb: ['b', '<circle cx="12" cy="15" r="7"/>', '<path d="M12 8c-3-1-2-4 0-6 0 2 5 3 2 6M9 14l2-2"/>'],
  clusterbomb: [
    'b',
    '<circle cx="12" cy="12.5" r="4.5"/>',
    '<path d="M12 8V6"/><path stroke-width="4" d="M12 21h.1M3 15h.1M6 5h.1M18 5h.1M21 15h.1"/>',
  ],
  glare: [
    'read',
    '<rect x="4" y="2" width="16" height="20" rx="3"/>',
    '<path d="M6 12q6-8 12 0-6 8-12 0z"/><circle cx="12" cy="12" r="1"/>',
  ],
  // 装置
  mine: ['b', '<path d="M5 18a7 7 0 0 1 14 0z"/>', '<path d="M2 18h20M12 7V3M6 9 3 6m15 3 3-3"/>'],
  magnet: ['b', '<path d="M4 3v10a8 8 0 0 0 16 0V3h-5v10a3 3 0 0 1-6 0V3z"/>', '<path d="M4 8h5m6 0h5"/>'],
  chaff: [
    'trait',
    '<rect x="3" y="10" width="10" height="11" rx="2"/>',
    '<path d="M6 10V6h4v4m5-5h6m-3-3v6m-2 5h5m-2.5-2v4"/>',
  ],
  turret: ['a', '<path d="M4 15V9a6 6 0 0 1 12 0v6z"/>', '<path d="M16 9h6v3h-6M6 15v5m8-5v5M2 20h16M8 8l2-1"/>'],
  rocketpod: [
    'b',
    '<rect x="4" y="3" width="16" height="11" rx="2"/>',
    '<circle cx="9" cy="8.5" r="1.6"/><circle cx="15" cy="8.5" r="1.6"/><path d="M12 14v3l-6 4m6-4 6 4"/>',
  ],
  bigmine: ['b', '<path d="M3 10a9 4 0 0 1 18 0v5a9 4 0 0 1-18 0z"/>', '<path d="M3 10a9 4 0 0 0 18 0M10 10h4"/>'],
  decoy: [
    'a',
    '<rect x="5" y="3" width="14" height="10" rx="4"/>',
    '<path d="M9 8h.1M15 8h.1M12 13v5m-6-2h12M8 21l4-3 4 3"/>',
  ],
  spring: ['b', '<rect x="3" y="3" width="18" height="4" rx="1.5"/>', '<path d="M7 7l10 3-10 4 10 4-10 3M3 21h18"/>'],
  mud: [
    'a',
    '<path d="M4 18c-4-3 0-7 4-6 2-4 7-4 8 0 4-1 8 3 4 6-3 2-13 2-16 0z"/>',
    '<path d="m6 8-3-3m14 2 2-4M8 15h5"/>',
  ],
  field: [
    'trait',
    '<circle cx="12" cy="12" r="4"/>',
    '<path d="M10.1 2.18a9.93 9.93 0 0 1 3.8 0"/><path d="M17.6 3.71a9.95 9.95 0 0 1 2.69 2.7"/><path d="M21.82 10.1a9.93 9.93 0 0 1 0 3.8"/><path d="M20.29 17.6a9.95 9.95 0 0 1-2.7 2.69"/><path d="M13.9 21.82a9.94 9.94 0 0 1-3.8 0"/><path d="M6.4 20.29a9.95 9.95 0 0 1-2.69-2.7"/><path d="M2.18 13.9a9.93 9.93 0 0 1 0-3.8"/><path d="M3.71 6.4a9.95 9.95 0 0 1 2.7-2.69"/>',
  ],
  // 足回り・防御
  wheels: [
    'a',
    '<circle cx="12" cy="12" r="9"/>',
    '<path d="M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0m-6 0h6m6 0h6m-7.4-2.6L17 4.6m-6.6 10L7 19.4M7 4.6l3.4 4.8m3.2 5.2l3.4 4.8"/>',
  ],
  treads: [
    'trait',
    '<rect x="2" y="9" width="20" height="10" rx="5"/>',
    '<circle cx="7" cy="14" r="2"/><circle cx="17" cy="14" r="2"/><path d="M5 9l3-4h8l3 4"/>',
  ],
  hover: ['a', '<path d="M2 12h20l-4-6H6z"/>', '<path d="M4 16h16M8 20h8"/>'],
  booster: [
    'b',
    '<path d="M10 6a3 3 0 1 0-6 0v7h6zm4 7h6V6a3 3 0 0 0-6 0z"/>',
    '<path d="M5 16q0 3.5 2 5 2-1.5 2-5m6 0q0 3.5 2 5 2-1.5 2-5M10 8h4m-4 3h4"/>',
  ],
  blink: [
    'read',
    '<circle cx="18" cy="12" r="4"/>',
    '<circle cx="5" cy="12" r="3.5" stroke-dasharray="2 3"/><path d="M8 5h8m-3-3 3 3-3 3M8 19h8"/>',
  ],
  roller: ['b', '<path d="M2 6h15l5 4-5 4H2l3-4z"/>', '<circle cx="7" cy="18" r="3"/><circle cx="17" cy="18" r="3"/>'],
  anchor: [
    'trait',
    '<circle cx="12" cy="4" r="2"/>',
    '<path d="M12 6v16"/><path d="m19 13 2-1a9 9 0 0 1-18 0l2 1"/><path d="M9 11h6"/>',
  ],
  shield: [
    'a',
    '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/>',
    '<path d="M12 7v10"/>',
  ],
  reflector: ['a', '<rect x="16" y="3" width="5" height="18" rx="1"/>', '<path d="M3 6l12 6L3 18m3-5-3 5 5 1"/>'],
  armor: [
    'trait',
    '<rect x="3" y="4" width="18" height="16" rx="3"/>',
    '<path d="M3 10h18M3 15h18M12 4v6M8 10v5m8-5v5m-4 0v5"/>',
  ],
  plate: [
    'trait',
    '<rect x="3" y="3" width="18" height="18" rx="2"/>',
    '<path d="M7 7h.1m9.9 0h.1M7 17h.1m9.9 0h.1M7 12h10"/>',
  ],
  sponge: [
    'a',
    '<rect x="2" y="5" width="20" height="14" rx="4"/>',
    '<path stroke-width="3" d="M6 10h.1M14 9h.1M17 15h.1M10 15h.1"/>',
  ],
  // ワンオフ機体のそろいのパーツ: 馬上試合の槍（つばと小旗）・走る車輪・十字の紋章の盾
  lance: ['b', '<path d="m3 15 6 6 2-10zM15 7l3.5-3.5L22 5l-1.5 2.5L22 11z"/>', '<path d="m2 22 4-4M10 12 21 1.5"/>'],
  gallop: [
    'a',
    '<circle cx="15" cy="12" r="7.2"/>',
    '<circle cx="15" cy="12" r="2.4"/><path d="M1.5 7H6M3.5 12h4M1.5 17H6"/>',
  ],
  crest: ['b', '<path d="m3.5 5 8.5-3 8.5 3v6q0 6.5-8.5 11-8.5-4.5-8.5-11z"/>', '<path d="M12 2v20M4 10h16"/>'],
  // 2 本並んだ針の筒・尾を引くほうきぼし
  twin: [
    'a',
    '<path d="M2 4h10l4 2.5L12 9H2zM2 15h10l4 2.5-4 2.5H2z"/>',
    '<path d="M16 6.5h6M16 17.5h6M5 9v6M10 4v5m0 6v5"/>',
  ],
  comet: ['b', '<path d="m3 21 7.5-14.5A5.4 5.4 0 1 1 17.5 13z"/>', '<path d="M2 12 6 5M12 22l7-4M15.5 8.5h.1"/>'],
};

/** 小さな装備表示は再使用待ちの色が背後から見えるように、線のまま残す。 */
export function partIcon(kind: PartMark, size = 22): string {
  if (typeof kind !== 'string') return iconSvg(chassisShape(kind), size);
  const [tone, body, lines = ''] = PATHS[kind];
  const print = size <= 18 || tone === 'none' ? body : `<g fill="var(--${tone})">${body}</g>`;
  return iconSvg(print + lines, size);
}
