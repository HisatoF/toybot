/** 試合の間に挟む場面（league-win.ts・boss-in.ts・arrive.ts）で動かす、影つきのマシン。 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { ease } from './camera-track';
import { blobTex } from './look';
import { fxMotion } from './motion';
import { ringTex } from './tex';
import type { VehicleRig } from './vehicle';

/** 場面に出てくるマシン。r = 体の半径 */
export interface Guest {
  build: Build;
  r: number;
}
export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = THREE.MathUtils.lerp;
/** 向き a から b へ、近いほうに回る */
export const turnTo = (a: number, b: number, u: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;

/** 影つきの 1 台。場の明かりの影は表彰台まで届かないので、足もとに置く */
export class Actor {
  /** いちばん高い所（カップを、この上に掲げる） */
  readonly top: number;
  private readonly shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor(readonly rig: VehicleRig) {
    const R = rig.R;
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(56, R * 3.4), Math.min(58, R * 3)),
      new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 0, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.renderOrder = -1;
    rig.root.add(this.shadow);
    rig.ring.visible = false;
    rig.root.updateMatrixWorld(true);
    const high =
      new THREE.Box3().setFromObject(rig.body, true).max.y - rig.body.getWorldPosition(new THREE.Vector3()).y;
    this.top = clamp(high, R, R * 2.8);
  }

  /** 足もとの高さ floor の所に、h だけ浮かせて置く */
  put(x: number, floor: number, z: number, head: number, h = 0, pitch = 0, squash = 0): void {
    const { rig, shadow } = this;
    rig.root.visible = true;
    rig.root.position.set(x, floor, z);
    rig.body.position.y = h;
    rig.body.rotation.order = 'YZX';
    rig.body.rotation.set(0, -head, pitch);
    rig.body.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    shadow.position.y = 0.5;
    shadow.material.opacity = 0.5 * (1 - clamp(h / 70));
  }

  /** 借りたマシンを、元の姿で返す */
  release(): void {
    this.shadow.removeFromParent();
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
    this.rig.ring.visible = true;
  }
}

/** 重いマシンが着地した手ごたえ: 床に広がる輪と、カメラの揺れ */
export class Thud {
  readonly ring: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor() {
    this.ring = new THREE.Mesh(
      new THREE.PlaneGeometry(2, 2),
      new THREE.MeshBasicMaterial({ map: ringTex(), transparent: true, opacity: 0, depthWrite: false }),
    );
    this.ring.rotation.x = -Math.PI / 2;
    this.ring.visible = false;
  }

  /** s = 着地してからの秒。floor の上の (x, z) に、大きさ size の輪を広げる */
  set(s: number, x: number, floor: number, z: number, size: number): void {
    const u = fxMotion.calm ? 1 : s / 0.55;
    this.ring.visible = u > 0 && u < 1;
    if (!this.ring.visible) return;
    this.ring.position.set(x, floor + 0.8, z);
    this.ring.scale.setScalar(size * (0.35 + 0.65 * Math.sqrt(u)));
    this.ring.material.opacity = 0.75 * (1 - u);
  }

  shake(camera: THREE.PerspectiveCamera, s: number): void {
    if (fxMotion.calm || s < 0 || s > 0.6) return;
    camera.translateY(Math.sin(s * 62) * Math.exp(-s * 7) * 3.2);
  }
}

/** 決まった秒に、次の構図へ動かしていくカメラ。動きを減らす設定では、その秒に切り替わる */
export class Dolly {
  private readonly at = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly to = { at: new THREE.Vector3(), look: new THREE.Vector3() };

  /** はじめの構図 */
  start(at: Shot, look: Shot): this {
    this.at.set(...at);
    this.look.set(...look);
    return this;
  }

  /** t が from を過ぎたら、long 秒かけて次の構図へ */
  move(t: number, from: number, long: number, at: Shot, look: Shot): this {
    const u = fxMotion.calm ? Number(t >= from) : ease((t - from) / long);
    this.at.lerp(this.to.at.set(...at), u);
    this.look.lerp(this.to.look.set(...look), u);
    return this;
  }

  /** 動いている物を追う。u = 追う割合（0〜1） */
  follow(p: THREE.Vector3, u: number): this {
    this.look.lerp(p, clamp(u));
    return this;
  }

  apply(camera: THREE.PerspectiveCamera): void {
    camera.position.copy(this.at);
    camera.lookAt(this.look);
  }
}
type Shot = [x: number, y: number, z: number];
