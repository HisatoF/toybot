import * as THREE from 'three';
import { setupRenderer } from './look';

/** 展示台と札の照明を揃える。台では影を落とし、札では環境光を少し明るくする。 */
export function setupStudio(
  renderer: THREE.WebGLRenderer,
  scene: THREE.Scene,
  kind: 'showroom' | 'portrait',
): () => void {
  const shadows = kind === 'showroom';
  renderer.shadowMap.enabled = shadows;
  const cleanup = setupRenderer(renderer, scene, 0.42);
  scene.add(new THREE.HemisphereLight('#EAF4FF', '#7D6859', shadows ? 0.92 : 1.06));
  const key = new THREE.DirectionalLight('#FFF3E4', 2.67);
  key.position.set(-118, 162, 75);
  if (shadows) {
    key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, near: 10, far: 400 });
  }
  const rim = new THREE.DirectionalLight('#BEDFFF', 1.82);
  rim.position.set(108, 48, -165);
  scene.add(key, rim);
  return cleanup;
}
