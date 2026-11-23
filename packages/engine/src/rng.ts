/**
 * シード付き乱数（mulberry32）。対戦計算で使ってよい乱数はこれだけ。
 * Math.random や時刻を使うと「同じ入力なら同じ結果」が崩れる。
 */
export function rngF(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
