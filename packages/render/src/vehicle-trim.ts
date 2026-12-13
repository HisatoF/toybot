/**
 * 車体の飾り（ぜんまいの鍵）。強さには関係しない見た目だけの物（ADR-055）。
 * 塗りの模様とエンブレムは livery.ts（canvas に描いて刷る・貼る）。
 *
 * - ぜんまいの鍵は「ぜんまいで動くおもちゃ」の印。走ると回り、溜めで速く回り、止まると回らない（view.ts）
 */
import * as THREE from 'three';
import { chrome, turned } from './look';

/**
 * ぜんまいの鍵（車体の後ろに付く）。軸は -x へのび、rotation.x で回す。
 * 色は銀（溜めの黄 GLOW とまぎれないよう、金色にはしない）
 */
export function windKey(R: number): THREE.Group {
  const g = new THREE.Group();
  const steel = chrome();
  // 真ん中の軸から留め輪までをひと続きの面にする。
  const shaft = turned(
    R,
    R,
    [
      [0.127, 0],
      [0.127, 0.1],
      [0.087, 0.141],
      [0.054, 0.141],
      [0.054, 0.36],
      [0, 0.36],
    ],
    8,
    steel,
  );
  g.add(shaft.rotateZ(Math.PI / 2));
  // 平たいブリキを打ち抜いたちょうの羽。内周の折り返しにも光が当たる。
  for (const s of [-1, 1]) {
    const wing = turned(
      R,
      R,
      [
        [0.105, -0.04],
        [0.191, -0.04],
        [0.21, -0.022],
        [0.21, 0.022],
        [0.191, 0.04],
        [0.105, 0.04],
        [0.105, -0.04],
      ],
      10,
      steel,
    );
    wing.scale.x = 0.81;
    wing.position.set(-0.365 * R, 0, s * 0.172 * R);
    g.add(wing);
  }
  return g;
}
