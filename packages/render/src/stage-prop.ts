import * as THREE from 'three';

/** 障害物の当たり半径を 1 として造形し、全体を記録の半径に合わせる。i はステージ上の並び順。 */
export type Maker = (r: number, i: number) => THREE.Group;

export function prop(r: number): THREE.Group {
  const g = new THREE.Group();
  g.scale.setScalar(r);
  return g;
}

/** 部品の中心を置く。細かな印刷や飾りは影を受けるだけ。 */
export function put(g: THREE.Group, m: THREE.Mesh, x: number, y: number, z: number, cast = true): THREE.Mesh {
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = true;
  g.add(m);
  return m;
}
