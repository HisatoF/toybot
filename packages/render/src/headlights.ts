/** 始まりの場面の前の明かり: 2 つのライトと、床に落ちる光。目を覚ました自分のマシンと、暗がりから来る相手に付ける */
import * as THREE from 'three';
import { LAMP, disposeTree } from './look';
import { glowTex } from './tex';
import type { VehicleRig } from './vehicle';

const shine = () => ({
  map: glowTex(),
  color: LAMP,
  transparent: true,
  opacity: 0,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});

export class Headlights {
  private readonly eyes: THREE.Sprite[] = [];
  private readonly beam: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor(private readonly rig: VehicleRig) {
    const R = rig.R;
    for (const side of [-1, 1]) {
      const eye = new THREE.Sprite(new THREE.SpriteMaterial(shine()));
      eye.position.set(1.22 * R, 0.56 * R, side * 0.52 * R);
      eye.scale.setScalar(R * 1.15);
      rig.body.add(eye);
      this.eyes.push(eye);
    }
    this.beam = new THREE.Mesh(new THREE.PlaneGeometry(R * 5, R * 3.4), new THREE.MeshBasicMaterial(shine()));
    this.beam.rotation.x = -Math.PI / 2;
    rig.root.add(this.beam);
  }

  /** power = 明るさ（0〜1）、head = 車体の向き */
  set(power: number, head: number): void {
    const reach = this.rig.R * 3.1;
    for (const e of this.eyes) e.material.opacity = 0.95 * power;
    this.beam.material.opacity = 0.34 * power;
    this.beam.rotation.z = -head;
    this.beam.position.set(Math.cos(head) * reach, 1.4, Math.sin(head) * reach);
  }

  /** 借りたマシンから外す */
  dispose(later: THREE.Material[]): void {
    for (const o of [...this.eyes, this.beam]) {
      o.removeFromParent();
      disposeTree(o, later);
    }
  }
}
