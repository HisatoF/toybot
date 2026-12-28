import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startPads, type Build } from '@toybot/types';
import { DEFAULT_PAINT, SIDE } from './look';
import { PortraitMaker } from './portrait';
import { ShowroomView } from './showroom';
import * as print from './mat-print';
import * as tex from './tex';
import type { Match } from './match';
import { BattleView } from './view';
import { RelayCam } from './relay-cam';
import { fxMotion } from './motion';
import { muzzleAt } from './shots';
import { LOOK_KEYS } from './looks';
import * as director from './fx-director';
import * as vehicle from './vehicle';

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

beforeEach(() => {
  vi.stubGlobal('document', { createElement: () => ({}) });
});
afterEach(() => {
  fxMotion.calm = false;
  vi.restoreAllMocks();
  vi.clearAllMocks();
  gpu.render.mockReset();
  vi.unstubAllGlobals();
});

it('画面を回転しても頭上の座標と音の左右は同じ投影を使い、描画中に画面の寸法を読み直さない', () => {
  const view = new BattleView({} as HTMLCanvasElement, { pixelRatio: 2 });
  view.camera.position.set(0, 0, 500);
  view.camera.updateMatrixWorld();
  for (const [w, h] of [
    [1024, 768],
    [768, 1024],
  ]) {
    view.resize(w, h);
    expect(view.project(300, 300)).toEqual({ x: w / 2, y: h / 2 });
    const x = view.project(380, 300).x;
    expect(x).toBeGreaterThan(w / 2);
    expect(view.screenX(380, 300)).toBeCloseTo((x / w) * 2 - 1);
  }
  // 画面幅 960、CSS zoom 0.75 のときは HUD の座標系が幅 1280。
  let reads = 0;
  Object.defineProperties(view.renderer.domElement, {
    clientWidth: { get: () => (++reads, 1280) },
    clientHeight: { get: () => (++reads, 800) },
  });
  view.resize(960, 600);
  expect(view.project(300, 300)).toEqual({ x: 640, y: 400 });
  expect(view.project(300, 300)).toEqual({ x: 640, y: 400 });
  expect(reads).toBe(2);
  view.dispose();
});

