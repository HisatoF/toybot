/** 障害物の接地影。固定の文具と動く物・壊れる物を同じ一枚の絵で描く。 */
import * as THREE from 'three';
import type { Stage } from '@toybot/types';
import { ARENA, flushInstances } from './look';

const SIZE = 128,
  SCALE = 1.44;
let tex: THREE.DataTexture | undefined;

// 中央は接地の陰。円形の当たりの縁を少し濃くし、外側をぼかす。
function footprint(): THREE.DataTexture {
  if (tex) return tex;
  const rgba = new Uint8Array(SIZE * SIZE * 4);
  for (let y = 0; y < SIZE; y++)
    for (let x = 0; x < SIZE; x++) {
      const d = (Math.hypot(x + 0.5 - SIZE / 2, y + 0.5 - SIZE / 2) * 2 * SCALE) / SIZE;
      const shade = Math.max(0, 1 - (d / SCALE) ** 2);
      const rim = Math.max(0, 1 - Math.abs(d - 0.99) / 0.045);
      rgba.set([255, 255, 255, Math.round(104 * shade * shade + 38 * rim)], 4 * (x + y * SIZE));
    }
  tex = new THREE.DataTexture(rgba, SIZE, SIZE);
  tex.generateMipmaps = true;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.magFilter = THREE.LinearFilter;
  tex.needsUpdate = true;
  return tex;
}

export function obstacleShadows(stage: Stage): THREE.InstancedMesh {
  const g = new THREE.PlaneGeometry(SCALE * 2, SCALE * 2).rotateX(-Math.PI / 2);
  const m = new THREE.MeshBasicMaterial({
    map: footprint(),
    color: '#121931',
    transparent: true,
    depthWrite: false,
    toneMapped: false,
  });
  const layer = new THREE.InstancedMesh(g, m, stage.obs.length);
  layer.name = 'obstacle-shadows';
  layer.frustumCulled = false;
  layer.renderOrder = -2;
  return layer;
}

/** 再生中の写しに書き込む。固定だけのステージでは組み立て時の一度で済む。 */
export function placeShadows(layer: THREE.InstancedMesh, stage: Stage, movers: ReadonlyMap<number, THREE.Group>): void {
  let count = 0;
  for (let i = 0; i < stage.obs.length; i++) {
    const item = movers.get(i);
    if (item && !item.visible) continue;
    const [x, y, r] = stage.obs[i];
    model.makeScale(r, 1, r);
    model.setPosition(item?.position.x ?? x - ARENA / 2, -0.15, item?.position.z ?? y - ARENA / 2);
    layer.setMatrixAt(count++, model);
  }
  flushInstances(layer, count);
}
const model = new THREE.Matrix4();
