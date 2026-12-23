import * as THREE from 'three';
import { afterEach, expect, it } from 'vitest';
import type { BattleEvent, FrameRecord } from '@toybot/types';
import { fallPose } from './fall';
import { fxMotion } from './motion';
import { PlaybackIndex } from './playback-index';
import { BIG_HIT, RelayCam } from './relay-cam';

const machine = (x: number, y = 300, hp = 90, height = 0) => [x, y, hp, ...Array<number>(12).fill(0), height, 0, 0, 0];
function frame(a: number[], b: number[], ...x: number[][]): FrameRecord {
  return { a, b, x, m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
}
function replay(frames: FrameRecord[], events: BattleEvent[] = []) {
  const index = new PlaybackIndex();
  index.extend(frames, events);
  return index;
}
const hit = { f: 10, from: 0, hit: true, dmg: BIG_HIT, sx: 220, sy: 300, tx: 380, ty: 300 };
const lens = (aspect = 16 / 9) => new THREE.PerspectiveCamera(38, aspect, 10, 3000);

afterEach(() => {
  fxMotion.calm = false;
});

it.each([21 / 9, 4 / 3, 9 / 16])('縦横比 %f で四隅の全機とジャンプ中の頭上札を画面に収める', (aspect) => {
  const index = replay([frame(machine(25, 25, 90, 1), machine(575, 575), machine(25, 575), machine(575, 25))]);
  const c = lens(aspect);
  const radii = [22, 17, 20, 15];
  new RelayCam().aim(c, index, radii, 0);
  c.updateMatrixWorld();
  index.frames[0].forEach(({ x, y, height }, k) => {
    const r = radii[k];
    // 車体の左右・手前の接地点と BattleView.overhead の投影位置。
    for (const [dx, h, dy] of [
      [-r, 0, r],
      [r, 0, r],
      [0, (3 * height + 2.4) * r, -1.5 * r],
    ]) {
      const p = new THREE.Vector3(x + dx - 300, h, y + dy - 300).project(c);
      expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.98);
      expect(Math.abs(p.z)).toBeLessThan(1);
    }
  });
});

/** 画面のうち、場（柵まで）の外が映る割合 */
function outside(c: THREE.PerspectiveCamera): number {
  const ray = new THREE.Raycaster(),
    floor = new THREE.Plane(new THREE.Vector3(0, 1, 0)),
    p = new THREE.Vector3();
  let out = 0;
  for (let x = -9; x <= 9; x += 2)
    for (let y = -9; y <= 9; y += 2) {
      ray.setFromCamera(new THREE.Vector2(x / 10, y / 10), c);
      const at = ray.ray.intersectPlane(floor, p);
      if (!at || Math.max(Math.abs(at.x), Math.abs(at.z)) > 318) out++;
    }
  return out / 100;
}

it.each([
  ['左奥', [40, 40], [95, 60]],
  ['右奥', [560, 40], [505, 60]],
  ['左手前', [40, 560], [95, 540]],
  ['右手前', [560, 560], [505, 540]],
])('%s の戦いでは場の内側へ構図を戻し、机を画面の 4 割までに抑える', (_, a, b) => {
  const index = replay([frame(machine(a[0], a[1]), machine(b[0], b[1]))]);
  const c = lens(1280 / 660);
  new RelayCam().aim(c, index, [17, 17], 0);
  c.updateMatrixWorld();
  expect(outside(c)).toBeLessThan(0.4);
  for (const { x, y } of index.frames[0]) {
    const p = new THREE.Vector3(x - 300, 17, y - 300).project(c);
    expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.85);
  }
});

it('壁の両端に離れて引いたときも、壁と直角の向きには場の中央へ戻す', () => {
  const c = lens();
  new RelayCam().aim(c, replay([frame(machine(560, 40), machine(560, 560))]), [17, 17], 0);
  expect(c.position.x).toBeLessThan(130);
});

