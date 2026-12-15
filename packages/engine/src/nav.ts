// 経路探索（ADR-241）: 場を格子に割り、マシンの大きさごとに通れる所を出して、目当てまでの最短の道をたどる向きを返す。
// その場の舵取り（一番近い障害物の縁を回るだけ）では、鉛筆の列のように物が並ぶ所で隙間に押し付けたまま止まっていた。
// 同じ入力なら同じ結果（乱数・時刻を使わない。並びの同点は格子の番号で決める）
import type { Obstacle } from '@toybot/types';
import type { Machine } from './state';
import type { World } from './world';

/** 格子のます目の大きさ（px）と、1 辺のます目の数（場は 600 × 600） */
const C = 10,
  N = 600 / C;
/** 道を引き直す間隔（フレーム）。間は前に決めた通り道の点へ向かう */
const REPLAN = 6;
/** 通り道の点を探すとき、道の先へ何ます目まで見るか（見通せる一番遠い点へまっすぐ向かう） */
const LOOK = 40;

/** 体の通り道をふさぐ物: 障害物のうち、押してどかせる物（消しゴムなど）を除いた物。壊れる物は壊れるまで壁（壊れると obs から消える） */
export function walls(ctx: World): Obstacle[] {
  return ctx.loose.length ? ctx.obs.filter((o) => !ctx.loose.some((L) => L.o === o)) : ctx.obs;
}

/** 半径 R の体が (ax,ay) から (bx,by) までまっすぐ進んで、どれかにぶつかるか */
export function bodyBlocked(
  ax: number,
  ay: number,
  bx: number,
  by: number,
  obs: readonly Obstacle[],
  R: number,
): boolean {
  const dx = bx - ax,
    dy = by - ay,
    L = dx * dx + dy * dy || 1;
  for (const [cx, cy, r] of obs) {
    let t = ((cx - ax) * dx + (cy - ay) * dy) / L;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + dx * t - cx,
      py = ay + dy * t - cy,
      rr = r + R - 0.5;
    if (px * px + py * py < rr * rr) return true;
  }
  return false;
}

/**
 * 半径 R の体が中心を置ける所の格子（1 = 置ける）。柵・場外のふちの内側だけ。
 * ます目の中心が障害物から r + R − C/2 より離れていれば置ける（ます目の幅で細い通路を見落とさないよう、半ます分だけ甘く見る）
 */
export function freeGrid(obs: readonly Obstacle[], R: number, rim: number): Uint8Array {
  const g = new Uint8Array(N * N),
    lo = R + rim;
  for (let j = 0; j < N; j++)
    for (let i = 0; i < N; i++) {
      const x = (i + 0.5) * C,
        y = (j + 0.5) * C;
      if (x < lo - C / 2 || x > 600 - lo + C / 2 || y < lo - C / 2 || y > 600 - lo + C / 2) continue;
      let ok = 1;
      for (const [cx, cy, r] of obs) {
        const m = r + R - C / 2;
        if ((x - cx) ** 2 + (y - cy) ** 2 < m * m) {
          ok = 0;
          break;
        }
      }
      g[j * N + i] = ok;
    }
  return g;
}

const cellOf = (v: number) => Math.max(0, Math.min(N - 1, Math.floor(v / C)));

/** 置けないます目なら、近くで置けるます目（広げながら探す。同じ近さなら番号の小さい方）。なければ -1 */
function nearFree(g: Uint8Array, i: number, j: number): number {
  if (g[j * N + i]) return j * N + i;
  for (let k = 1; k < 8; k++) {
    let best = -1,
      bd = 1e9;
    for (let dj = -k; dj <= k; dj++)
      for (let di = -k; di <= k; di++) {
        if (Math.max(Math.abs(di), Math.abs(dj)) !== k) continue;
        const a = i + di,
          b = j + dj;
        if (a < 0 || b < 0 || a >= N || b >= N || !g[b * N + a]) continue;
        const dd = di * di + dj * dj;
        if (dd < bd) {
          bd = dd;
          best = b * N + a;
        }
      }
    if (best >= 0) return best;
  }
  return -1;
}

const DI = [1, -1, 0, 0, 1, 1, -1, -1],
  DJ = [0, 0, 1, -1, 1, -1, 1, -1],
  DC = [10, 10, 10, 10, 14, 14, 14, 14];

