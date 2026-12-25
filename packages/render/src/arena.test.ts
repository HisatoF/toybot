import * as THREE from 'three';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { startPads, type Stage } from '@toybot/types';
import { type Arena, buildArena } from './arena';
import { ARENA, disposeTree } from './look';
import * as print from './mat-print';
import { obstacle } from './stationery';
import * as tex from './tex';

// WebGL や canvas は使わず、絵だけを差し替えて本物の立体と材質の寿命を調べる。
beforeEach(() => {
  for (const name of ['woodTex', 'shadeTex', 'beltTex'] as const)
    vi.spyOn(tex, name).mockReturnValue(new THREE.Texture());
  vi.spyOn(tex, 'paint').mockImplementation(() => new THREE.Texture() as THREE.CanvasTexture);
  vi.spyOn(print, 'matTex').mockImplementation(() => new THREE.Texture());
});
afterEach(() => vi.restoreAllMocks());

function close(arena: Arena): void {
  const later = disposeTree(arena.group);
  arena.dispose();
  for (const material of later) material.dispose();
}

function meshes(root: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) out.push(o);
  });
  return out;
}

/** 元絵またはその写しを貼った面を探す。 */
function surface(arena: Arena, original: THREE.Texture) {
  for (const mesh of meshes(arena.group)) {
    const material = mesh.material;
    if (material instanceof THREE.MeshStandardMaterial && material.map?.source === original.source)
      return { mesh, material, map: material.map };
  }
  throw new Error('絵を貼った面がない');
}

describe('対戦場のひな形', () => {
  it.each([false, true])('開幕の弧は左右のガイドに重なり、画面ごとに消えて巻き戻せる（チーム戦 %s）', (team) => {
    const make = () => buildArena({ name: '広場', obs: [] }, 'open', [], [], team);
    const a = make(),
      b = make();
    const marks = (arena: Arena) =>
      arena.group.getObjectByName('opening-marks') as THREE.InstancedMesh<THREE.RingGeometry, THREE.MeshBasicMaterial>;
    const layer = marks(a),
      other = marks(b);
    expect(layer.count).toBe(startPads(team).length * 2);
    for (let i = 0; i < layer.count; i++) {
      const pose = new THREE.Matrix4();
      layer.getMatrixAt(i, pose);
      const { x, y } = startPads(team)[Math.floor(i / 2)];
      expect([pose.elements[12], pose.elements[14]]).toEqual([x - ARENA / 2, y - ARENA / 2]);
    }
    a.tick(0.8);
    expect(layer.material.opacity).toBeGreaterThan(0);
    expect(layer.material.opacity).toBeLessThan(other.material.opacity);
    a.tick(1.4);
    expect(layer.visible).toBe(false);
    expect(other.visible).toBe(true);
    a.tick(0);
    expect(layer.visible).toBe(true);
    expect(layer.material.opacity).toBe(other.material.opacity);
    close(a);
    close(b);
  });

  it('帯の形を共有し、流れと巻き戻しは画面ごとに独立。帯の写しは試合ごとに解放する', () => {
    const stage: Stage = { name: '帯', obs: [], belts: [[60, 135, 480, 75, 70, 0]] };
    const a = buildArena(stage, 'factory');
    const b = buildArena(stage, 'factory');
    const left = surface(a, tex.beltTex());
    const right = surface(b, tex.beltTex());
    expect(left.mesh.geometry).toBe(right.mesh.geometry);
    expect(left.map).not.toBe(right.map);
    expect(left.map.repeat.x).toBeCloseTo((480 - 6) / tex.BELT_TILE);
    a.tick(0.5);
    b.tick(2);
    expect(left.map.offset.x).toBeCloseTo(-35 / tex.BELT_TILE);
    expect(right.map.offset.x).toBeCloseTo(1 - 140 / tex.BELT_TILE);
    a.tick(0);
    expect(left.map.offset.x).toBeCloseTo(0);
    expect(right.map.offset.x).toBeCloseTo(1 - 140 / tex.BELT_TILE);
    const freed = vi.spyOn(left.map, 'dispose');
    const other = vi.spyOn(right.map, 'dispose');
    close(a);
    expect(freed).toHaveBeenCalledTimes(1);
    expect(other).not.toHaveBeenCalled();
    close(b);
    expect(other).toHaveBeenCalledTimes(1);
  });

  it('直近2件から外れても最後の画面が閉じるまで待ち、ひな形が持つ資源だけを1度捨てる', () => {
    const stage: Stage = { name: '机', obs: [] };
    const a = buildArena(stage);
    const b = buildArena(stage);
    const wood = surface(a, tex.woodTex());
    const mat = surface(a, vi.mocked(print.matTex).mock.results[0].value);
    const owned = [wood.mesh.geometry, wood.material, wood.map, mat.map].map((o) => vi.spyOn(o, 'dispose'));
    const shared = [tex.woodTex(), tex.shadeTex()].map((o) => vi.spyOn(o, 'dispose'));
    close(buildArena({ name: '別の場1', obs: [] }));
    close(buildArena({ name: '別の場2', obs: [] }));
    close(a);
    a.dispose();
    for (const call of owned) expect(call).not.toHaveBeenCalled();
    close(b);
    for (const call of owned) expect(call).toHaveBeenCalledTimes(1);
    for (const call of shared) expect(call).not.toHaveBeenCalled();
  });
});

