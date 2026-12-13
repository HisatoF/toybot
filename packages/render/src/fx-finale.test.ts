import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { FALL_DROP, FALL_LAND, fallPose } from './fall';
import type { FxScene } from './fx-event';
import { finaleFx } from './fx-machines';
import { ToyBits } from './fx-toy';
import { SIDE } from './look';
import { fxMotion } from './motion';
import { DESK_Y } from './room';
import { FPS } from './track';

/** 発光や煙は呼び出しを記録。飛び出す物は実物のインスタンスで位置・姿勢・枚数を確かめる。 */
function scene(hp = [8, 0], fell = -1) {
  const bits = new ToyBits();
  const fx = {
    flash: vi.fn(),
    flare: vi.fn(),
    star: vi.fn(),
    ring: vi.fn(),
    puff: vi.fn(),
    streak: vi.fn(),
    sparkBurst: vi.fn(),
    scorchMark: vi.fn(),
    debris: vi.fn(bits.debris.bind(bits)),
    parts: vi.fn(bits.parts.bind(bits)),
    confetti: vi.fn(bits.confetti.bind(bits)),
  };
  const S = {
    fx,
    win: 0,
    snaps: hp.map((v, k) => ({ x: fell === k ? -2 : 80 + k * 140, y: 300, hp: v })),
    rigs: hp.map(() => ({ R: 17 })),
    builds: hp.map(() => ({})),
    down: hp.map((v) => (v > 0 ? Infinity : 0)),
    fell: hp.map((_, k) => (k === fell ? 0 : -1)),
  } as unknown as FxScene;
  const draw = (post: number, pos = 0) => {
    for (const spy of Object.values(fx)) spy.mockClear();
    bits.begin();
    S.pos = pos;
    S.post = post;
    const shake = finaleFx(S);
    bits.end();
    return shake;
  };
  const layers = bits.group.children as THREE.InstancedMesh[];
  return { fx, draw, layers };
}

const matrices = (im: THREE.InstancedMesh) => im.instanceMatrix.array.slice(0, im.count * 16);

describe('決着の時間差と場所', () => {
  afterEach(() => {
    fxMotion.calm = false;
  });

  it('小さな光、塗装、歯車とばね、左右の紙吹雪が順に出る。シーク後も同じ姿勢と位置に戻る', () => {
    const { draw, fx, layers } = scene();
    expect(draw(0.02)).toBeGreaterThan(0);
    expect(fx.flash).toHaveBeenCalledOnce();
    expect(fx.flash.mock.calls[0][1]).toBeLessThan(17);
    expect(fx.debris).not.toHaveBeenCalled();
    draw(0.07);
    expect(fx.debris).toHaveBeenCalledOnce();
    expect(fx.parts).not.toHaveBeenCalled();
    draw(0.3);
    expect(fx.parts).toHaveBeenCalledOnce();
    expect(fx.flash).not.toHaveBeenCalled();
    expect(fx.confetti).not.toHaveBeenCalled();
    draw(0.7);
    expect(fx.confetti).toHaveBeenCalledOnce();
    draw(1);
    expect(fx.confetti).toHaveBeenCalledTimes(2);
    expect(layers.every((im) => im.count > 0)).toBe(true);
    const before = layers.map(matrices);
    draw(6);
    expect(layers.every((im) => im.count === 0 && !im.visible)).toBe(true);
    draw(1);
    expect(layers.map(matrices)).toEqual(before);
  });

  it('場外では機体が壊れず、机の高さで着地の輪とほこりが出る', () => {
    const { draw, fx } = scene([8, 0], 1);
    expect(draw(FALL_LAND - 0.02)).toBe(0);
    expect(fx.ring).not.toHaveBeenCalled();
    const t = FALL_LAND + 0.02,
      p = fallPose(t, -2, 300, 17);
    expect(draw(t)).toBeGreaterThan(0);
    const ring = fx.ring.mock.calls[0];
    expect(ring.slice(0, 2)).toEqual([p.x, p.y]);
    const desk = DESK_Y - FALL_DROP;
    expect(ring[5]).toBeGreaterThan(desk);
    expect(ring[5]).toBeLessThan(desk + 2);
    expect(fx.puff.mock.calls[0][2]).toBeLessThan(p.h);
    expect(fx.parts).not.toHaveBeenCalled();
    expect(fx.scorchMark).not.toHaveBeenCalled();
  });

  it('チーム戦では途中の KO に紙吹雪を出さず、決着後は残った勝者だけを祝う', () => {
    const { draw, fx } = scene([8, 5, 0, 7]);
    draw(0, FPS * 0.3);
    expect(fx.parts).toHaveBeenCalledOnce();
    expect(fx.confetti).not.toHaveBeenCalled();
    draw(1, FPS * 2);
    expect(fx.confetti).toHaveBeenCalledTimes(2);
    for (const [x] of fx.confetti.mock.calls) expect(Math.abs(x - 80)).toBeLessThan(50);
  });

  it('時間切れでは壊れる演出を出さず、勝った 2 台の紙吹雪をプールに収める', () => {
    const { draw, fx, layers } = scene([8, 4, 7, 3]);
    expect(draw(1)).toBe(0);
    expect(fx.scorchMark).not.toHaveBeenCalled();
    expect(fx.confetti).toHaveBeenCalledTimes(4);
    const count = fx.confetti.mock.calls[0][6];
    for (const args of fx.confetti.mock.calls) {
      expect(args[6]).toBe(count);
      expect(args[7][0]).toBe(SIDE[0]);
    }
    expect(layers[3].count).toBe(4 * count);
    // 再生が止まるときに紙が宙に残らない。
    draw(3.5);
    const paper = matrices(layers[3]);
    for (let i = 13; i < paper.length; i += 16) expect(paper[i]).toBeLessThan(1);
  });

  it('動きを減らすと KO は止まった跡だけになり、場外でも揺れない', () => {
    fxMotion.calm = true;
    const { draw, fx } = scene();
    for (const t of [0.02, 0.24, 0.8, 1.2]) {
      expect(draw(t)).toBe(0);
      const active = Object.entries(fx).filter(([, spy]) => spy.mock.calls.length > 0);
      expect(active.map(([name]) => name)).toEqual(['scorchMark']);
    }
    const out = scene([8, 0], 1);
    expect(out.draw(FALL_LAND + 0.03)).toBe(0);
    expect(out.fx.puff).not.toHaveBeenCalled();
  });
});

it('着地後に歯車は水平、ばねは元の長さに戻って直立し、紙も床で動かない', () => {
  const bits = new ToyBits();
  const draw = (t: number) => {
    bits.begin();
    bits.parts(300, 300, 17, t, 8, 808, 10, 5);
    bits.confetti(300, 300, 17, t, 8, 31, 36, [SIDE[0]]);
    bits.end();
    return bits.group.children as THREE.InstancedMesh[];
  };
  const layers = draw(5);
  const m = new THREE.Matrix4(),
    size = new THREE.Vector3();
  for (const im of layers.slice(1)) {
    expect(im.count).toBeGreaterThan(0);
    for (let k = 0; k < im.count; k++) {
      im.getMatrixAt(k, m);
      size.setFromMatrixScale(m);
      if (im === layers[2]) {
        expect(size.y).toBeCloseTo(size.x);
        expect(m.elements[5]).toBeCloseTo(size.y);
      } else expect(m.elements[9]).toBeCloseTo(size.z);
    }
  }
  const settled = layers.map(matrices);
  expect(draw(6).map(matrices)).toEqual(settled);
});