it('隅の接近戦は中央より寄り、動きを減らす設定では寄らない', () => {
  const near = (x: number, y: number) => {
    const c = lens();
    new RelayCam().aim(c, replay([frame(machine(x, y), machine(x + 60, y))]), [17, 17], 0);
    return c.position.y;
  };
  expect(near(40, 40)).toBeLessThan(near(270, 300) * 0.9);
  fxMotion.calm = true;
  expect(near(40, 40)).toBeCloseTo(near(270, 300));
});

it('チーム戦で倒れた機体を追い続けず、生存者に寄り直す', () => {
  const frames = Array.from({ length: 100 }, (_, i) =>
    frame(machine(245), machine(355), machine(25, 25, i < 5 ? 90 : 0), machine(575, 575, i < 5 ? 90 : 0)),
  );
  const index = replay(frames),
    cam = new RelayCam(),
    c = lens(),
    radii = [17, 17, 17, 17];
  cam.aim(c, index, radii, 0);
  const wide = c.position.y;
  cam.aim(c, index, radii, 99);
  expect(c.position.y).toBeLessThan(wide * 0.85);
});

it('全滅後も記録が続くときは全員が収まる', () => {
  const fallen = frame(machine(25, 25, 0), machine(575, 575, 0), machine(25, 575, 0), machine(575, 25, 0));
  const index = replay([fallen, fallen]);
  const c = lens();
  new RelayCam().aim(c, index, [17, 17, 17, 17], 1);
  c.updateMatrixWorld();
  for (const { x, y } of index.frames[1]) {
    const p = new THREE.Vector3(x - 300, 0, y - 300).project(c);
    expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(1);
  }
});

it('場外ではふちを滑り落ちた機体を追い、結果表示までに勝者も入れる', () => {
  const index = replay([frame(machine(25, 25), machine(601, 560, 0))], [{ f: 0, from: 1, out: true }]);
  const cam = new RelayCam(),
    c = lens(9 / 16);
  function aim(post: number) {
    cam.aim(c, index, [17, 17], 0, post);
    c.updateMatrixWorld();
    const { x, y, h } = fallPose(post, 601, 560, 17);
    return new THREE.Vector3(x - 300, h + 17, y - 300).project(c);
  }
  expect(Math.abs(aim(0.3).x)).toBeLessThan(0.2);
  const fallen = aim(1.1);
  for (const p of [fallen, new THREE.Vector3(-275, 17, -275).project(c)]) {
    expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.95);
  }
});

it('動きを減らした場外決着では、机に落ちる機体と勝者を一緒に映す', () => {
  fxMotion.calm = true;
  const index = replay([frame(machine(300, 25), machine(300, 602, 0))], [{ f: 0, from: 1, out: true }]);
  const cam = new RelayCam(),
    c = lens();
  for (const post of [0.1, 0.3, 0.6, 1.1]) {
    cam.aim(c, index, [17, 17], 0, post);
    c.updateMatrixWorld();
    const { y, h } = fallPose(post, 300, 602, 17);
    expect(new THREE.Vector3(0, h, y - 300 + 17).project(c).y).toBeGreaterThan(-0.95);
    expect(new THREE.Vector3(0, 34, -275).project(c).y).toBeLessThan(0.95);
  }
});

it('横並びの接近戦は低く、前後に重なったら高く見る。時間切れでも構図と方角を保つ', () => {
  const cam = new RelayCam(),
    c = lens();
  const side = replay([frame(machine(240), machine(360))]);
  const depth = replay([frame(machine(300, 240), machine(300, 360))]);
  function direction(index: PlaybackIndex, post = 0) {
    cam.aim(c, index, [17, 17], 0, post);
    return c.getWorldDirection(new THREE.Vector3());
  }
  const low = direction(side),
    high = direction(depth);
  expect(low.x).toBeCloseTo(0);
  expect(high.x).toBeCloseTo(0);
  expect(low.y).toBeGreaterThan(high.y);
  const position = c.position.clone();
  expect(direction(depth, 0.3)).toEqual(high);
  expect(c.position).toEqual(position);
});

