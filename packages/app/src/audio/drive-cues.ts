/** 試合で既に読む前後の位置から、足回りと車体がぶつかった音を選ぶ。 */
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { MachineSnapshot } from '@toybot/record';
import { FPS, LEG_LOOKS } from '@toybot/render';
import type { Build } from '@toybot/types';
import type { Cue } from './cues';

type Pan = (x: number, y: number) => number;

export interface Drive {
  key: 'wheels' | 'tracks' | 'hover';
  radius: number;
  speed: number;
  /** 一番大きい車体の上限を 1 とした実際の積載重量。 */
  weight: number;
}

/** 重機はホバー以外すべて履帯（vehicle.ts）。重量にはパーツの相性も含める。 */
export function driveOf(b: Build): Drive {
  const { r, spd, weight } = stats(GAME_DATA, b);
  const base = LEG_LOOKS[b.legs]?.base;
  const key = base === 'hover' ? 'hover' : b.frame === 'L' || base === 'tracks' ? 'tracks' : 'wheels';
  return { key, radius: r, speed: spd, weight: Math.min(1, weight / GAME_DATA.frames.L.wcap) };
}

const grounded = (s: MachineSnapshot) => s.hp > 0 && !s.height;
const STEP = Math.round(0.27 * FPS);

/** 一定間隔で、走っている機体を順番に一台だけ。録画のコマを使うので、シークしても同じ音になる。 */
export function driveCue(
  drives: readonly Drive[],
  prev: readonly MachineSnapshot[],
  now: readonly MachineSnapshot[],
  frame: number,
  pan: Pan,
): Cue | undefined {
  if (frame <= 0 || frame % STEP) return;
  for (let i = 0; i < drives.length; i++) {
    const k = (frame / STEP - 1 + i) % drives.length;
    const a = prev[k],
      b = now[k];
    if (!grounded(a) || !grounded(b) || b.dodging || b.lunging || b.pulled || b.windingUp) continue;
    const { key, speed, weight } = drives[k];
    const v = Math.hypot(b.x - a.x, b.y - a.y) * FPS;
    // 停止中の微動と、瞬間移動や強く押されたときの飛びは省く。
    if (v < Math.max(15, speed * 0.22) || v > speed * 1.45) continue;
    const effort = Math.min(1, v / speed);
    const rate = (1.1 - 0.34 * weight + 0.15 * effort) * (key === 'tracks' ? 0.88 : 1);
    return { key, pan: pan(b.x, b.y), gain: (0.8 + 0.2 * weight) * effort, rate };
  }
}

/** 車体が初めて触れた一拍。押し合いが続く間や、瞬間移動で隣に現れたときは鳴らさない。 */
export function bumpCue(
  drives: readonly Drive[],
  prev: readonly MachineSnapshot[],
  now: readonly MachineSnapshot[],
  pan: Pan,
): Cue | undefined {
  let loudest: Cue | undefined;
  for (let i = 0; i < drives.length; i++) {
    const a = now[i];
    if (!grounded(a) || !grounded(prev[i])) continue;
    for (let j = i + 1; j < drives.length; j++) {
      const b = now[j],
        contact = drives[i].radius + drives[j].radius;
      if (!grounded(b) || !grounded(prev[j]) || Math.abs(a.x - b.x) > contact + 0.1) continue;
      const distance = Math.hypot(a.x - b.x, a.y - b.y);
      if (distance > contact + 0.1) continue;
      const before = Math.hypot(prev[i].x - prev[j].x, prev[i].y - prev[j].y);
      const closing = (before - distance) * FPS;
      if (before <= contact + 0.5 || closing < 24 || closing > 480) continue;
      const gain = Math.min(1, 0.28 + closing / 420 + (drives[i].weight + drives[j].weight) * 0.15);
      if (!loudest || gain > loudest.gain) loudest = { key: 'bump', gain, pan: pan((a.x + b.x) / 2, (a.y + b.y) / 2) };
    }
  }
  return loudest;
}
