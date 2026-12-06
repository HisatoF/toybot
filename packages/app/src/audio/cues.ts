/**
 * 記録の出来事から鳴らす音を選ぶ（純粋な関数。描画の fx-director と同じ出来事を見る）。
 * 大きいことほど大きな音（ADR-111 と同じ考え）: 小さな命中は軽い音、大きな命中・爆発・読み勝ちははっきり。
 * 演出が絵を重ねる出来事（クリティカル・背後から・壁ばさみ）は、音も主の音に重ねる（ADR-180）。
 * 一度にたくさん重なるとうるさいので、大事な順に並べて上限までにする。
 */
import { specialFxOf, type SpecialFx } from '@toybot/render';
import type { SoundKey } from './sounds';

/** 音を選ぶのに使う出来事の項目（記録の BattleEvent のうち音に使う物だけ） */
export interface CueEvent {
  from?: number;
  fire?: boolean;
  beam?: boolean;
  hit?: boolean;
  boom?: boolean;
  read?: boolean;
  counter?: boolean;
  launch?: boolean;
  finish?: boolean;
  blink?: boolean;
  swap?: boolean;
  hack?: boolean;
  /** 特殊チップが効き始めた（quiet = 合図なしの付き直し、sub = 副）・効き終わった */
  special?: string;
  quiet?: boolean;
  sub?: boolean;
  spEnd?: string;
  /** 場外に落ちた */
  out?: boolean;
  /** 壊れる障害物が壊れた（障害物の番号。ADR-181） */
  brk?: number;
  bounceAt?: boolean;
  g?: boolean;
  crit?: boolean;
  /** 横（1）・背後（2）から入った当たり */
  fc?: number;
  dmg?: number;
  rad?: number;
  kind?: string;
  tx?: number;
  ty?: number;
}

/** 1つの音と、その大きさ（SoundDef.gain に掛ける 0〜1）・左右（-1〜1） */
export interface Cue {
  key: SoundKey;
  gain: number;
  pan: number;
}

/** 大事な順（前ほど優先して鳴らす） */
const ORDER: SoundKey[] = [
  'finish',
  'fall',
  'read',
  'hitHuge',
  'boomBig',
  'hitBig',
  'crit',
  'flank',
  'pin',
  'launch',
  'counter',
  'cheer',
  'chipFlame',
  'chipSpark',
  'chipShield',
  'chipWind',
  'chipHeal',
  'quirk',
  'swap',
  'hack',
  'guard',
  'boing',
  'boom',
  'ricochet',
  'hit',
  'beam',
  'fireCannon',
  'fireRocket',
  'throw',
  'zap',
  'fire',
  'chipEnd',
  'bounce',
];

/** 守りの装置が弾を消したときの爆発（音は「受けた」に寄せる） */
const GUARD_KINDS = new Set(['absorb', 'chaff', 'decoy', 'reflect']);

/** 弾の形（parts.json の sh.shape）ごとの撃つ音。ここにない形は軽い銃の音 */
export const FIRE_FAMILY: Record<string, SoundKey> = {
  rocket: 'fireRocket',
  cluster: 'fireRocket',
  fireball: 'fireRocket',
  // 山なりの砲撃（弾の形を持たない主武器。battle-cues.ts が、この名前で引く）
  lob: 'fireCannon',
  ball: 'fireCannon',
  shell: 'fireCannon',
  bouncer: 'fireCannon',
  superball: 'fireCannon',
  net: 'throw',
  hook: 'throw',
  hack: 'zap',
  beacon: 'zap',
};

/** 特殊チップの演出の種類ごとの効き始めの音 */
const CHIP_SOUND: Record<SpecialFx, SoundKey> = {
  flame: 'chipFlame',
  spark: 'chipSpark',
  shield: 'chipShield',
  wind: 'chipWind',
  heal: 'chipHeal',
};

