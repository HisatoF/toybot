/**
 * 机の奥の表彰台と、金のカップ（ADR-310）。どの試合でも見える「てっぺん」。
 * 初勝利の後の場面（first-win.ts）は、ここへカメラを向けて「ナンバーワンを目指そう」と誘う。
 */
import * as THREE from 'three';
import { mat, rbox, turned } from './look';

/** 表彰台のまん中（机の上）と、カップの底・全体の高さ（机の面から） */
export const CUP_AT = { x: 62, z: -458, foot: 50, tall: 58 } as const;
export const GOLD = '#E9B949';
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

/** 両手のカップ。底のまん中が原点 */
function cup(): THREE.Group {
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

/** 1・2・3 の積み木の台と、いちばん上のカップ。原点は台のまん中の、机の面 */
export function buildPodium(cover: string): THREE.Group {
  const g = new THREE.Group();
  const steps: [n: number, x: number, h: number, color: string][] = [
    [1, 0, CUP_AT.foot, '#BC5C54'],
    [2, -47, 34, cover],
    [3, 47, 24, '#578454'],
  ];
  for (const [n, x, h, color] of steps) {
    const block = rbox(46, h, 42, mat(color), 3);
    block.position.set(x, h / 2, 0);
    const mark = digit(n, n === 1 ? 2.7 : 1.7);
    mark.position.set(x, h / 2, 21.3);
    g.add(block, mark);
  }
  const top = cup();
  top.position.y = CUP_AT.foot;
  g.add(top);
  return g;
}
