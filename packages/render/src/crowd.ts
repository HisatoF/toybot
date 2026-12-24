/**
 * 卓上の木の応援団。色を替える帽子と上着、色が共通の顔と台座をそれぞれ 1 回で描く。
 * 立つ場所と個体差は固定。動きは再生時刻と盛り上がりだけで決め、巻き戻しでも同じ姿にする。
 */
import * as THREE from 'three';
import { bake, cyl, hue, INK, mat, turned } from './look';
import { fxMotion } from './motion';
import { seats } from './room';
import { TOY_COLORS as COLORS } from './stationery';
import { hash01 } from './tex';

/** 机と客席で共有する木彫りの人形。look = 顔を上へ向ける角度（観客は中継カメラからも目が見えるように、少し上を向く） */
function figure(look: number): THREE.Mesh[] {
  const paint = new THREE.Group(),
    wood = new THREE.Group();
  const white = mat('#FFFFFF'),
    cream = mat('#FFF2CF'),
    face = mat('#EBC287');
  paint.add(
    turned(
      1,
      1,
      [
        [7.2, 2],
        [5.2, 12.6],
      ],
      8,
      white,
    ),
  );
  const base = cyl(7.6, 7.4, 2.6, 8, mat('#70554B'));
  base.position.y = 1.3;
  const collar = turned(
    1,
    1,
    [
      [5.9, -0.7],
      [5.7, 0.7],
      [4.2, 0.7],
    ],
    8,
    cream,
  );
  collar.position.y = 12.2;
  wood.add(base, collar);
  const head = new THREE.Group(),
    cap = new THREE.Group();
  for (const part of [head, cap]) {
    part.position.y = 19;
    part.rotation.x = -look;
  }
  wood.add(head);
  paint.add(cap);
  head.add(
    turned(
      1,
      1,
      [
        [0, -8],
        [7.5, -3],
        [7.5, 3.5],
      ],
      8,
      face,
    ),
  );
  cap.add(
    turned(
      1,
      1,
      [
        [5, 3],
        [8, 3],
        [8, 4.2],
        [5.7, 7.2],
        [0, 8.3],
      ],
      8,
      white,
    ),
  );
  const button = turned(
    1,
    1,
    [
      [1.7, -0.7],
      [0, 0.8],
    ],
    6,
    cream,
  );
  button.position.y = 8.5;
  head.add(button);
  const mark = (x: number, y: number, w: number, h: number, color: string) => {
    const dot = new THREE.Mesh(new THREE.CircleGeometry(1, 6), mat(color));
    const angle = Math.sign(x) * (Math.PI / 8);
    dot.position.set(x, y, 7.62 - x * Math.tan(angle));
    dot.rotation.y = angle;
    dot.scale.set(w, h, 1);
    head.add(dot);
  };
  for (const side of [-1, 1]) {
    mark(side * 2.65, 0.45, 1, 1.45, INK);
    mark(side * 4.75, -1.35, 1.2, 0.75, '#EA826B');
  }
  mark(0, -1.5, 0.96, 0.54, INK);
  return [paint, wood].map((g) => {
    const mesh = bake(g, { oneRough: 0.4, lean: true }).children[0] as THREE.Mesh;
    mesh.geometry.userData.shared = true;
    return mesh;
  });
}

const patterns = new Map<number, THREE.Mesh[]>();
/** 観客の顔の角度 */
const UPWARD = 0.48;

/** 人形 count 体ぶんの層（帽子と上着・顔と台座）。色は 1 つめの層に付ける。観客と、始まりの応援の人形（fans.ts）が使う */
export function dollLayers(count: number, look = UPWARD): THREE.InstancedMesh[] {
  const pattern = patterns.get(look) ?? figure(look);
  patterns.set(look, pattern);
  return pattern.map(({ geometry, material }) => {
    const inst = new THREE.InstancedMesh(geometry, material, count);
    inst.castShadow = true;
    inst.frustumCulled = false;
    inst.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    return inst;
  });
}

export class Crowd {
  readonly group = new THREE.Group();
  private layers: THREE.InstancedMesh[];
  private people;
  private o = new THREE.Object3D();
  /** y = 場外のあるステージで机と一緒に下がる量 */
  constructor(y = 0) {
    this.group.position.y = y;
    this.people = seats(y < 0).map(([x, base, z], i) => ({
      x,
      base,
      z,
      facing: Math.atan2(-x, 340 - z) * 0.85,
      phase: hash01(i * 3.1),
      mix: hash01(i * 9.7),
    }));
    this.layers = dollLayers(this.people.length);
    this.group.add(...this.layers);
    for (let i = 0; i < this.people.length; i++)
      this.layers[0].setColorAt(i, hue(COLORS[(i * 3 + Math.floor(i / 4)) % COLORS.length]));
    this.update(0, 0);
  }

  /** t は秒、cheer は盛り上がり（0〜1）。少しずつ違う拍で跳ねる。 */
  update(t: number, cheer: number): void {
    const o = this.o,
      calm = fxMotion.calm;
    for (let i = 0; i < this.people.length; i++) {
      const { x, base, z, facing, phase, mix } = this.people[i];
      const mine = Math.min(1, Math.max(0, cheer * 1.7 - phase * 0.7));
      const hop = calm ? 0 : Math.abs(Math.sin(t * (8 + mix * 3) + phase * 6.28)) * mine;
      const size = 0.88 + mix * 0.24;
      o.position.set(x, base + hop * 11, z);
      const tilt = calm ? 0 : Math.sin(t * 1.75 + mix * 9) * 0.035 + hop * 0.17 * (phase - 0.5);
      o.rotation.set(0, facing + (phase - 0.5) * 0.28, tilt, 'YXZ');
      o.scale.set(size * (1 - hop * 0.05), size * (1 + hop * 0.12), size * (1 - hop * 0.05));
      o.updateMatrix();
      for (const im of this.layers) im.setMatrixAt(i, o.matrix);
    }
    for (const im of this.layers) im.instanceMatrix.needsUpdate = true;
  }
}
