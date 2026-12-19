/**
 * 金属の塗り（限定の色、ADR-284）。look.ts の ownMat から使う。
 */
import * as THREE from 'three';

/**
 * 金属の塗り（限定の色、金ぴか・銀ぴか・銅ぴか）。ふつうの塗りは単色のプラスチックだが、この色だけは
 * メタリック塗装のように金属の色で光を返す。色の値は塗りの色（Paint.c1・c2）と同じ文字で持つので、データの形は変わらない。
 * 金は溜めの黄（ADR-055）と見分けるため、明るい黄ではなく深い山吹にして、映り込みで光らせる。
 */
export const METAL_PAINTS: Record<string, { rough: number; env: number }> = {
  '#E0B04A': { rough: 0.3, env: 1.8 }, // 金ぴか
  '#D8DCE2': { rough: 0.28, env: 1.8 }, // 銀ぴか
  '#D08155': { rough: 0.32, env: 1.8 }, // 銅ぴか
};
export const isMetalPaint = (c: string): boolean => c in METAL_PAINTS;

let sky: THREE.CanvasTexture | null = null;
/**
 * 金属の塗りが映す空（金属の塗りだけが使う）。部屋の映り込み（scene.environment）は材質ごとに強さを変えられず、
 * プラスチックに合わせた薄さでは金属が暗く沈むので、明るい天井・窓の筋・暗い机を描いた絵を専用に持つ。
 */
function metalSky(): THREE.CanvasTexture {
  if (sky) return sky;
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const c = cv.getContext('2d')!;
  // 上ほど明るく、横から下は暗い部屋。金属は色を拡散しないので、上を向いた面は明るく、横の面は深い色に沈む
  // （この明暗の差がメタリックらしさ）。大きくやわらかい照明を 2 つ置き、粗さでぼけた光のたまりにする
  const g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.36, '#B4B8BE');
  g.addColorStop(0.5, '#55534F');
  g.addColorStop(1, '#1C1816');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 128);
  for (const [x, y, r] of [
    [60, 30, 34],
    [190, 40, 26],
  ]) {
    const lg = c.createRadialGradient(x, y, 0, x, y, r);
    lg.addColorStop(0, 'rgba(255,255,255,1)');
    lg.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = lg;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  sky = new THREE.CanvasTexture(cv);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  sky.colorSpace = THREE.SRGBColorSpace;
  sky.userData.shared = true;
  return sky;
}

/**
 * メタリック塗装の金属の粒（フレーク）。形の上の位置ごとに、面の向きと粗さを少しずつばらつかせる。
 * 向きのずれた粒だけが光を拾って、細かくきらめく。位置は形の中の座標なので、動いても粒は塗りに付いたまま
 */
function addFlakes(m: THREE.MeshStandardMaterial): void {
  m.customProgramCacheKey = () => 'metal-flakes';
  m.onBeforeCompile = (sh) => {
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vFlake;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFlake = position;');
    sh.fragmentShader = sh.fragmentShader
      .replace(
        '#include <common>',
        `#include <common>
varying vec3 vFlake;
vec3 flakeHash(vec3 p) {
  p = fract(p * vec3(0.1031, 0.1030, 0.0973));
  p += dot(p, p.yxz + 33.33);
  return fract((p.xxy + p.yxx) * p.zyx);
}`,
      )
      .replace(
        '#include <roughnessmap_fragment>',
        `#include <roughnessmap_fragment>
vec3 flakeN = flakeHash(floor(vFlake * 6.0)) - 0.5;
roughnessFactor = clamp(roughnessFactor + flakeN.z * 0.16, 0.04, 1.0);`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
normal = normalize(normal + flakeN * 0.26);`,
      );
  };
}

/** 金属の塗りの材質。color は面の色（模様を刷るときは白）、finish は本体の色（METAL_PAINTS の鍵） */
export function metalMat(color: string, finish: string): THREE.MeshStandardMaterial {
  const metal = METAL_PAINTS[finish];
  // メタリック塗装: 金属の色がそのまま光を返し、表面は少し粗くて光がやわらかく広がる（濡れたつやは乗せない）
  const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: metal.rough, metalness: 1 });
  addFlakes(m);
  m.envMap = metalSky();
  m.envMapIntensity = metal.env;
  return m;
}
