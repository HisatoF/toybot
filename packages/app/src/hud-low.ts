/**
 * 1 対 1 で、手前の機体の耐久の札を足もとへ下げる判断（ADR-299）。
 * 頭上に置くと奥の機体を隠す並びのときだけ下げる。記録だけから決めるので、巻き戻しても同じ位置になる。
 */
import type { FrameRecord } from '@toybot/types';
import { readMachines, type MachineSnapshot } from '@toybot/record';

/** 札の横幅の半分・置き場所の余白を、接近戦の構図での場の長さに直した値 */
const HALF_W = 34;
const PAD = 7;
/** 奥の機体を隠さなくなっても、この間（コマ）は足もとに残す。離れたり近づいたりで札が行き来しない */
const KEEP = 45;
/** 上下に動くのに掛けるコマ数 */
const MOVE = 6;

type Body = Pick<MachineSnapshot, 'x' | 'y' | 'height' | 'hp'>;

/** 頭上の札が奥の機体にかぶるか */
export function hidesFoe(me: Body, foe: Body, r: number, foeR: number): boolean {
  if (me.hp <= 0 || foe.hp <= 0) return false;
  // 高さは見下ろしの画面で奥へのずれに見える。床の座標にそろえて比べる
  const bar = me.y - Math.max(15, r) * 3.8 - me.height * r * 3 - PAD;
  const body = foe.y - foeR * 0.8 - foe.height * foeR * 3;
  return Math.abs(me.x - foe.x) < HALF_W + foeR && Math.abs(bar - body) < foeR * 1.4 + PAD && me.y > foe.y;
}

export class LowTrack {
  private low: [number[], number[]] = [[], []];
  private last = [-Infinity, -Infinity];

  constructor(private radii: readonly number[]) {}

  /** 増えたコマだけ足す。 */
  extend(frames: readonly FrameRecord[]): void {
    if (this.radii.length !== 2) return;
    for (let i = this.low[0].length; i < frames.length; i++) {
      const snaps = readMachines(frames[i]);
      for (const k of [0, 1]) {
        const me = snaps[k],
          foe = snaps[1 - k];
        const over = hidesFoe(me, foe, this.radii[k], this.radii[1 - k]);
        // 前後が入れ替わったら、足もとの札が今度は手前の機体を隠す
        const under = hidesFoe(foe, me, this.radii[1 - k], this.radii[k]);
        if (over) this.last[k] = i;
        const goal = over || (!under && i - this.last[k] < KEEP) ? 1 : 0;
        const prev = this.low[k][i - 1] ?? goal;
        this.low[k].push(prev + Math.max(-1 / MOVE, Math.min(1 / MOVE, goal - prev)));
      }
    }
  }

  /** 0 = 頭上、1 = 足もと */
  at(k: number, pos: number): number {
    const row = this.low[k] ?? [];
    const a = row[Math.floor(pos)] ?? 0,
      b = row[Math.floor(pos) + 1] ?? a;
    const v = a + (b - a) * (pos % 1);
    return v * v * (3 - 2 * v);
  }
}