/** 材質・影の設定ごとに三角形を数える。 */
function triangles(root: THREE.Object3D): Map<string, number> {
  const counts = new Map<string, number>();
  for (const m of meshes(root)) {
    if (Array.isArray(m.material)) throw new Error('障害物の材質は1つずつ数える');
    const id = [m.material.uuid, m.castShadow, m.receiveShadow].join();
    const n = m.geometry.index?.count ?? m.geometry.attributes.position.count;
    counts.set(id, (counts.get(id) ?? 0) + n / 3);
  }
  return counts;
}

it('動く物と壊れる物はつや・影・大きさを保って結合し、移動と段の表示だけを個別に変える', () => {
  const stage: Stage = {
    name: '町',
    obs: [
      [200, 300, 16],
      [170, 115, 34],
      [365, 207, 22],
    ],
    props: ['car', 'house', 'tower'],
  };
  const a = buildArena(stage, 'town', [0], [1, 2]);
  const b = buildArena(stage, 'town', [0], [1, 2]);
  const at = (v: Arena, i: number) => v.group.children.find((o) => o.userData.obstacleIndex === i)!;
  stage.obs.forEach(([x, y, r], i) => {
    const original = obstacle(stage.props![i], x - ARENA / 2, y - ARENA / 2, r, i);
    const copy = at(a, i);
    expect(meshes(copy).length).toBeLessThan(meshes(original).length);
    expect(meshes(copy)[0].geometry).toBe(meshes(at(b, i))[0].geometry);
    expect(triangles(copy)).toEqual(triangles(original));
    const before = new THREE.Box3().setFromObject(original, true);
    const after = new THREE.Box3().setFromObject(copy, true);
    expect(before.min.distanceTo(after.min)).toBeLessThan(0.0001);
    expect(before.max.distanceTo(after.max)).toBeLessThan(0.0001);
  });
  a.tick(1, [0, 200, 300], [0, 220, 340], 0.5, [1, 0.5, 2, 0]);
  a.group.updateMatrixWorld();
  expect(at(a, 0).getWorldPosition(new THREE.Vector3()).toArray()).toEqual([-90, 0, 20]);
  expect(at(b, 0).position.toArray()).toEqual([-100, 0, 0]);
  expect(at(a, 1).children.map((layer) => layer.visible)).toEqual([true, true, false, false]);
  expect(at(a, 2).visible).toBe(false);
  expect(at(b, 1).children.every((layer) => layer.visible)).toBe(true);
  expect(at(b, 2).visible).toBe(true);
  a.tick(0, [0, 200, 300], undefined, 0, [1, 1, 2, 1]);
  expect(at(a, 1).children.every((layer) => layer.visible)).toBe(true);
  expect(at(a, 2).visible).toBe(true);
  close(a);
  close(b);
});

it('接地影は移動を補間し、壊れた物を飛ばし、巻き戻すと元の位置と数に戻る', () => {
  const stage: Stage = {
    name: '影',
    obs: [
      [200, 300, 16],
      [170, 115, 34],
      [365, 207, 22],
    ],
    props: ['car', 'house', 'pencil'],
  };
  const a = buildArena(stage, 'town', [0], [1]);
  const b = buildArena(stage, 'town', [0], [1]);
  function footprints(view: Arena) {
    const layer = view.group.getObjectByName('obstacle-shadows') as THREE.InstancedMesh;
    return Array.from({ length: layer.count }, (_, i) => {
      const matrix = new THREE.Matrix4();
      layer.getMatrixAt(i, matrix);
      return [matrix.elements[12], matrix.elements[14], matrix.elements[0]];
    });
  }
  const initial = [
    [-100, 0, 16],
    [-130, -185, 34],
    [65, -93, 22],
  ];
  expect(footprints(a)).toEqual(initial);
  a.tick(1, [0, 200, 300], [0, 220, 340], 0.5, [1, 0]);
  expect(footprints(a)).toEqual([
    [-90, 20, 16],
    [65, -93, 22],
  ]);
  expect(footprints(b)).toEqual(initial);
  a.tick(0, [0, 200, 300], undefined, 0, [1, 1]);
  expect(footprints(a)).toEqual(initial);
  close(a);
  close(b);
});
