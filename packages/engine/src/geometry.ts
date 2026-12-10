import type { Obstacle } from '@toybot/types';

export const clamp = (v: number, a: number, b: number): number => Math.max(a, Math.min(b, v));

/** 線分 (ax,ay)-(bx,by) が障害物のどれかに遮られるか */
export function segBlocked(ax: number, ay: number, bx: number, by: number, obs: readonly Obstacle[]): boolean {
  for (const [cx, cy, r] of obs) {
    const dx = bx - ax,
      dy = by - ay,
      L = dx * dx + dy * dy || 1;
    let t = ((cx - ax) * dx + (cy - ay) * dy) / L;
    t = clamp(t, 0, 1);
    const px = ax + dx * t - cx,
      py = ay + dy * t - cy;
    if (px * px + py * py < r * r) return true;
  }
  return false;
}

/**
 * 爆風の陰（ADR-229）: 爆発の真ん中 (ax,ay) から (bx,by) までの間を、障害物がさえぎるか。
 * 爆発が当たった障害物（真ん中がその縁の中・すぐ外）は数えない（その面から外へ広がる）
 */
export function blastShadow(ax: number, ay: number, bx: number, by: number, obs: readonly Obstacle[]): boolean {
  return segBlocked(
    ax,
    ay,
    bx,
    by,
    obs.filter(([cx, cy, r]) => Math.hypot(ax - cx, ay - cy) > r + 12),
  );
}
