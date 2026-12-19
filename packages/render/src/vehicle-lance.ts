/**
 * ワンオフ機体「ホップナイト」のそろいの武装の形（ADR-281）: いっきうちランス（主武器）と、もんしょうシールド（防御）。
 * 車体の形は vehicle-knight.ts。ほかの武装と同じく、色は決まった成形色（塗りで変わるのは盾の面だけ）
 */
import * as THREE from 'three';
import { box, chamfer, chrome, cyl, mat } from './look';
import { turned } from './vehicle-enamel';

const IVORY = '#F1EDE2';
const POP = '#DE5149';

/**
 * いっきうちランス: 馬上試合の槍。黒い握り・手を守る銀のつば・赤い帯を巻いた象牙色の長い柄・銀の穂先・赤い小旗。
 * 先は当たりの届く所（tip。中心からの長さ ÷ R）まで伸び、ふだんからこの長さで構える（当たり＝見た目の先）
 */
export function buildLance(R: number, g: THREE.Group, ink: THREE.Material, steel: THREE.Material, tip: number): void {
  const add = (m: THREE.Material, ...profile: [number, number][]) => g.add(turned(R, m, profile, 10));
  const head = tip - 0.19,
    // 柄の太さ（つばの前から穂先の付け根へ細る）
    r = (x: number) => 0.13 - ((x - 0.94) / (head - 0.94)) * 0.095;
  add(ink, [0.3, 0.1], [0.62, 0.1]);
  add(steel, [0.62, 0.1], [0.66, 0.34], [0.74, 0.3], [0.92, 0.15]);
  add(mat(IVORY, { rough: 0.35 }), [0.92, 0.15], [0.94, 0.13], [head, 0.035]);
  for (const u of [0.16, 0.42, 0.68]) {
    const x = 0.94 + u * (head - 0.94);
    add(mat(POP), [x, r(x) + 0.012], [x + 0.1, r(x + 0.1) + 0.012]);
  }
  add(steel, [head, 0.035], [head + 0.03, 0.075], [head + 0.11, 0.075], [tip, 0]);
  // 小旗: 穂先の手前から下へ垂れる三角
  const flag = new THREE.Shape();
  flag.moveTo((head - 0.15) * R, -0.04 * R);
  flag.lineTo((head - 0.15) * R, -0.4 * R);
  flag.lineTo((head - 0.59) * R, -0.22 * R);
  flag.closePath();
  g.add(chamfer(flag, 0.03 * R, mat(POP), 0.008 * R));
}

/**
 * もんしょうシールド: 下がとがった紋章の盾。面は +x 向き（構えの板 guardPlate と同じ決まり）。
 * 面は塗りの 1 色目。エンブレムのシール（sticker）を渡すと面に貼り、なければ 2 色目の十字を付ける
 */
export function crestShield(R: number, c1: string, c2: string, sticker: THREE.Object3D | null): THREE.Group {
  const g = new THREE.Group(),
    // 板は xy 平面で作り、面（+z）を +x へ向ける
    face = new THREE.Group();
  face.rotation.y = Math.PI / 2;
  g.add(face);
  const s = new THREE.Shape();
  const outline: [number, number][] = [
    [-0.38, 0.45],
    [0.38, 0.45],
    [0.38, 0.05],
    [0.24, -0.3],
    [0, -0.5],
    [-0.24, -0.3],
    [-0.38, 0.05],
  ];
  outline.forEach(([x, y], i) => (i ? s.lineTo(x * R, y * R) : s.moveTo(x * R, y * R)));
  s.closePath();
  face.add(chamfer(s, 0.1 * R, mat(c1, { rough: 0.3 }), 0.03 * R));
  // 裏の取っ手（畳んだときに車体へ留まって見える）
  const grip = box(0.3 * R, 0.1 * R, 0.08 * R, chrome());
  grip.position.set(0, 0.05 * R, -0.08 * R);
  face.add(grip);
  if (sticker) {
    // シールは上向きの札なので、面に立てる（絵の上を上へ）
    sticker.rotation.z = -Math.PI / 2;
    sticker.position.set(0.058 * R, 0.06 * R, 0);
    g.add(sticker);
    return g;
  }
  const accent = mat(c2, { rough: 0.35 });
  const v = box(0.11 * R, 0.86 * R, 0.03 * R, accent);
  v.position.set(0, -0.02 * R, 0.055 * R);
  const h = box(0.7 * R, 0.11 * R, 0.03 * R, accent);
  h.position.set(0, 0.2 * R, 0.055 * R);
  const boss = cyl(0.08 * R, 0.08 * R, 0.05 * R, 8, chrome());
  boss.rotation.x = Math.PI / 2;
  boss.position.set(0, 0.2 * R, 0.08 * R);
  face.add(v, h, boss);
  return g;
}
