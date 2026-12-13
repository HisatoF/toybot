/**
 * 記録の位置の並びから、車体の向きと、転がった距離を作る。追記時は out の末尾から続ける。
 */
import type { FrameRecord } from '@toybot/types';
import { rowOf } from './team';

/** 記録の 1 秒あたりのフレーム数。表示のリフレッシュレートには依存しない。 */
export const FPS = 30;

/** 記録の 1 行にある車体の向き（エンジンが決めた向き、ADR-205）の場所 */
const HEAD = 20;

/**
 * 車体の向き。エンジンが車体の向きを記録していれば、そのまま使う（バックも向きの変え方もエンジンのとおり、ADR-205）。
 * 向きのない古い記録は、位置の変化からなめらかに出す（後退は向きを変えずにバック）
 */
export function headings(F: FrameRecord[], k: number, init: number, out: number[] = []): number[] {
  let h = out.at(-1) ?? init;
  for (let i = out.length; i < F.length; i++) {
    const a = rowOf(F[i], k) as number[];
    if (typeof a[HEAD] === 'number') {
      out[i] = h = a[HEAD];
      continue;
    }
    const b = rowOf(F[Math.max(0, i - 3)], k) as number[];
    const dx = a[0] - b[0],
      dy = a[1] - b[1];
    if (Math.hypot(dx, dy) > 1.5) {
      let d = Math.atan2(dy, dx) - h;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      if (Math.abs(d) <= 2.4) h += d * 0.25;
    }
    out[i] = h;
  }
  return out;
}
/** 転がった距離。head（車体の向き）を渡すと、車体の後ろへ進んだ分は逆に転がす（バックで車輪が逆に回る） */
export function rolls(F: FrameRecord[], k: number, head?: number[], out: number[] = []): number[] {
  let r = out.at(-1) ?? 0;
  for (let i = out.length; i < F.length; i++) {
    if (i) {
      const a = rowOf(F[i], k) as number[],
        b = rowOf(F[i - 1], k) as number[];
      const dx = a[0] - b[0],
        dy = a[1] - b[1];
      r += Math.hypot(dx, dy) * (head && dx * Math.cos(head[i]) + dy * Math.sin(head[i]) < 0 ? -1 : 1);
    }
    out[i] = r;
  }
  return out;
}
export const lerpAngle = (a: number, b: number, t: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return a + d * t;
};
