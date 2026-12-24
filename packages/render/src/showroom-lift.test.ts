import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Build } from '@toybot/types';
import { DEFAULT_PAINT } from './look';
import { ShowroomView } from './showroom';

// WebGL と canvas がない環境でも、車体の組み立て・使い回し・片付けは実物で確かめる。
const gpu = vi.hoisted(() => ({ png: vi.fn(() => 'data:image/png'), cleanup: vi.fn(), render: vi.fn() }));
vi.mock('three', async (original) => ({
  ...(await original<typeof import('three')>()),
  WebGLRenderer: class {
    shadowMap = { enabled: false };
    domElement = { toDataURL: gpu.png };
    render = gpu.render;
    setSize() {}
    setPixelRatio() {}
    setClearColor() {}
  },
}));
vi.mock('./look', async (original) => ({
  ...(await original<typeof import('./look')>()),
  setupRenderer: () => gpu.cleanup,
}));
vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  standTex: () => new THREE.Texture(),
  spotTex: () => new THREE.Texture(),
  woodTex: () => new THREE.Texture(),
  shadeTex: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  sootTex: () => new THREE.Texture(),
}));

const b: Build = {
  name: 'あお',
  frame: 'M',
  main: 'blaster',
  sub: 'none',
  device: 'none',
  legs: 'dash',
  defense: 'shield',
  chips: { at: [], mv: [], df: [] },
  paint: { ...DEFAULT_PAINT, em: 'initial' },
};

afterEach(() => vi.unstubAllGlobals());

describe('つかんで運ぶパーツの絵（ADR-300）', () => {
  it('付けるパーツだけを写し、台とマシンは元に戻す。運ぶ間は台を止める', () => {
    const drawImage = vi.fn();
    vi.stubGlobal('document', { createElement: () => ({ getContext: () => ({ drawImage }) }) });
    const view = new ShowroomView({} as HTMLCanvasElement);
    Object.assign(view.renderer.domElement, { width: 600, height: 700 });
    view.setBuild(b, 17);
    // 偽の描画はカメラを更新しないので、ここで合わせる
    (view as unknown as { camera: THREE.Camera }).camera.updateMatrixWorld();
    view.draw(0.1);
    const scene = (view as unknown as { scene: THREE.Scene }).scene;
    const shown = () => scene.children.map((o) => o.visible);
    const before = shown();
    const count = scene.children.length;
    let during: boolean[] = [];
    gpu.render.mockImplementationOnce(() => (during = shown()));
    for (const [mount, patch] of [
      ['main', { main: 'drill' }],
      ['sub', { sub: 'missile' }],
      ['device', { device: 'mine' }],
      ['chassis', { frame: 'S', defense: 'none' }],
    ] as const) {
      const shot = view.lift({ ...b, ...patch } as Build, 17, mount);
      expect(shot?.box[2], mount).toBeGreaterThan(0);
      expect(scene.children.length).toBe(count);
      expect(shown()).toEqual(before);
    }
    expect(during.filter(Boolean).length).toBeLessThan(before.filter(Boolean).length + 1);
    expect(view.lift(b, 17, 'device')).toBeNull();
    const at = view.anchor('main');
    view.draw(0.5);
    expect(view.anchor('main')).toEqual(at);
    view.settle();
    view.draw(0.5);
    expect(view.anchor('main')).not.toEqual(at);
  });
});
