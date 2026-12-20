import { describe, expect, it, vi } from 'vitest';
import { Group, Vector3 } from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { drawEffects, type FxScene } from './fx-director';
import { Props } from './props';
import { muzzleAt, portAt, ShotBatch, type ShotRow } from './shots';
import type { VehicleRig } from './vehicle';

const snaps = [300, 400].map((x) => ({ x, y: 300, height: 0 }) as MachineSnapshot);
const rig = () =>
  ({
    R: 18,
    port: new Vector3(-10, 15, 0),
    body: new Group(),
    barrel: new Group(),
    muzzles: [new Vector3(34, 18, 0)],
  }) as VehicleRig;
const row = (shape: string, x: number): ShotRow => [x, 300, 0, 4, shape, 0];

describe('今のフレームに見える弾', () => {
  it('ふたごニードルは片方が消えたときも、残った針の側の砲口から飛ぶ', () => {
    const a = rig(),
      batch = new ShotBatch();
    a.paired = true;
    a.muzzles = [new Vector3(28, 12, -9), new Vector3(28, 27, 9)];
    const left: ShotRow = [332, 291, 0, 2, 'needle', 0],
      right: ShotRow = [332, 309, 0, 2, 'needle', 0];
    batch.update([right, left], snaps, [a, rig()]);
    const heights = batch.visible.map((v) => v.h);
    expect(heights[0]).toBeGreaterThan(heights[1]);
    batch.update([right], snaps, [a, rig()]);
    expect(batch.visible[0].h).toBe(heights[0]);
    a.barrel.rotation.y = -Math.PI / 2;
    a.barrel.updateMatrixWorld();
    batch.update([[291, 332, 0, 2, 'needle', Math.PI / 2]], snaps, [a, rig()]);
    expect(batch.visible[0].h).toBeCloseTo(heights[0]);
  });

  it('連射中も姿勢の更新は車体側で一度だけ。回転・反動を含む発射口は座標変換と一致する', () => {
    const a = rig(),
      rigs = [a, rig()],
      batch = new ShotBatch(),
      root = new Group();
    root.add(a.body);
    a.body.add(a.barrel);
    root.position.set(10, 4, 5);
    a.body.rotation.set(0.1, 0.3, -0.2);
    a.barrel.rotation.y = 0.8;
    a.muzzles.push(new Vector3(32, 18, 5));
    const update = vi.spyOn(root, 'updateMatrix');
    for (const recoil of [0, -4, 0]) {
      a.barrel.position.x = recoil;
      root.updateMatrixWorld(true);
      const main = a.barrel.localToWorld(a.muzzles[1].clone());
      const sub = a.body.localToWorld(a.port!.clone());
      update.mockClear();
      expect(muzzleAt(a, 3)).toEqual(main);
      expect(portAt(a)).toEqual(sub);
      batch.update([row('dot', 358), row('dot', 362), row('hook', 300)], snaps, rigs);
      expect(batch.visible[2]).toMatchObject({ x: sub.x + 300, y: sub.z + 300, h: sub.y });
      expect(update).not.toHaveBeenCalled();
    }
  });

  it('砲身の中は飛ばして記録順を保つ。空のフレームから巻き戻しても同じ入れ物と座標になる', () => {
    const batch = new ShotBatch(),
      rigs = [rig(), rig()];
    const rows = [row('dot', 302), row('hook', 318), row('dot', 309), row('dot', 362)];
    const visible = batch.visible;
    batch.update(rows, snaps, rigs);
    expect(visible.map((v) => v.q)).toEqual([rows[1], rows[3]]);
    const [a, b] = visible;
    expect(a.room).toBe(18);
    expect(b.x).toBe(362);
    const original = visible.map((v) => ({ ...v }));
    batch.update([row('reflect', 341)], snaps, rigs);
    expect(visible).toHaveLength(1);
    expect(visible[0]).toMatchObject({ x: 341, h: 18 * 0.8, room: 1000 });
    batch.update([], snaps, rigs);
    expect(visible).toHaveLength(0);
    batch.update(rows, snaps, rigs);
    expect(visible[0]).toBe(a);
    expect(visible[1]).toBe(b);
    expect(visible).toEqual(original);
  });

  it('にらみ札は背負い物から見え始め、弾と尾は同じ座標を使う', () => {
    const batch = new ShotBatch(),
      rigs = [rig(), rig()];
    const body = rigs[0].body;
    const fromPort = vi.fn(() => body);
    Object.defineProperty(rigs[0], 'body', { get: fromPort });
    const pr = [row('card', 300)];
    batch.update(pr, snaps, rigs);
    const v = batch.visible[0];
    expect(v).toMatchObject({ x: 290, y: 300, h: 15, room: 0 });
    const props = new Props();
    props.beginFrame();
    props.shot(v.q, v);
    props.endFrame();
    expect(props.group.children[0].position.toArray()).toEqual([-10, 15, 0]);
    const fx = { begin: vi.fn(), end: vi.fn(), glow: vi.fn(), streak: vi.fn() };
    drawEffects({
      fx,
      frames: [{ pr }],
      shots: batch.visible,
      rigs,
      snaps,
      snapAt: snaps.map((s) => [s]),
      builds: [{}, {}],
      head: [[0], [0]],
      evAt: [[]],
      arms: [],
      pos: 0,
      i: 0,
      post: 0,
      t: 0,
    } as unknown as FxScene);
    expect(fx.glow.mock.calls[0].slice(0, 3)).toEqual([v.x, v.y, v.h]);
    expect(fromPort).toHaveBeenCalledTimes(1);
  });

  it('弾・綱・置いた物は次のフレームで使わなければすべて隠す。戻すときに増えない', () => {
    const props = new Props(),
      batch = new ShotBatch(),
      rigs = [rig(), rig()];
    batch.update([row('hook', 348)], snaps, rigs);
    const draw = () => {
      props.beginFrame();
      for (const v of batch.visible) props.shot(v.q, v);
      props.snares.draw({ shots: batch.visible, snaps, rigs, evAt: [[]], snapAt: [], pos: 0, i: 0, t: 0 });
      props.mine([120, 120, 0]);
      props.mud([240, 240, 1, 1, 30], 0);
      props.endFrame();
    };
    draw();
    const items = props.group.children;
    const count = items.length;
    expect(count).toBeGreaterThan(4);
    props.beginFrame();
    props.endFrame();
    expect(items.every((m) => !m.visible)).toBe(true);
    draw();
    expect(items.length).toBe(count);
    expect(items.every((m) => m.visible)).toBe(true);
  });
});
