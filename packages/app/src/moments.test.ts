import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { FrameRecord } from '@toybot/types';
import { momentAt, momentsOf, MomentTrack } from './moments';

/** 耐久の動きを手で作る（1秒 = 30 フレーム）。[秒, A, B] の点を直線でつなぐ */
function track(points: [number, number, number][]): [number, number][] {
  const out: [number, number][] = [];
  for (let k = 1; k < points.length; k++) {
    const [t0, a0, b0] = points[k - 1],
      [t1, a1, b1] = points[k];
    for (let f = t0 * 30; f < t1 * 30; f++) {
      const u = (f - t0 * 30) / ((t1 - t0) * 30);
      out.push([a0 + (a1 - a0) * u, b0 + (b1 - b0) * u]);
    }
  }
  return out;
}

describe('試合の山場', () => {
  it('先制 → 逆転 の順に拾う', () => {
    // A が先に削り、そのあと B が巻き返して入れ替わる
    const ms = momentsOf(
      track([
        [0, 100, 100],
        [1, 100, 100],
        [5, 100, 60],
        [12, 30, 60],
        [14, 30, 60],
      ]),
      [100, 100],
    );
    expect(ms.map((m) => [m.kind, m.side])).toEqual([
      ['first', 0],
      ['turn', 1],
    ]);
  });
  it('差を詰めただけなら追い上げ、両方が残りわずかなら「あとわずか」', () => {
    const ms = momentsOf(
      track([
        [0, 100, 100],
        [4, 100, 40],
        [8, 70, 38],
        [14, 22, 20],
        [15, 22, 20],
      ]),
      [100, 100],
    );
    expect(ms.map((m) => m.kind)).toContain('chase');
    expect(ms.map((m) => m.kind)).toContain('clutch');
    expect(ms.filter((m) => m.kind === 'turn')).toEqual([]);
  });
  it('動きのない試合では何も出さない', () => {
    expect(
      momentsOf(
        track([
          [0, 100, 100],
          [10, 100, 100],
        ]),
        [100, 100],
      ),
    ).toEqual([]);
  });
  it('再生位置から引ける（出してから 48 フレームの間だけ）', () => {
    const ms = [{ f: 100, kind: 'turn' as const, side: 0 as const }];
    expect(momentAt(ms, 99)).toBeNull();
    expect(momentAt(ms, 124)?.age).toBe(0.5);
    expect(momentAt(ms, 148)).toBeNull();
  });
  it('本物の試合でも出しすぎない（札と札の間は 2 秒以上）', () => {
    const r = sim(GAME_DATA, NPCS[2], NPCS[7], 'open', 3, true);
    const hp = r.F.map((f) => [(f.a as number[])[2], (f.b as number[])[2]] as [number, number]);
    const ms = momentsOf(hp, [hp[0][0], hp[0][1]]);
    expect(ms.length).toBeGreaterThan(0);
    for (let k = 1; k < ms.length; k++) expect(ms[k].f - ms[k - 1].f).toBeGreaterThanOrEqual(60);
  });
});

it('手動戦で同じ記録が伸びても先制と逆転を拾い、再描画や巻き戻しで重複しない', () => {
  const result = sim(GAME_DATA, NPCS[2], NPCS[7], 'open', 3, true);
  const frames: FrameRecord[] = [];
  const max: [number, number] = [Number(result.F[0].a[2]), Number(result.F[0].b[2])];
  const live = new MomentTrack(max);
  live.extend(frames);
  for (let start = 0; start < result.F.length; start += 7) {
    frames.push(...result.F.slice(start, start + 7));
    live.extend(frames);
  }
  const all = momentsOf(
    result.F.map((f) => [Number(f.a[2]), Number(f.b[2])]),
    max,
  );
  expect(live.list).toEqual(all);
  live.extend(frames);
  expect(live.list).toEqual(all);
  expect(momentAt(live.list, 0)).toBeNull();
  expect(momentAt(live.list, all[0].f)?.m).toEqual(all[0]);
});

it('チーム戦で味方だけが削られた時も合計耐久で実況する', () => {
  const frame = (mate: number): FrameRecord => ({
    a: [0, 0, 100],
    b: [0, 0, 100],
    x: [
      [0, 0, mate],
      [0, 0, 100],
    ],
    m: [],
    tu: [],
    bo: [],
    cf: [],
    pr: [],
    mg: [],
  });
  const frames = [frame(100)];
  const live = new MomentTrack([100, 100, 100, 100]);
  live.extend(frames);
  expect(live.list).toEqual([]);
  frames.push(frame(74));
  live.extend(frames);
  expect(live.list).toEqual([{ f: 1, kind: 'first', side: 1 }]);
});
