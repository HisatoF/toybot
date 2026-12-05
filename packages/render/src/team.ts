/**
 * マシンの番号の読み方（1 対 1 とチーム戦で共通に使う小さな道具。ADR-196）。
 * 番号は 0 = A、1 = B、チーム戦は 2 = A の相棒、3 = B の相棒。偶数が A チーム、奇数が B チーム。
 * 陣営の色は「番号 & 1」で引く（SIDE[k & 1]）。
 */
import { machineRow, type MachineSnapshot } from '@toybot/record';

/** k 番のマシンの、記録の 1 行（フレームの a・b・x） */
export const rowOf = machineRow;

/** k 番のマシンがいま狙っている相手の番号。1 対 1 は相手、チーム戦は記録にある狙い先 */
export const foeOf = (snaps: readonly MachineSnapshot[], k: number): number => snaps[k]?.target ?? k ^ 1;

/** 命中の出来事が当たった相手の番号。1 対 1 は「撃った側でない方」。チーム戦で相手の決まらない出来事（爆発の輪など）は -1 */
export const hitOf = (e: { from?: number; to?: unknown }, count: number): number =>
  typeof e.to === 'number' ? e.to : count > 2 ? -1 : 1 - (e.from ?? 0);

/** 置き物（持ち主 owner、場所 x, y）から見て、いちばん近い、動いている敵。置き砲台の向きに使う */
export function nearFoe(snaps: readonly MachineSnapshot[], owner: number, x: number, y: number): MachineSnapshot {
  let best = snaps[owner ^ 1],
    bd = Infinity;
  if (snaps.length > 2)
    for (let k = (owner & 1) ^ 1; k < snaps.length; k += 2) {
      const s = snaps[k],
        d = Math.hypot(s.x - x, s.y - y);
      if (s.hp > 0 && d < bd) {
        best = s;
        bd = d;
      }
    }
  return best;
}
