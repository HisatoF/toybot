/**
 * ふたごニードル（ワンオフ機体「スピードレーサー」のそろいの武器、ADR-282）の形。
 * 左右に離れた 2 本の細い筒を、銀の横木でつなぐ。先から銀の針がのぞく。操縦士の頭をはさんで前へ伸びる
 */
import * as THREE from 'three';
import { cyl, mat, rbox } from './look';

/** 2 本の筒の、砲の線からの離れ（車体の半径に対する割合）。エンジンの sh.pair と同じ値（弾はここから出る） */
export const TWIN_GAP = 0.5;

/** 砲身の入れ物 g に、+x を砲口にして組む */
export function buildTwin(R: number, g: THREE.Group, ink: THREE.Material, steel: THREE.Material): void {
  const add = <T extends THREE.Object3D>(m: T, x: number, z = 0): T => (m.position.set(x * R, 0, z * R), g.add(m), m);
  const tube = (r1: number, r2: number, len: number, m: THREE.Material) => {
    const c = cyl(r1 * R, r2 * R, len * R, 8, m);
    c.rotation.z = -Math.PI / 2;
    return c;
  };
  add(rbox(0.16 * R, 0.1 * R, (TWIN_GAP * 2 + 0.06) * R, steel, 0.03 * R), 0.3);
  for (const s of [-1, 1]) {
    const z = s * TWIN_GAP;
    add(tube(0.085, 0.075, 1.2, ink), 0.72, z);
    add(tube(0.1, 0.1, 0.1, mat('#DE5149')), 1.12, z);
    add(tube(0.1, 0.1, 0.07, mat('#F1EDE2')), 0.36, z);
    add(tube(0.1, 0.085, 0.07, steel), 1.33, z);
    const needle = new THREE.Mesh(new THREE.ConeGeometry(0.04 * R, 0.3 * R, 6), steel);
    needle.rotation.z = -Math.PI / 2;
    needle.castShadow = true;
    add(needle, 1.47, z);
  }
}