it('チーム戦から1対1に切り替えると、カメラと演出は新しい試合の機体と出来事だけを見る', () => {
  const aim = vi.spyOn(RelayCam.prototype, 'aim');
  const fx = vi.spyOn(director, 'drawEffects');
  const view = new BattleView({} as HTMLCanvasElement);
  const machine = (x: number) => [x, 300, 90, ...new Array(16).fill(0)];
  const f = { a: machine(120), b: machine(480), m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
  const duel: Match = {
    builds: [b, b],
    radii: [17, 17],
    stage: { name: '机', obs: [] },
    frames: [f],
    events: [],
    win: -1,
  };
  view.load({
    ...duel,
    builds: [b, b, b, b],
    radii: [17, 17, 17, 17],
    frames: [{ ...f, x: [machine(180), machine(420)], tg: [3, 2, 1, 0] }],
    events: [{ f: 0, from: 2, out: true }],
  });
  view.draw(0);
  expect(aim.mock.lastCall![1].frames[0]).toHaveLength(4);
  view.load(duel);
  view.draw(0);
  const index = aim.mock.lastCall![1];
  expect(index.frames[0]).toHaveLength(2);
  expect(index.full).toEqual([90, 90]);
  expect(aim.mock.lastCall![2]).toEqual(duel.radii);
  expect(fx.mock.lastCall![0].snaps).toBe(index.frames[0]);
  expect(fx.mock.lastCall![0].fell).toEqual([-1, -1]);
  expect(view.eventsAround(0, 1)).toEqual([]);
  duel.frames.push({ ...f, a: machine(140) });
  view.appendFrames();
  view.draw(0.5);
  expect(aim.mock.lastCall![3]).toBe(0.5);
  view.draw(1);
  expect(fx.mock.lastCall![0].snaps[0].x).toBe(140);
  view.draw(0);
  expect(fx.mock.lastCall![0].snaps[0].x).toBe(120);
  duel.frames[0] = { ...f, a: machine(100) };
  view.reindex();
  view.draw(0);
  expect(aim.mock.lastCall![1].frames[0][0].x).toBe(100);
  view.dispose();
  expect(gpu.cleanup).toHaveBeenCalledOnce();
});

it('同じマップでも1対1とチーム戦は別の版を使い、古い記録の機体は記録どおりに置く', () => {
  const printed = vi.spyOn(print, 'matTex');
  const vehicleOf = vi.spyOn(vehicle, 'buildVehicle');
  const view = new BattleView({} as HTMLCanvasElement);
  const duel: Match = {
    builds: [b, b],
    radii: [17, 17],
    stage: { name: '開始位置の広場', obs: [] },
    frames: [],
    events: [],
    win: -1,
  };
  // 初回フレームを受け取る前から台数で版が決まる。
  view.load(duel);
  const machine = (x: number, y: number) => [x, y, 90, ...new Array(16).fill(0)];
  duel.frames.push({ a: machine(111.25, 329), b: machine(488, 218.5), m: [], tu: [], bo: [], cf: [], pr: [], mg: [] });
  view.appendFrames();
  view.draw(0);
  const root = (vehicleOf.mock.results[0].value as vehicle.VehicleRig).root;
  expect([root.position.x, root.position.z]).toEqual([111.25 - 300, 329 - 300]);
  view.load({ ...duel, builds: [b, b, b, b], radii: [17, 17, 17, 17], frames: [] });
  view.load(duel);
  expect(printed.mock.calls.map(([, , team]) => team)).toEqual([false, true]);
  view.dispose();
});

it('全マットでエンジンと同じ開始位置に2台分または4台分の陣営色を刷る', () => {
  const marks: unknown[][] = [];
  const translate = vi.fn();
  const gradient = () => ({ addColorStop() {} });
  // 版下のうち陣営色で塗った円の位置だけを記録する。
  const ctx = new Proxy(
    {
      translate,
      createImageData: (w: number, h: number) => ({ data: new Uint8ClampedArray(w * h * 4) }),
      createLinearGradient: gradient,
      createRadialGradient: gradient,
      fill(this: CanvasRenderingContext2D) {
        if (SIDE.some((color) => color === this.fillStyle)) marks.push([...translate.mock.lastCall!, this.fillStyle]);
      },
    },
    { get: (target, key) => Reflect.get(target, key) ?? (() => {}) },
  ) as unknown as CanvasRenderingContext2D;
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => ctx }) });
  vi.spyOn(tex, 'paint').mockImplementation((_, __, draw) => {
    draw(ctx);
    return new THREE.CanvasTexture({} as HTMLCanvasElement);
  });
  for (const key of Object.keys(print.THEMES))
    for (const team of [false, true]) {
      marks.length = 0;
      print.matTex(key, { name: key, obs: [] }, team).dispose();
      expect(marks, key).toEqual(startPads(team).map(({ x, y }, i) => [x, y, SIDE[i & 1]]));
    }
});

