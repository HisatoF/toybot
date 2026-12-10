/**
 * 試合の音のうち、組の中身とフレームの状態から決める部分（純粋な関数。鳴らすのは battle-audio.ts）。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import type { MachineSnapshot } from '@toybot/record';
import { FIRE_FAMILY, type FireSound } from './cues';
import type { SoundKey } from './sounds';

/** 煙を吹き始める残りの割合（fx-machines.ts と同じ） */
const WEAK = 0.3;
/** 置き砲台の音の大きさ（本体の武器より小さく） */
const TURRET = 0.6;

type PartTable = Record<string, { sh?: { shape?: string }; radius?: number } | undefined>;

/** 部品の弾の形から撃つ音を決める（弾の形を持たない山なりの砲撃は lob） */
function familyOf(table: PartTable, key: string): SoundKey {
  const p = table[key];
  return FIRE_FAMILY[p?.sh?.shape ?? (p?.radius ? 'lob' : '')] ?? 'fire';
}

/** 組の中身から、撃った出来事の音を決める係を作る（主武器・置き砲台・それ以外はサブ武器） */
export function fireSoundOf(builds: readonly Build[]): FireSound {
  const P = GAME_DATA.parts as unknown as Record<'main' | 'sub' | 'device', PartTable>;
  const per = builds.map((b) => ({
    main: familyOf(P.main, b.main),
    sub: familyOf(P.sub, b.sub),
    device: familyOf(P.device, b.device),
  }));
  return (from, kind) => {
    const w = per[from];
    if (!w) return ['fire', 1];
    if (kind === 'main') return [w.main, 1];
    if (kind === 'turret') return [w.device, TURRET];
    return [w.sub, 1];
  };
}

/** 前のフレームから今のフレームで、状態が変わった所の音（陣営ごと） */
export function stateCues(prev: MachineSnapshot, now: MachineSnapshot, maxHp: number): SoundKey[] {
  const out: SoundKey[] = [];
  if (now.windingUp && !prev.windingUp) out.push('charge');
  if (now.lunging && !prev.lunging) out.push('dash');
  else if (now.dodging && !prev.dodging) out.push('dodge');
  if (maxHp > 0 && now.hp > 0 && now.hp < maxHp * WEAK && prev.hp >= maxHp * WEAK) out.push('sputter');
  return out;
}
