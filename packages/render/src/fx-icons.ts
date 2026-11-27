/**
 * 特殊チップの絵を、試合の中に浮かべる（効いている間、マシンのまわりをゆっくり回る）。
 * hisato:「例えば攻撃力アップなら炎のオーラや剣のアイコンがVFXとして浮いているなど」
 * - 絵は special-looks.ts の線の絵をそのまま使う（ガレージの札と同じ絵なので、どのチップが効いているかが分かる）
 * - 白い線に濃い縁取りを付けて、どの床の上でも読めるようにする。いつもカメラを向く（Sprite）
 * - 絵の用意は 1 種類につき 1 回だけ（SVG を画像として読み、使い回す）
 */
import * as THREE from 'three';
import { INK } from './look';
import { SPECIAL_LOOKS } from './special-looks';

const cache = new Map<string, THREE.Texture | null>();

/** チップの絵のテクスチャ（表に無いチップは null） */
function iconTex(key: string): THREE.Texture | null {
  if (cache.has(key)) return cache.get(key)!;
  const inner = SPECIAL_LOOKS[key]?.icon;
  let tex: THREE.Texture | null = null;
  if (inner) {
    // 余白を取って、濃い縁取りの上に白い線を重ねる
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="-4 -4 32 32" fill="none" stroke-linecap="round" stroke-linejoin="round">` +
      `<g stroke="${INK}" stroke-width="6">${inner}</g><g stroke="#FFFFFF" stroke-width="2.4">${inner}</g></svg>`;
    tex = new THREE.TextureLoader().load('data:image/svg+xml;utf8,' + encodeURIComponent(svg));
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  cache.set(key, tex);
  return tex;
}

/** 浮かぶ絵を 1 つ作る（どの絵か・場所・大きさは setIcon で毎フレーム決める） */
export function makeIcon(): THREE.Sprite {
  const sp = new THREE.Sprite(
    new THREE.SpriteMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false }),
  );
  sp.renderOrder = 5;
  sp.frustumCulled = false;
  return sp;
}

/** key の絵を、立体の座標 (x, y, z) に大きさ size・濃さ alpha・傾き tilt で置く。絵が無ければ隠す */
export function setIcon(
  sp: THREE.Sprite,
  key: string,
  x: number,
  y: number,
  z: number,
  size: number,
  alpha: number,
  tilt: number,
): void {
  const tex = iconTex(key);
  const mt = sp.material;
  if (!tex) {
    sp.visible = false;
    return;
  }
  if (mt.map !== tex) {
    mt.map = tex;
    mt.needsUpdate = true;
  }
  mt.opacity = alpha;
  mt.rotation = tilt;
  sp.position.set(x, y, z);
  sp.scale.set(size, size, 1);
}
