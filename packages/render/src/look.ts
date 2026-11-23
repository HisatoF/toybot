/**
 * 見た目の決まりごと（ADR-054〜058、ADR-090）。色・材質・座標の変換をここに集める。
 * ローポリのおもちゃ: 単色の面（フラットシェーディング）＋軽いつや。
 */
import * as THREE from 'three';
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
      roughness: opts.rough ?? 0.55,
      metalness: 0,
      emissive: opts.emissive ?? '#000000',
    });
    cache.set(key, m);
  }
  return m;
}

/** 1台ごとに光らせ方が変わる材質（被弾の白・溜めの黄）は使い回さない */
export function ownMat(color: string): THREE.MeshStandardMaterial {
  return new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.55, metalness: 0 });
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
