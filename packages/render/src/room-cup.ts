/**
 * 机の奥の表彰台と、金のカップ（ADR-310・311）。どの試合でも見える「てっぺん」。
 * 初勝利の後の場面（first-win.ts）は、ここへカメラを向けて「ナンバーワンを目指そう」と誘う。
 * リーグに優勝すると（league-win.ts）、勝ったマシンが台を 1 段ずつ登り、最後にカップを受け取る。
 */
import * as THREE from 'three';
import { FALL_DROP } from './fall';
import { LAMP, mat, rbox, turned } from './look';
import { glowTex, paint } from './tex';

/** 表彰台のまん中（机の上）と、カップの底・全体の高さ（机の面から） */
export const CUP_AT = { x: 62, z: -458, foot: 50, tall: 58 } as const;
export const GOLD = '#E9B949';
/** 台の 1 段の大きさ。いちばん大きいマシンも乗れる */
export const BLOCK = { w: 56, d: 58 } as const;
/** 1・2・3 の台（まん中からの横の位置と、高さ） */
export const STEPS = {
  1: { x: 0, h: CUP_AT.foot },
  2: { x: -57, h: 34 },
  3: { x: 57, h: 24 },
} as const;
export type Step = keyof typeof STEPS;
const PAPER = '#F6F1E4';

/** 台の数字。10 × 6 のます目で描いた積み木の字 */
const DIGITS: [number, number][][] = [
  [
    [0, 0],
    [6, 0],
    [6, 2],
    [4, 2],
    [4, 10],
    [1, 10],
    [1, 8],
    [2, 8],
    [2, 2],
    [0, 2],
  ],
  [
    [0, 0],
    [6, 0],
    [6, 2],
    [2, 2],
    [2, 4],
    [6, 4],
    [6, 10],
    [0, 10],
    [0, 8],
    [4, 8],
    [4, 6],
    [0, 6],
  ],
  [
    [0, 0],
    [6, 0],
    [6, 10],
    [0, 10],
    [0, 8],
    [4, 8],
    [4, 6],
    [1, 6],
    [1, 4],
    [4, 4],
    [4, 2],
    [0, 2],
  ],
];

function digit(n: number, size: number): THREE.Mesh {
  const shape = new THREE.Shape(DIGITS[n - 1].map(([x, y]) => new THREE.Vector2((x - 3) * size, (y - 5) * size)));
  return new THREE.Mesh(new THREE.ShapeGeometry(shape), mat(PAPER));
}

/** 両手のカップ。底のまん中が原点。場面が持ち上げるので、机の物とはまとめずに置く */
export function buildCup(): THREE.Group {
  const g = new THREE.Group();
  // コインより照り返しを抑えて、夜の机でも金色に見えるようにする
  const gold = mat(GOLD, { rough: 0.3, metal: 0.5 });
  const base = rbox(26, 9, 26, mat('#5B3A2C', { rough: 0.5 }), 1.5);
  base.position.y = 4.5;
  const bowl = turned(
    1,
    1,
    [
      [10, 9],
      [9, 12],
      [3.4, 15],
      [2.6, 22],
      [6, 26],
      [14, 33],
      [18, 44],
      [19.4, 57],
      [20.6, 58],
      [18.4, 58],
      [16.6, 45],
      [0, 34],
    ],
    20,
    gold,
  );
  g.add(base, bowl);
  for (const s of [-1, 1]) {
    const handle = new THREE.Mesh(new THREE.TorusGeometry(9.6, 1.9, 7, 14, Math.PI * 1.15), gold);
    handle.castShadow = true;
    handle.position.set(s * 17.4, 45, 0);
    handle.rotation.z = s > 0 ? -Math.PI * 0.58 : Math.PI * 0.43;
    g.add(handle);
  }
  return g;
}

/** カップの置き場所（場外のある机は、小物が奥へずれて、場の高さだけ低い） */
export function cupSpot(desk: number, raised: boolean, clear: number): THREE.Vector3 {
  const { x, z, foot } = CUP_AT;
  return new THREE.Vector3(x, desk + foot - (raised ? FALL_DROP : 0), z - (raised ? clear : 0));
}

/** 1・2・3 の積み木の台。原点は台のまん中の、机の面 */
export function buildPodium(cover: string): THREE.Group {
  const g = new THREE.Group();
  const color = { 1: '#BC5C54', 2: cover, 3: '#578454' };
  for (const n of [1, 2, 3] as const) {
    const { x, h } = STEPS[n];
    const block = rbox(BLOCK.w, h, BLOCK.d, mat(color[n]), 3);
    block.position.set(x, h / 2, 0);
    const mark = digit(n, n === 1 ? 2.7 : 1.7);
    mark.position.set(x, h / 2, BLOCK.d / 2 + 0.3);
    g.add(block, mark);
  }
  return g;
}

/** カップに当たる光: 後ろのぼんやりした輪と、上からの光の筋。点の光は画面の照り返し（flare）を借りる */
export class CupLight {
  readonly group = new THREE.Group();
  private readonly halo: THREE.Sprite;
  private readonly cone: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  private readonly fade = paint(4, 64, (c) => {
    const g = c.createLinearGradient(0, 0, 0, 64);
    g.addColorStop(0, 'rgba(255,255,255,0.9)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, 4, 64);
  });

  constructor() {
    const soft = { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false };
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ ...soft, map: glowTex(), color: LAMP }));
    this.halo.scale.setScalar(190);
    this.cone = new THREE.Mesh(
      new THREE.CylinderGeometry(16, 84, 300, 28, 1, true),
      new THREE.MeshBasicMaterial({ ...soft, map: this.fade, color: LAMP, side: THREE.DoubleSide }),
    );
    this.group.add(this.halo, this.cone);
  }

  /** at = カップのまん中、lit = 明るさ（0〜1）、shimmer = ゆらぎ（動きを減らす設定では 0） */
  set(at: THREE.Vector3, lit: number, flare: THREE.PointLight, shimmer = 0): void {
    this.halo.position.copy(at).z -= 24;
    this.cone.position.copy(at).y += 64;
    this.halo.material.opacity = lit * (0.6 + shimmer * 0.08);
    this.cone.material.opacity = lit * 0.2;
    if (lit <= 0) return;
    flare.color.set(LAMP);
    flare.position.set(at.x - 46, at.y + 40, at.z + 74);
    flare.intensity = 4200 * lit;
  }

  dispose(): void {
    this.fade.dispose();
  }
}
