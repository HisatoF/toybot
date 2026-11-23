/**
 * 見た目の決まりごと（ADR-054〜058、ADR-090）。色・材質・座標の変換をここに集める。
 * ローポリのおもちゃ: 単色の面（フラットシェーディング）＋軽いつや。
 *
 * 見た目の基準（段階2「見た目の基準づくり」）:
 * - 角は小さく面取りする（おもちゃの成形品の角）。箱は rbox、輪郭は chamfer で作る
 * - つやはプラスチック（roughness 0.4 前後）。部屋の映り込みを薄く入れて立体感を出す
 * - 明るい子ども部屋の机の上。背景は暖かい色で、遠くは霧でぼかす
 * - 描画の重い後処理は使わない（Deck で 60fps、ADR-095）。接地の影は板1枚で足す
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Paint } from '@toybot/types';

/** 陣営の色（足元の輪・弾・設置物）。A=青緑、B=赤橙 */
export const SIDE = ['#4FD1C5', '#FF7A6B'] as const;
export const INK = '#1B1F2E';
/** 溜め（予備動作）の光。塗りには使わない色（ADR-055） */
export const GLOW = '#FFC845';
export const METAL = '#596080';
export const GLASS = '#BFE6F2';
export const LAMP = '#FFF6C8';
export const DEFAULT_PAINT: Paint = { c1: '#3C7BD9', c2: '#F1EDE2', pat: 'stripe', em: 'star' };

/** 対戦場の大きさ（エンジンの座標、0〜600） */
export const ARENA = 600;

/** エンジンの座標（x 右・y 下）を 3D の床（x 右・z 手前）に移す */
export function toWorld(x: number, y: number, out = new THREE.Vector3()): THREE.Vector3 {
  return out.set(x - ARENA / 2, 0, y - ARENA / 2);
}
/** エンジンの向き（atan2(dy, dx)）を 3D の y 軸回りの回転にする */
export const yaw = (a: number): number => -a;

const cache = new Map<string, THREE.MeshStandardMaterial>();
/** 同じ色の材質は使い回す（描画の負荷を抑える） */
export function mat(color: string, opts: { emissive?: string; rough?: number } = {}): THREE.MeshStandardMaterial {
  const key = `${color}|${opts.emissive ?? ''}|${opts.rough ?? ''}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: opts.rough ?? 0.42,
      metalness: 0,
      emissive: opts.emissive ?? '#000000',
    });
    cache.set(key, m);
  }
  return m;
}

/** 1台ごとに光らせ方が変わる材質（被弾の白・溜めの黄）は使い回さない */
export function ownMat(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.38, metalness: 0 });
}

export function box(w: number, h: number, d: number, m: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.castShadow = true;
  return mesh;
}
export function cyl(rt: number, rb: number, h: number, seg: number, m: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.castShadow = true;
  return mesh;
}

/** 角を面取りした箱（おもちゃの成形品の角）。r は面取りの大きさ */
export function rbox(w: number, h: number, d: number, m: THREE.Material, r = Math.min(w, h, d) * 0.14): THREE.Mesh {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, r), m);
  mesh.castShadow = true;
  return mesh;
}

/** 横から見た輪郭を厚み depth で押し出し、縁を面取りする（車体の形に使う）。z の中心が 0 */
export function chamfer(shape: THREE.Shape, depth: number, m: THREE.Material, bevel: number): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = true;
  return mesh;
}

let blob: THREE.DataTexture | null = null;
/** 接地の影（ぼかした丸）。影の地図より軽く、おもちゃが床に置かれている感じを出す */
export function contactShadow(radius: number, opacity = 0.42): THREE.Mesh {
  if (!blob) {
    const n = 64;
    const data = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2);
        const a = Math.max(0, 1 - d) ** 1.6;
        data.set([0, 0, 0, Math.round(a * 255)], (y * n + x) * 4);
      }
    blob = new THREE.DataTexture(data, n, n);
    blob.needsUpdate = true;
  }
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: blob, transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  return m;
}

/** 描画の共通設定: 色の出し方と、部屋の薄い映り込み（プラスチックのつや） */
export function setupRenderer(renderer: THREE.WebGLRenderer, scene: THREE.Scene, envIntensity = 0.35): void {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;
  pmrem.dispose();
}

/**
 * 動かない物（場の机・マット・障害物）を材質ごとに1つの形にまとめる（描画回数を減らす、ADR-095）。
 * InstancedMesh・線・透明な物はそのまま残す。
 */
export function mergeStatic(group: THREE.Group): THREE.Group {
  group.updateMatrixWorld(true);
  const byMat = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; cast: boolean; receive: boolean }>();
  const keep: THREE.Object3D[] = [];
  group.traverse((o) => {
    if (o instanceof THREE.Group) return;
    const plain = o instanceof THREE.Mesh && !(o instanceof THREE.InstancedMesh);
    if (!plain || Array.isArray(o.material) || (o.material as THREE.Material).transparent) {
      keep.push(o);
      return;
    }
    const m = o.material as THREE.Material;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(o.matrixWorld);
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    const e = byMat.get(m) ?? { geos: [], cast: false, receive: false };
    e.geos.push(g);
    e.cast ||= o.castShadow;
    e.receive ||= o.receiveShadow;
    byMat.set(m, e);
  });
  const out = new THREE.Group();
  for (const o of keep) {
    o.updateMatrixWorld(true);
    o.matrixWorld.decompose(o.position, o.quaternion, o.scale);
    out.add(o);
  }
  for (const [m, e] of byMat) {
    const mesh = new THREE.Mesh(mergeGeometries(e.geos), m);
    mesh.castShadow = e.cast;
    mesh.receiveShadow = e.receive;
    out.add(mesh);
  }
  return out;
}
