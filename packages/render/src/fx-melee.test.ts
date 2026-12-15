import * as THREE from 'three';
import { afterEach, describe, expect, it } from 'vitest';
import type { MachineSnapshot } from '@toybot/record';
import { READ, type FxScene } from './fx-event';
import { meleeFx } from './fx-melee';
import { hitRadius } from './impact';
import { armTrack } from './melee-track';
import { fxMotion } from './motion';
import { FPS } from './track';

const frame = 12;
type Call = { name: string; args: unknown[] };

/** 同じ記録をどの位置からでも描けるようにして、GPU に送る直前の演出を記録する。 */
function scene(main: string, { hit = true, guard = false, height = 0, face = 0, length = 32, foeR = 17 } = {}) {
  const event = { f: frame, from: 0, to: 1, kind: 'main', hit, dmg: 24, sx: 200, sy: 300, tx: 250, ty: 300 },
    snapAt = [event.sx, event.tx].map((x, i) =>
      Array.from(
        { length },
        () => ({ x, y: 300, face, height: i ? 0 : height, guard: i ? guard : false }) as MachineSnapshot,
      ),
    ),
    rigs = snapAt.map((_, i) => {
      const R = i ? foeR : 17;
      const barrel = new THREE.Group();
      barrel.position.y = 4;
      barrel.updateMatrixWorld();
      return {
        R,
        turret: { position: new THREE.Vector3(2, R, 0) },
        barrel,
        muzzles: [new THREE.Vector3(25, 17, 0)],
      };
    }) as unknown as FxScene['rigs'],
    T = armTrack(main, 'M', 0, snapAt, [event], rigs, []),
    evAt = snapAt[0].map((_, i) => (i === frame ? [event] : []));
  const draw = (pos: number, post = 0) => {
    const calls: Call[] = [];
    const fx = new Proxy(
      {},
      {
        get:
          (_, name) =>
          (...args: unknown[]) => {
            calls.push({ name: String(name), args: args.map((a) => (a instanceof THREE.Vector3 ? a.toArray() : a)) });
          },
      },
    ) as FxScene['fx'];
    const shake = meleeFx({
      fx,
      rigs,
      arms: [T, null],
      builds: [{ main }],
      snapAt,
      evAt,
      snaps: snapAt.map((a) => a[Math.floor(pos)]),
      pos,
      post,
      i: Math.floor(pos),
    } as unknown as FxScene);
    return { calls, shake };
  };
  return { draw, T };
}