/** 格子の A*（8 方向。斜めは両隣が置けるときだけ）。from から to までのます目の並び（from を含まない）。届かなければ null */
export function findPath(g: Uint8Array, from: number, to: number): number[] | null {
  if (from === to) return [];
  const cost = new Int32Array(N * N).fill(-1),
    prev = new Int32Array(N * N).fill(-1),
    ti = to % N,
    tj = (to / N) | 0;
  const h = (k: number) => {
    const dx = Math.abs((k % N) - ti),
      dy = Math.abs(((k / N) | 0) - tj);
    return 10 * Math.max(dx, dy) + 4 * Math.min(dx, dy);
  };
  // 二分ヒープ（並びは f、同点はます目の番号）
  const hk: number[] = [],
    hf: number[] = [];
  const push = (k: number, f: number) => {
    let n = hk.length;
    hk.push(k);
    hf.push(f);
    while (n > 0) {
      const p = (n - 1) >> 1;
      if (hf[p] < f || (hf[p] === f && hk[p] < k)) break;
      hk[n] = hk[p];
      hf[n] = hf[p];
      n = p;
    }
    hk[n] = k;
    hf[n] = f;
  };
  const pop = (): number => {
    const top = hk[0],
      lk = hk.pop()!,
      lf = hf.pop()!;
    if (hk.length) {
      let n = 0;
      for (;;) {
        const a = 2 * n + 1,
          b = a + 1;
        let m = n,
          mk = lk,
          mf = lf;
        if (a < hk.length && (hf[a] < mf || (hf[a] === mf && hk[a] < mk))) {
          m = a;
          mk = hk[a];
          mf = hf[a];
        }
        if (b < hk.length && (hf[b] < mf || (hf[b] === mf && hk[b] < mk))) m = b;
        if (m === n) break;
        hk[n] = hk[m];
        hf[n] = hf[m];
        n = m;
      }
      hk[n] = lk;
      hf[n] = lf;
    }
    return top;
  };
  cost[from] = 0;
  push(from, h(from));
  while (hk.length) {
    const k = pop();
    if (k === to) break;
    const i = k % N,
      j = (k / N) | 0,
      ck = cost[k];
    for (let d = 0; d < 8; d++) {
      const a = i + DI[d],
        b = j + DJ[d];
      if (a < 0 || b < 0 || a >= N || b >= N || !g[b * N + a]) continue;
      if (d >= 4 && (!g[j * N + a] || !g[b * N + i])) continue;
      const nk = b * N + a,
        nc = ck + DC[d];
      if (cost[nk] >= 0 && cost[nk] <= nc) continue;
      cost[nk] = nc;
      prev[nk] = k;
      push(nk, nc + h(nk));
    }
  }
  if (cost[to] < 0) return null;
  const path: number[] = [];
  for (let k = to; k !== from; k = prev[k]) path.push(k);
  return path.reverse();
}

/** 置ける所のひとつながりの数（ステージの点検で使う。2 つ以上なら、入り込めない袋小路がある） */
export function regions(g: Uint8Array): number {
  const seen = new Uint8Array(N * N);
  let n = 0;
  for (let s = 0; s < N * N; s++) {
    if (!g[s] || seen[s]) continue;
    n++;
    const st = [s];
    seen[s] = 1;
    while (st.length) {
      const k = st.pop()!,
        i = k % N,
        j = (k / N) | 0;
      for (let d = 0; d < 4; d++) {
        const a = i + DI[d],
          b = j + DJ[d];
        if (a < 0 || b < 0 || a >= N || b >= N) continue;
        const nk = b * N + a;
        if (g[nk] && !seen[nk]) {
          seen[nk] = 1;
          st.push(nk);
        }
      }
    }
  }
  return n;
}

/** 試合の中で使い回す格子（障害物の数・体の大きさ・柵の寄りが同じなら同じ格子） */
const grids = new WeakMap<World, Map<string, Uint8Array>>();
function gridFor(ctx: World, R: number, obs: readonly Obstacle[]): Uint8Array {
  const rim = ctx.fall + Math.round(ctx.edge / C) * C,
    key = `${R}|${rim}|${obs.length}|${obs.map((o) => `${o[0] | 0},${o[1] | 0}`).join(';')}`;
  let m = grids.get(ctx);
  if (!m) grids.set(ctx, (m = new Map()));
  let g = m.get(key);
  if (!g) m.set(key, (g = freeGrid(obs, R, rim)));
  return g;
}

/**
 * me が (tx, ty) へ体ごと行くために進む向き（長さ 1）。まっすぐ行けるなら (ux, uy) をそのまま返す（今までと同じ動き）。
 * ふさがれていれば最短の道を引き、道の上で見通せる一番遠い点へ向かう。道がなければ (ux, uy)
 */
export function navDir(ctx: World, me: Machine, tx: number, ty: number, ux: number, uy: number): [number, number] {
  const obs = walls(ctx),
    R = me.s.r;
  if (!bodyBlocked(me.x, me.y, tx, ty, obs, R)) {
    me.nav = undefined;
    return [ux, uy];
  }
  const P = me.nav;
  let wx: number, wy: number;
  if (P && ctx.fi - P.f < REPLAN && Math.hypot(P.x - me.x, P.y - me.y) > C) {
    wx = P.x;
    wy = P.y;
  } else {
    const g = gridFor(ctx, R, obs),
      from = nearFree(g, cellOf(me.x), cellOf(me.y)),
      to = nearFree(g, cellOf(tx), cellOf(ty)),
      path = from >= 0 && to >= 0 ? findPath(g, from, to) : null;
    if (!path || !path.length) {
      me.nav = undefined;
      return [ux, uy];
    }
    // 道の上で、体ごとまっすぐ行ける一番遠い点（なければ次のます目）
    let pick = path[0];
    for (let s = 1; s < Math.min(path.length, LOOK); s++) {
      const k = path[s];
      if (bodyBlocked(me.x, me.y, ((k % N) + 0.5) * C, (((k / N) | 0) + 0.5) * C, obs, R)) break;
      pick = k;
    }
    wx = ((pick % N) + 0.5) * C;
    wy = (((pick / N) | 0) + 0.5) * C;
    me.nav = { f: ctx.fi, x: wx, y: wy };
  }
  const dx = wx - me.x,
    dy = wy - me.y,
    l = Math.hypot(dx, dy) || 1;
  return [dx / l, dy / l];
}
