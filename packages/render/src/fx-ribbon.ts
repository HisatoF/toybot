import * as THREE from 'three';
import { hue } from './look';

// 盾の弧と近接の軌跡を 1 回で描く。区間ごとに色と濃さを持ち、毎フレーム使った範囲だけを転送する。
const CAP = 256;
export class Ribbons {
  private geo = new THREE.BufferGeometry();
  private pos = new THREE.BufferAttribute(new Float32Array(CAP * 12), 3).setUsage(THREE.DynamicDrawUsage);
  private color = new THREE.BufferAttribute(new Float32Array(CAP * 16), 4).setUsage(THREE.DynamicDrawUsage);
  private normal = new THREE.Vector3();
  private side = new THREE.Vector3();
  private corner = new THREE.Vector3();
  private prev = new THREE.Vector3();
  // 帯の本線と白い反射を交互に積めるよう、直近の 2 区間だけを調べる。
  private ends = [new THREE.Vector3(), new THREE.Vector3()];
  private inks = ['', ''];
  private count = 0;
  readonly mesh: THREE.Mesh;

  constructor() {
    const indices = [];
    for (let i = 0; i < CAP * 4; i += 4) indices.push(i, i + 1, i + 2, i + 2, i + 1, i + 3);
    this.geo.setIndex(indices);
    this.geo.setAttribute('position', this.pos);
    this.geo.setAttribute('color', this.color);
    const mat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      toneMapped: false,
    });
    mat.forceSinglePass = true;
    this.mesh = new THREE.Mesh(this.geo, mat);
    this.mesh.frustumCulled = false;
    this.mesh.visible = false;
    this.mesh.renderOrder = 5;
  }

  begin(q: THREE.Quaternion): void {
    this.count = 0;
    this.normal.set(0, 0, 1).applyQuaternion(q);
  }

  segment(
    ax: number,
    ay: number,
    ah: number,
    bx: number,
    by: number,
    bh: number,
    width: number,
    color: string,
    alpha: number,
    tipScale = 1,
  ): void {
    if (this.count >= CAP || width <= 0.01 || alpha <= 0.01) return;
    const side = this.side.set(bx - ax, bh - ah, by - ay).cross(this.normal);
    if (side.lengthSq() < 1e-6) return;
    const { x, y, z } = side.setLength(width * 0.5);
    const i = this.count++ * 4,
      c = hue(color);
    this.pos.setXYZ(i, ax - 300 - x, ah - y, ay - 300 - z);
    this.pos.setXYZ(i + 1, ax - 300 + x, ah + y, ay - 300 + z);
    this.pos.setXYZ(i + 2, bx - 300 - x * tipScale, bh - y * tipScale, by - 300 - z * tipScale);
    this.pos.setXYZ(i + 3, bx - 300 + x * tipScale, bh + y * tipScale, by - 300 + z * tipScale);
    for (let j = i; j < i + 4; j++) this.color.setXYZW(j, c.r, c.g, c.b, alpha);
    for (let k = 1; k <= 2 && k < this.count; k++) {
      const n = (this.count - 1 - k) & 1;
      const end = this.ends[n];
      if (this.inks[n] !== color || Math.abs(end.x - ax) + Math.abs(end.y - ah) + Math.abs(end.z - ay) > 1e-5) continue;
      const tail = i - 4 * k + 2;
      const prev = this.prev
        .fromBufferAttribute(this.pos, tail + 1)
        .sub(this.corner.fromBufferAttribute(this.pos, tail))
        .multiplyScalar(0.5);
      if (prev.dot(side) <= 0) break;
      // 隣接する断面を同じ頂点と濃さでつなぎ、曲がり角の切れ目と二重塗りを防ぐ。
      const join = this.corner.copy(prev).add(side).multiplyScalar(0.5);
      const a = (this.color.getW(tail) + alpha) * 0.5;
      for (let p = 0; p < 2; p++) {
        const sign = p ? 1 : -1;
        this.pos.setXYZ(i + p, ax - 300 + sign * join.x, ah + sign * join.y, ay - 300 + sign * join.z);
        this.pos.copyAt(tail + p, this.pos, i + p);
        this.color.setW(i + p, a);
        this.color.setW(tail + p, a);
      }
      break;
    }
    const slot = (this.count - 1) & 1;
    this.ends[slot].set(bx, bh, by);
    this.inks[slot] = color;
  }

  end(): void {
    this.mesh.visible = this.count > 0;
    this.geo.setDrawRange(0, this.count * 6);
    if (!this.count) return;
    for (const a of [this.pos, this.color]) {
      a.clearUpdateRanges();
      a.addUpdateRange(0, this.count * 4 * a.itemSize);
      a.needsUpdate = true;
    }
  }
}