describe('近接の軌跡と接触', () => {
  afterEach(() => {
    fxMotion.calm = false;
  });

  it.each(['hammer', 'upper'])('%s は高さを含めてつながった弧を描き、接触点で星と重なる', (main) => {
    const { draw, T } = scene(main, { face: Math.PI / 2 }),
      pose = { ...T!.pose },
      { calls } = draw(frame + (main === 'hammer' ? 0 : 1.75)),
      lines = calls.filter((c) => c.name === 'ribbon').map((c) => c.args),
      stroke = lines.filter((l) => l[7] === lines[0][7]),
      star = calls.find((c) => c.name === 'star')!.args;
    // よそを向いた砲塔から振っても、弧の端が当たりからずれない
    expect(T!.strikes[0].turn).not.toBe(0);
    expect(stroke.length).toBeGreaterThan(1);
    for (let j = 1; j < stroke.length; j++) {
      expect(stroke[j].slice(0, 3)).toEqual(stroke[j - 1].slice(3, 6));
      expect(stroke[j][6]).toBeGreaterThan(stroke[j - 1][6] as number);
    }
    const first = stroke[0],
      last = stroke.at(-1)!;
    if (main === 'hammer') {
      expect(first[2]).toBeGreaterThan(last[5] as number);
      expect(last.slice(3, 5)).toEqual(star.slice(0, 2));
    } else {
      expect(first[2]).toBeLessThan(last[5] as number);
      expect(first.slice(0, 2)).toEqual(star.slice(0, 2));
    }
    expect(T!.pose).toEqual(pose);
  });

  it('ハンマーの着弾では打面の左右に衝撃を広げる。空振りや余韻に同じ線を出さない', () => {
    const { draw } = scene('hammer');
    const hit = draw(frame + 2).calls;
    const lines = hit.filter((c) => c.name === 'ribbon').map((c) => c.args);
    const center = hit.find((c) => c.name === 'star')!.args[1] as number;
    expect(lines).toHaveLength(6);
    for (const side of [-1, 1]) {
      const bursts = lines.filter((l) => ((l[1] as number) - center) * side > 0);
      expect(bursts).toHaveLength(3);
      for (const l of bursts) expect(((l[4] as number) - (l[1] as number)) * side).toBeGreaterThan(0);
    }
    expect(draw(frame + 8).calls.some((c) => c.name === 'ribbon')).toBe(false);
    const miss = scene('hammer', { hit: false }).draw(frame + 2);
    expect(miss.calls.some((c) => c.name === 'ribbon')).toBe(false);
  });

  it.each(['hammer', 'pile'])('%s の被撃は相手の縁に合わせ、同じ傷なら輪とほこりの大きさをそろえる', (main) => {
    const sample = (foeR: number) => {
      const { calls } = scene(main, { foeR, height: main === 'hammer' ? 1 : 0, guard: true }).draw(frame + 2);
      const rings = calls.filter((c) => c.name === 'ring').map((c) => c.args);
      const dust = calls.filter((c) => c.name === 'puff').map((c) => c.args);
      expect(rings).toHaveLength(main === 'hammer' ? 2 : 3);
      expect(rings.at(-1)![2]).toBe(hitRadius(24));
      if (main === 'hammer') {
        expect(dust).toHaveLength(5);
        const [x, y] = dust[0] as number[];
        expect(Math.hypot(x - 250, y - 300)).toBeCloseTo(foeR * 1.05);
      } else {
        expect(rings[0][0]).toBeCloseTo(250 - foeR);
        expect(rings[0][4]).toBe(READ);
      }
      return { radii: rings.map((r) => r[2]), sizes: dust.map((d) => d[3]) };
    };
    expect(sample(26)).toEqual(sample(12));
  });

  it('宙から打ち下ろすときも、線は杭と一緒に下がり、背後に抜けない', () => {
    const { draw, T } = scene('pile', { height: 1 }),
      { calls } = draw(frame + 0.5),
      line = calls.find((c) => c.name === 'ribbon')!.args;
    expect(T!.strikes[0].dive).toBeGreaterThan(0.2);
    expect(line[2]).toBeGreaterThan(line[5] as number);
    expect(calls.some((c) => c.name === 'streak')).toBe(false);
  });

  it.each(['hammer', 'upper', 'pile', 'drill'])('%s はシークと試合後の経過時間で同じ絵を再現し、消える', (main) => {
    const { draw } = scene(main),
      first = draw(frame + 0.5);
    expect(first.calls.some((c) => c.name === 'ribbon')).toBe(true);
    draw(frame + 8);
    draw(frame - 1);
    expect(draw(frame + 0.5)).toEqual(first);
    const last = scene(main, { length: frame + 1 });
    expect(last.draw(frame, 0.5 / FPS)).toEqual(first);
    expect(last.draw(frame, 2)).toEqual({ calls: [], shake: 0 });
  });

  it.each(['hammer', 'upper', 'pile', 'drill'])('%s の calm は命中の星を残し、空振りで星を出さない', (main) => {
    fxMotion.calm = true;
    const hit = scene(main).draw(frame + 1),
      miss = scene(main, { hit: false }).draw(frame + 1);
    expect(hit.shake).toBe(0);
    expect(miss.shake).toBe(0);
    expect(hit.calls.map((c) => c.name)).toEqual(['star']);
    expect(miss.calls.every((c) => c.name === 'ring')).toBe(true);
  });

  it('calm でも盾の合図は残す', () => {
    fxMotion.calm = true;
    const { calls } = scene('pile', { guard: true }).draw(frame + 1);
    expect(calls.find((c) => c.name === 'ring')?.args[4]).toBe(READ);
    expect(calls.some((c) => c.name === 'debris')).toBe(false);
  });
});