it('発射口と車体が反動から戻る。停止・巻き戻し・動きを減らす設定でも足もとはずれない', () => {
  const build = vi.spyOn(vehicle, 'buildVehicle');
  const view = new BattleView({} as HTMLCanvasElement);
  const machine = (x: number) => [x, 300, 90, ...Array<number>(16).fill(0)];
  const f = { a: machine(220), b: machine(380), m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
  view.load({
    builds: [b, b],
    radii: [17, 17],
    stage: { name: '机', obs: [] },
    frames: [f, f, f],
    win: -1,
    events: [
      { f: 1, from: 0, kind: 'main', fire: true },
      { f: 1, from: 0, kind: 'main', hit: true, dmg: 40, sx: 220, sy: 300, tx: 380, ty: 300 },
    ],
  });
  const shooter = build.mock.results[0].value as vehicle.VehicleRig;
  const target = build.mock.results[1].value as vehicle.VehicleRig;
  function pose(pos: number, post = 0) {
    view.draw(pos, post);
    expect(target.root.position.x).toBe(80);
    return { mouth: muzzleAt(shooter).x, pitch: target.body.rotation.z, height: target.body.scale.y };
  }
  const rest = pose(0.95);
  const recoil = pose(1.5);
  expect(recoil.mouth).toBeLessThan(rest.mouth);
  expect(recoil.pitch).toBeGreaterThan(rest.pitch);
  expect(recoil.height).toBeLessThan(rest.height);
  expect(pose(1.5)).toEqual(recoil);
  expect(pose(2, 0.5)).toEqual(rest);
  expect(pose(1.5)).toEqual(recoil);
  fxMotion.calm = true;
  expect(pose(1.5)).toEqual(rest);
  expect(target.paints[0].emissive.r).toBeGreaterThan(0);
  view.dispose();
});

it('外れた爆発で相手は光らず、最後の被弾だけが光って消える', () => {
  const build = vi.spyOn(vehicle, 'buildVehicle');
  const view = new BattleView({} as HTMLCanvasElement);
  const machine = (x: number) => [x, 300, 90, ...new Array(16).fill(0)];
  const f = { a: machine(120), b: machine(480), m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
  view.load({
    builds: [b, b],
    radii: [17, 17],
    stage: { name: '机', obs: [] },
    frames: [f, f],
    win: -1,
    events: [
      { f: 0, from: 0, kind: 'bomb', hit: true, boom: true, dmg: 0, tx: 230, ty: 300, rad: 26 },
      { f: 1, from: 0, kind: 'main', hit: true, dmg: 12, sx: 120, sy: 300, tx: 480, ty: 300 },
    ],
  });
  const rig = build.mock.results[1].value as vehicle.VehicleRig;
  const paint = rig.paints[0];
  view.draw(0);
  expect(paint.emissive.r).toBe(0);
  view.draw(1);
  expect(paint.emissive.r).toBeGreaterThan(0);
  view.draw(1, 0.3);
  expect(paint.emissive.r).toBe(0);
  expect(view.eventsAround(1.5, 36).at(-1)?.age).toBeCloseTo(0.5 / 36);
  expect(view.eventsAround(37, 36)).toEqual([]);
  view.dispose();
});

/** カメラから見たときに、札の中央から最も遠い頂点。1 が画面の端。 */
function extent(model: THREE.Object3D, camera: THREE.Camera): number {
  model.updateWorldMatrix(true, true);
  camera.updateMatrixWorld();
  const vertex = new THREE.Vector3();
  let edge = 0;
  model.traverseVisible((o) => {
    if (!(o instanceof THREE.Mesh) || o.material.transparent) return;
    const points = o.geometry.attributes.position;
    for (let i = 0; i < points.count; i++) {
      vertex.fromBufferAttribute(points, i).applyMatrix4(o.matrixWorld).project(camera);
      edge = Math.max(edge, Math.abs(vertex.x), Math.abs(vertex.y));
    }
  });
  return edge;
}

const frames = [
  ['S', 12],
  ['M', 17],
  ['L', 26],
] as const;

describe('展示台と札の見た目', () => {
  it('ギャロップホイールは左右が同じ軸で回り、どの角度でも突起が台座の下に収まる', () => {
    const r = 17;
    const rig = vehicle.buildVehicle({ ...b, legs: 'gallop', main: 'lance', defense: 'crest' }, r, SIDE[0]);
    rig.body.updateMatrixWorld(true);
    const base = rig.body.children.filter((m) => m instanceof THREE.Mesh);
    const ray = new THREE.Raycaster();
    ray.ray.direction.set(0, 1, 0);
    expect(rig.wheels).toHaveLength(2);
    for (const axle of rig.wheels) {
      expect(axle.children).toHaveLength(1);
      const wheel = axle.children[0] as THREE.Mesh;
      const p = wheel.geometry.attributes.position;
      // 車軸のローカル y が回転軸。中心からの最大距離で、突起が真上に来る瞬間まで含める。
      let radius = 0;
      for (let i = 0; i < p.count; i++) radius = Math.max(radius, Math.hypot(p.getX(i), p.getZ(i)));
      const bounds = new THREE.Box3().setFromObject(axle, true);
      expect(bounds.min.z).toBeLessThan(-0.9 * r);
      expect(bounds.max.z).toBeGreaterThan(0.9 * r);
      expect(Math.abs(axle.position.y - radius)).toBeLessThan(0.012 * r);
      // 塗り面より低い黒い底板も含め、4 輪の接地位置から上向きに測る。
      for (const side of [-1, 1]) {
        ray.ray.origin.set(axle.position.x, 0, side * 0.86 * r);
        const [bottom] = ray.intersectObjects(base, false);
        expect(bottom.distance - (axle.position.y + radius)).toBeGreaterThan(0.03 * r);
      }
    }
  });

  it('長いパーツ・尾びれ・背の高いアンテナも含めて札の枠に収まる', () => {
    const maker = new PortraitMaker();
    let label = '';
    gpu.render.mockImplementation((scene: THREE.Scene, camera: THREE.Camera) => {
      const edge = extent(scene, camera);
      expect(edge, label).toBeGreaterThan(0.48);
      expect(edge, label).toBeLessThan(0.98);
    });
    for (const [frame, r] of frames) {
      for (const [i, main] of LOOK_KEYS.main.entries()) {
        const legs = LOOK_KEYS.legs[i % LOOK_KEYS.legs.length];
        const build = { ...b, frame, main, legs, sub: 'net', device: 'magnet' };
        label = [frame, legs, main].join(' ');
        maker.draw(build, r, SIDE[0]);
        label = [frame, main].join(' ');
        maker.drawMain(build, r, SIDE[0]);
      }
    }
    for (const name of LOOK_KEYS.pack) {
      label = name;
      maker.drawPack(name);
    }
    maker.dispose();
  });

  it('長いランスの先まで、展示台を回しても縦長・横長の枠に収まる', () => {
    const build = vi.spyOn(vehicle, 'buildVehicle');
    const view = new ShowroomView(document.createElement('canvas'));
    gpu.render.mockImplementation((_scene: THREE.Scene, camera: THREE.Camera) => {
      const rig = build.mock.results.at(-1)!.value as vehicle.VehicleRig;
      expect(extent(rig.body, camera)).toBeLessThan(0.99);
    });
    for (const [frame, r] of frames) {
      view.setBuild({ ...b, frame, legs: 'gallop', main: 'lance', defense: 'crest' }, r);
      for (const width of [340, 460, 840, 1120]) {
        view.resize(width, 640);
        for (let i = 0; i < 16; i++) {
          view.drag(12.5 * Math.PI);
          view.draw(0.1);
        }
      }
    }
    view.dispose();
  });

  it('展示台を一周させても車輪やアンテナが切れず、横の飾りは半径に比例する', () => {
    const build = vi.spyOn(vehicle, 'buildVehicle');
    const view = new ShowroomView(document.createElement('canvas'));
    view.resize(460, 400);
    let label = '';
    gpu.render.mockImplementation((_scene: THREE.Scene, camera: THREE.Camera) => {
      const rig = build.mock.results.at(-1)!.value as vehicle.VehicleRig;
      expect(extent(rig.body, camera), label).toBeLessThan(1);
    });
    for (const [frame, r] of frames) {
      for (const legs of LOOK_KEYS.legs) {
        label = [frame, legs].join(' ');
        view.setBuild({ ...b, frame, legs, defense: 'none' }, r);
        const rig = build.mock.results.at(-1)!.value as vehicle.VehicleRig;
        const bounds = new THREE.Box3().setFromObject(rig.body, true);
        // 親の展示用倍率を除いて、機体半径に対する横幅を測る。
        bounds.applyMatrix4(rig.root.matrixWorld.clone().invert());
        expect(Math.max(bounds.max.z, -bounds.min.z) / r, label).toBeLessThan(1.71);
        for (let i = 0; i < 8; i++) {
          view.drag(25 * Math.PI);
          view.draw(i ? 0.1 : 0.65);
        }
      }
    }
    view.dispose();
  });
  it('塗りの省略と既定値は同じ。頭文字を使わない場合、名前が変わっても同じ', () => {
    const a = vehicle.vehicleKeys({ ...b, paint: undefined }, 17);
    expect(vehicle.vehicleKeys({ ...b, name: '別名', paint: DEFAULT_PAINT }, 17)).toEqual(a);
    const c = vehicle.vehicleKeys(b, 17);
    expect(c.shape).toBe(a.shape);
    expect(c.appearance).not.toBe(a.appearance);
    expect(vehicle.vehicleKeys(b, 18).appearance).not.toBe(c.appearance);
  });

  it('作戦だけの変更なら車体を作り直さず、塗りや装備が変わると作り直す。最後の描画前でも材質を返す', () => {
    const build = vi.spyOn(vehicle, 'buildVehicle');
    const view = new ShowroomView(document.createElement('canvas'));
    view.setBuild(b, 17);
    const original = vi.spyOn(build.mock.results[0].value.paints[0], 'dispose');
    view.setBuild({ ...b, special: 'drift', chips: { ...b.chips, mv: [{ if: 'always', do: 'stop' }] } }, 17);
    expect(build).toHaveBeenCalledTimes(1);
    view.setBuild({ ...b, paint: DEFAULT_PAINT }, 17);
    view.setBuild({ ...b, main: 'drill', paint: DEFAULT_PAINT }, 17);
    expect(build).toHaveBeenCalledTimes(3);
    const last = vi.spyOn(build.mock.results[2].value.paints[0], 'dispose');
    expect(original).not.toHaveBeenCalled();
    view.dispose();
    expect(original).toHaveBeenCalledOnce();
    expect(last).toHaveBeenCalledOnce();
    expect(gpu.cleanup).toHaveBeenCalledOnce();
  });

  it('頭文字の印が同じ札だけを使い回す。札には陣営の輪がない', () => {
    const maker = new PortraitMaker();
    maker.draw(b, 17, SIDE[0]);
    maker.draw({ ...b, name: 'あか' }, 17, SIDE[1]);
    expect(gpu.png).toHaveBeenCalledOnce();
    maker.draw({ ...b, name: 'みどり' }, 17, SIDE[0]);
    expect(gpu.png).toHaveBeenCalledTimes(2);
    maker.dispose();
  });

  it('主武器の札では砲塔だけを組む。装甲車だけが砲塔にアンテナを持つ', () => {
    const build = vi.spyOn(vehicle, 'buildVehicle');
    const turret = vi.spyOn(vehicle, 'buildTurret');
    const maker = new PortraitMaker();
    for (const frame of ['S', 'M', 'L'] as const) maker.drawMain({ ...b, frame }, 17, SIDE[0]);
    maker.drawMain({ ...b, paint: DEFAULT_PAINT, device: 'mine' }, 17, SIDE[1]);
    expect(build).not.toHaveBeenCalled();
    expect(turret.mock.results.map((r) => !!r.value.antenna)).toEqual([false, true, false]);
    const last = vi.spyOn(turret.mock.results[2].value.paint, 'dispose');
    maker.dispose();
    expect(last).toHaveBeenCalledOnce();
  });

  it('主武器・背負い物・障害物を札の中心へ寄せ、種類ごとの大きさに合わせる', () => {
    const maker = new PortraitMaker();
    const edges: number[] = [];
    gpu.render.mockImplementation((scene: THREE.Scene, camera: THREE.Camera) => {
      edges.push(extent(scene, camera));
    });
    maker.drawMain(b, 17, SIDE[0]);
    maker.drawPack('net');
    maker.drawProp('eraser');
    expect(edges).toHaveLength(3);
    edges.forEach((edge, i) => expect(edge).toBeCloseTo(i === 0 ? 0.9 : 0.84, 4));
    maker.dispose();
  });

  it('撮影に失敗しても形を残さず、次に同じ品を描き直せる', () => {
    const maker = new PortraitMaker();
    gpu.png.mockImplementationOnce(() => {
      throw new Error('PNG');
    });
    expect(() => maker.drawPack('net')).toThrow('PNG');
    const scene = gpu.render.mock.calls[0][0] as THREE.Scene;
    expect(scene.children.every((child) => child instanceof THREE.Light)).toBe(true);
    expect(maker.drawPack('net')).toBe('data:image/png');
    expect(maker.drawPack('none')).toBe('');
    expect(gpu.png).toHaveBeenCalledTimes(2);
    maker.dispose();
  });
});
