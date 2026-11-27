/**
 * 観客の人形（世界観の作り込み）。柵の外と積んだ本の上に木の人形が並び、試合の山場で跳ねて喜ぶ。
 *
 * 決まりごと:
 * - 再生の時刻と盛り上がり（fx-director が出来事から決める 0〜1）だけから動かす。状態を持たないので、
 *   巻き戻し・スロー・観戦で同じ動きになる
 * - 体と頭をそれぞれ1回で描く（InstancedMesh、ADR-095）
 * - 色は柵の積み木と同じ並び（陣営の色と溜めの黄は使わない。観客はどちらの味方でもない）
 */
import * as THREE from 'three';
import { DESK_Y } from './room';
import { hash01 } from './tex';

const COLORS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];
const WOOD = '#EBCB95';

/** 立つ場所 [x, 床の高さ, z] */
function seats(): [number, number, number][] {
  const out: [number, number, number][] = [];
  for (let x = -270; x <= 270; x += 45) out.push([x + (hash01(x) - 0.5) * 8, DESK_Y, -338 - hash01(x * 1.7) * 6]);
  for (const s of [-1, 1])
    for (let z = -256; z <= 224; z += 48)
      out.push([s * (338 + hash01(z + s) * 6), DESK_Y, z + (hash01(z * 2.3 + s) - 0.5) * 8]);
  // 積んだ本の上（room.ts の本の山。上の面は机から 68）
  for (let k = 0; k < 5; k++) out.push([-246 + k * 34, DESK_Y + 68, -486 + (k % 2) * 22]);
  return out;
}

export class Crowd {
  readonly group = new THREE.Group();
  private bodies: THREE.InstancedMesh;
  private heads: THREE.InstancedMesh;
  private spots = seats();
  private o = new THREE.Object3D();
  /** 人形ごとの決まった乱れ（跳ね方・大きさ）。毎フレーム計算し直さない */
  private r1: Float64Array;
  private r2: Float64Array;

  /** y = 机の高さのずれ（場を箱の上に持ち上げたステージでは、机と一緒に下がる） */
  constructor(y = 0) {
    this.group.position.y = y;
    const n = this.spots.length;
    this.r1 = Float64Array.from(this.spots, (_, i) => hash01(i * 3.1));
    this.r2 = Float64Array.from(this.spots, (_, i) => hash01(i * 9.7));
    const body = new THREE.CylinderGeometry(4.6, 7.6, 17, 8);
    body.translate(0, 8.5, 0);
    this.bodies = new THREE.InstancedMesh(
      body,
      new THREE.MeshStandardMaterial({ color: '#FFFFFF', flatShading: true, roughness: 0.4 }),
      n,
    );
    const head = new THREE.IcosahedronGeometry(6.2, 1);
    head.translate(0, 21.5, 0);
    this.heads = new THREE.InstancedMesh(
      head,
      new THREE.MeshStandardMaterial({ color: WOOD, flatShading: true, roughness: 0.55 }),
      n,
    );
    const c = new THREE.Color();
    for (let i = 0; i < n; i++) this.bodies.setColorAt(i, c.set(COLORS[Math.floor(hash01(i * 7.7) * COLORS.length)]));
    for (const im of [this.bodies, this.heads]) {
      im.castShadow = true;
      im.frustumCulled = false;
      this.group.add(im);
    }
    this.update(0, 0);
  }

  /** t は再生の時刻（秒）、cheer は盛り上がり（0〜1） */
  update(t: number, cheer: number): void {
    const o = this.o;
    this.spots.forEach(([x, y, z], i) => {
      const r1 = this.r1[i],
        r2 = this.r2[i];
      // 盛り上がりが小さいうちは気の早い人形だけが跳ね、大きくなると全員が跳ねる
      const mine = Math.min(1, Math.max(0, cheer * 1.7 - r1 * 0.7));
      const hop = Math.abs(Math.sin(t * (8 + r2 * 3) + r1 * 6.28)) * mine;
      const size = 0.86 + r2 * 0.3;
      o.position.set(x, y + hop * 11, z);
      // ふだんは小さく体を揺らす。跳ねると少し伸びる
      o.rotation.set(
        Math.sin(t * 1.7 + r1 * 9) * 0.05,
        r1 * 6.28,
        Math.sin(t * 2.1 + r2 * 9) * 0.05 + hop * 0.12 * (r1 - 0.5),
      );
      o.scale.set(size * (1 - hop * 0.05), size * (1 + hop * 0.12), size * (1 - hop * 0.05));
      o.updateMatrix();
      this.bodies.setMatrixAt(i, o.matrix);
      this.heads.setMatrixAt(i, o.matrix);
    });
    this.bodies.instanceMatrix.needsUpdate = true;
    this.heads.instanceMatrix.needsUpdate = true;
  }
}
