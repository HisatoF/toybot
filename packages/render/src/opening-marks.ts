/** 開幕だけマットの縫い目を陣営色で囲む。2台でも4台でも一度に描く。 */
import * as THREE from 'three';
import { startPads } from '@toybot/types';
import { SIDE, toWorld } from './look';

export function openingMarks(team: boolean) {
  const pads = startPads(team);
  // 機体を追う輪と見分けられるように、出発点の左右を一対の弧で囲む。
  const halfArc = Math.PI * 0.3;
  const rim = new THREE.RingGeometry(32, 36, 24, 1, -halfArc, 2 * halfArc).rotateX(-Math.PI / 2);
  const material = new THREE.MeshBasicMaterial({
    transparent: true,
    depthWrite: false,
    toneMapped: false,
    opacity: 0.68,
  });
  const layer = new THREE.InstancedMesh(rim, material, 2 * pads.length);
  layer.name = 'opening-marks';
  layer.renderOrder = -3;
  pads.forEach(({ x, y }, i) => {
    const at = toWorld(x, y);
    const color = new THREE.Color(SIDE[i & 1]);
    for (const side of [0, 1]) {
      const pose = new THREE.Matrix4().makeRotationY(side * Math.PI).setPosition(at.x, -0.25, at.z);
      layer.setMatrixAt(2 * i + side, pose);
      layer.setColorAt(2 * i + side, color);
    }
  });
  function tick(t: number) {
    layer.visible = t < 1.4;
    if (layer.visible) material.opacity = 0.68 * (1 - THREE.MathUtils.smoothstep(t, 0.25, 1.4));
  }
  return { layer, tick };
}
