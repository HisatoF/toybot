/**
 * 記録の出来事から鳴らす音を選ぶ（純粋な関数。描画の fx-director と同じ出来事を見る）。
 * 大きいことほど大きな音（ADR-111 と同じ考え）: 小さな命中は軽い音、大きな命中・爆発・読み勝ちははっきり。
 * 一度にたくさん重なるとうるさいので、大事な順に並べて上限までにする。
 */
import type { SoundKey } from './sounds';

/** 音を選ぶのに使う出来事の項目（記録の BattleEvent のうち音に使う物だけ） */
export interface CueEvent {
  fire?: boolean;
  beam?: boolean;
  hit?: boolean;
  boom?: boolean;
  read?: boolean;
  launch?: boolean;
  finish?: boolean;
  blink?: boolean;
  swap?: boolean;
  hack?: boolean;
  /** 特殊チップが効き始めた（quiet = 合図なしの付き直し） */
  special?: string;
  quiet?: boolean;
  bounceAt?: boolean;
  g?: boolean;
  dmg?: number;
  rad?: number;
  kind?: string;
}

/** 大事な順（前ほど優先して鳴らす） */
const ORDER: SoundKey[] = [
  'finish',
  'read',
  'boomBig',
  'hitBig',
  'launch',
  'quirk',
  'guard',
  'boom',
  'hit',
  'beam',
  'fire',
  'bounce',
];

/** 守りの装置が弾を消したときの爆発（音は「受けた」に寄せる） */
const GUARD_KINDS = new Set(['absorb', 'chaff', 'decoy', 'reflect']);

/** 1つの出来事の音（鳴らさない出来事は null） */
export function cueOf(e: CueEvent): SoundKey | null {
  if (e.finish) return 'finish';
  if (e.read) return 'read';
  if (e.launch) return 'launch';
  if (e.blink || e.swap || e.hack) return 'quirk';
  if (e.special && !e.quiet) return 'quirk';
  if (e.boom) {
    if (e.kind && GUARD_KINDS.has(e.kind)) return 'guard';
    if (e.kind === 'quake' || (e.rad ?? 0) >= 24) return 'boomBig';
    return 'boom';
  }
  if (e.hit && e.dmg) {
    if (e.g) return 'guard';
    return e.dmg >= 20 ? 'hitBig' : 'hit';
  }
  if (e.beam) return 'beam';
  if (e.fire) return 'fire';
  if (e.bounceAt) return 'bounce';
  return null;
}

/** 進んだ間の出来事から、鳴らす音を大事な順に max 個まで（同じ音は1回） */
export function pickCues(events: Iterable<CueEvent>, max = 4): SoundKey[] {
  const got = new Set<SoundKey>();
  for (const e of events) {
    const k = cueOf(e);
    if (k) got.add(k);
  }
  return ORDER.filter((k) => got.has(k)).slice(0, max);
}
