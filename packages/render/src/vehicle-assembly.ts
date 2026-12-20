/** 量産機とワンオフで共通の仕上げ。動かす単位を残し、その中の動かない物をまとめる。 */
import * as THREE from 'three';
import { bake } from './look';
import { armParts } from './vehicle-arms';

/** 車体の裾を少し暗くして塗りに深みを付ける。模様と無地の両方に、同じ材質のまま陰影を乗せる。 */
export function shadeShell(hull: THREE.Mesh, height: number, paint: THREE.MeshStandardMaterial, bottom = 0): void {
  const pos = hull.geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp((pos.getY(i) - bottom) / height, 0, 1);
    // 金属の塗りは映り込みで明暗が付くので、下の暗さを弱める（深く沈めると金が黄土色に見える）
    const v = paint.metalness === 1 ? 0.82 + 0.18 * t : 0.54 + 0.46 * t;
    colors.fill(v, i * 3, i * 3 + 3);
  }
  hull.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  paint.vertexColors = true;
  // 車体は1台専用の材質。結合すると頂点の陰影が失われる。
  hull.userData.keep = true;
}

/** ドリルの刃・振る腕・伸びる柄・杭は別々に可動。入れ子になった部分も残す。 */
export function bakeTurret(turret: THREE.Group, barrel: THREE.Group, antenna?: THREE.Group | null) {
  bake(turret, { lean: true, keep: antenna ? [barrel, antenna] : [barrel] });
  const arm = armParts(barrel),
    parts = Object.values(arm);
  bake(barrel, { lean: true, keep: parts });
  for (const part of parts) bake(part as THREE.Group, { lean: true, keep: parts.filter((other) => other !== part) });
  return arm;
}

/** 車体から独立して動く鍵、盾、背負い物はそれぞれ別にまとめる。 */
export function bakeBody(
  body: THREE.Group,
  moving: THREE.Object3D[],
  key: THREE.Group,
  subPack: THREE.Group | null,
  guard?: THREE.Group | null,
) {
  bake(body, { lean: true, keep: moving });
  bake(key, { lean: true });
  if (guard) bake(guard, { lean: true });
  if (subPack) bake(subPack, { lean: true });
}
