/**
 * 車体の飾り（ぜんまいの鍵）。強さには関係しない見た目だけの物（ADR-055）。
 * 塗りの模様とエンブレムは livery.ts（canvas に描いて刷る・貼る）。
 *
 * - ぜんまいの鍵は「ぜんまいで動くおもちゃ」の印。走ると回り、溜めで速く回り、止まると回らない（view.ts）
 */
import * as THREE from 'three';
import { chrome, cyl } from './look';

/**
 * ぜんまいの鍵（車体の後ろに付く）。軸は -x へのび、rotation.x で回す。
 * 色は銀（溜めの黄 GLOW とまぎれないよう、金色にはしない）
 */
export function windKey(R: number): THREE.Group {
  const g = new THREE.Group();
  const steel = chrome();
  const shaft = cyl(0.045 * R, 0.045 * R, 0.3 * R, 6, steel);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = -0.15 * R;
  g.add(shaft);
  const collar = cyl(0.09 * R, 0.09 * R, 0.06 * R, 8, steel);
  collar.rotation.z = Math.PI / 2;
  collar.position.x = -0.03 * R;
  g.add(collar);
  // ちょうの羽の形のつまみ（輪を2つ）
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.TorusGeometry(0.13 * R, 0.04 * R, 5, 10), steel);
    wing.castShadow = true;
    wing.rotation.x = Math.PI / 2;
    wing.position.set(-0.34 * R, 0, s * 0.15 * R);
    g.add(wing);
  }
  return g;
}