it('同じ小数位置の構図は追記・一括再生・停止中の再描画・巻き戻し・画面回転で変わらない', () => {
  const frames = Array.from({ length: 50 }, (_, i) => frame(machine(170 + i * 5), machine(430 - i * 5)));
  const full = replay(frames, [hit]),
    live = replay(frames.slice(0, 9));
  const cam = new RelayCam(),
    c = lens();
  function shot(index: PlaybackIndex, pos: number, aspect = 16 / 9) {
    c.aspect = aspect;
    c.updateProjectionMatrix();
    cam.aim(c, index, [17, 17], pos);
    cam.shake(c, pos, 0.5);
    c.updateMatrixWorld();
    return c.matrixWorld.elements.slice();
  }
  shot(live, 7.5);
  live.extend(frames.slice(0, 18), [hit]);
  const at = shot(live, 16.25);
  expect(shot(live, 16.25)).toEqual(at);
  live.extend(frames, [hit]);
  shot(live, 49);
  expect(shot(live, 16.25)).toEqual(at);
  expect(shot(full, 16.25)).toEqual(at);
  expect(shot(full, 16.25, 9 / 16)).not.toEqual(at);
  expect(shot(full, 16.25)).toEqual(at);
});

it('大きな一撃の直後はフレーム間もなめらかに寄り、静止した両機の元の構図に戻る', () => {
  const index = replay(Array(120).fill(frame(machine(220), machine(380))), [hit]);
  const cam = new RelayCam(),
    c = lens();
  function height(pos: number) {
    cam.aim(c, index, [17, 17], pos);
    return c.position.y;
  }
  const before = height(9),
    halfway = height(13.5);
  expect(halfway).toBeLessThan(height(13));
  expect(halfway).toBeGreaterThan(height(14));
  expect(height(17)).toBeLessThan(before);
  expect(height(119)).toBeCloseTo(before, 1);
});

it('動きを減らしても移動は追い、開始の旋回・一撃の寄り・揺れ・決着の寄りは省く', () => {
  const frames = Array.from({ length: 80 }, (_, i) => {
    const x = 220 + Math.max(0, i - 20) * 3;
    return frame(machine(x), machine(x + 160, 300, i === 79 ? 0 : 90));
  });
  const index = replay(frames, [hit]),
    cam = new RelayCam(),
    c = lens();
  function shot(pos: number, post = 0, intro = 0, shake = 0) {
    cam.aim(c, index, [17, 17], pos, post, intro);
    cam.shake(c, pos, shake);
    c.updateMatrixWorld();
    return c.matrixWorld.elements.slice();
  }
  const action = shot(17);
  fxMotion.calm = true;
  expect(shot(17)).not.toEqual(action);
  expect(shot(0, 0, 1)).toEqual(shot(0));
  expect(shot(17, 0, 0, 1)).toEqual(shot(17));
  expect(shot(17)).toEqual(shot(9));
  const start = c.position.x;
  expect(shot(79, 0.1)).toEqual(shot(79));
  expect(c.position.x).toBeGreaterThan(start);
});

it('決着直後は倒れた側に寄り、その後は離れた勝者も画面に収める', () => {
  const a = machine(15, 30);
  const index = replay([frame(a, machine(580, 565)), frame(a, machine(580, 565, 0))], []);
  const cam = new RelayCam(),
    c = new THREE.PerspectiveCamera(38, 16 / 9, 10, 3000);
  function aim(post: number) {
    cam.aim(c, index, [17, 17], 1, post);
    c.updateMatrixWorld();
    return index.frames[1].map((m) => new THREE.Vector3(m.x - 300, 20, m.y - 300).project(c));
  }
  expect(Math.abs(aim(0.1)[0].x)).toBeGreaterThan(1);
  for (const p of aim(1.6)) expect(Math.max(Math.abs(p.x), Math.abs(p.y))).toBeLessThan(0.95);
});