/** 撃った出来事（誰が・どの枠で）から撃つ音と大きさを返す係。battle-audio.ts が組の中身から作る */
export type FireSound = (from: number, kind: string) => [SoundKey, number];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));

/** 観客の盛り上がり（fx-director の cheer と同じ物差し）。0 なら鳴らさない */
export function cheerOf(e: CueEvent): number {
  if (e.finish) return 1;
  if (e.read) return 0.8;
  if (e.launch) return 0.6;
  if (e.hit && !e.boom && (e.dmg ?? 0) >= 20) return 0.55;
  if (e.boom && (e.rad ?? 0) >= 24) return 0.5;
  return 0;
}

/** 1つの出来事の音（重ねる音を含む）と、その大きさ。鳴らさない出来事は空 */
export function cuesOf(e: CueEvent, fire?: FireSound): Array<[SoundKey, number]> {
  const out: Array<[SoundKey, number]> = [];
  const cheer = cheerOf(e);
  if (cheer) out.push(['cheer', cheer]);
  if (e.finish) out.push(['finish', 1]);
  else if (e.out) out.push(['fall', 1]);
  else if (e.brk !== undefined) out.push(['scatter', 0.8]);
  else if (e.read) out.push(['read', 1]);
  else if (e.counter) out.push(['counter', 1]);
  else if (e.launch) out.push(['launch', 1]);
  else if (e.blink) out.push(['quirk', 1]);
  else if (e.swap) out.push(['swap', 1]);
  else if (e.hack) out.push(['hack', 1]);
  else if (e.special && !e.quiet) out.push([CHIP_SOUND[specialFxOf(e.special)], e.sub ? 0.6 : 1]);
  else if (e.spEnd) out.push(['chipEnd', e.sub ? 0.6 : 1]);
  else if (e.boom) {
    const r = e.rad ?? 0;
    if (e.kind && GUARD_KINDS.has(e.kind)) out.push(['guard', 1]);
    else if (e.kind === 'spring') out.push(['boing', 1]);
    else if (e.kind === 'quake' || r >= 24) out.push(['boomBig', clamp01(0.75 + r / 100)]);
    else out.push(['boom', clamp01(0.6 + r / 40)]);
  } else if (e.hit && e.dmg) {
    const d = e.dmg;
    if (e.g) out.push(['guard', 1]);
    else if (d >= 32) out.push(['hitHuge', 1]);
    else if (d >= 20) out.push(['hitBig', clamp01(0.8 + (d - 20) / 60)]);
    else out.push(['hit', clamp01(0.45 + d / 36)]);
    if (e.crit) out.push(['crit', 1]);
    if (e.fc) out.push(['flank', e.fc === 2 ? 1 : 0.6]);
    if (e.kind === 'pin') out.push(['pin', 1]);
    if (e.kind === 'reflected') out.push(['ricochet', 1]);
  } else if (e.beam) out.push(['beam', 1]);
  else if (e.fire) out.push(fire && e.from !== undefined ? fire(e.from, e.kind ?? 'main') : ['fire', 1]);
  else if (e.bounceAt) out.push(['bounce', 1]);
  return out;
}

/**
 * 進んだ間の出来事から、鳴らす音を大事な順に max 個まで（同じ音は1回。いちばん大きいときの大きさと左右で）。
 * pan は出来事の場所を画面の左右（-1〜1）に移す係（なければ真ん中）
 */
export function pickCues(events: Iterable<CueEvent>, max = 4, fire?: FireSound, pan?: (e: CueEvent) => number): Cue[] {
  const got = new Map<SoundKey, Cue>();
  for (const e of events)
    for (const [key, gain] of cuesOf(e, fire)) {
      const was = got.get(key);
      if (!was || gain > was.gain) got.set(key, { key, gain, pan: key === 'cheer' || !pan ? 0 : pan(e) });
    }
  return ORDER.filter((k) => got.has(k))
    .slice(0, max)
    .map((k) => got.get(k)!);
}
