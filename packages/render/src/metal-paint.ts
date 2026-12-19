/**
 * 金属の塗り（限定の色、ADR-284）。look.ts の ownMat から使う。
 */
import * as THREE from 'three';

/**
 * 金属の塗り（限定の色、金ぴか・銀ぴか・銅ぴか）。ふつうの塗りは単色のプラスチックだが、この色だけは
 * メタリック塗装のように金属の色で光を返す。色の値は塗りの色（Paint.c1・c2）と同じ文字で持つので、データの形は変わらない。
 * 金は明るい金。溜めの黄（ADR-055）とは光り方で見分ける（溜めは自分で光り、金は映り込みの明暗で光る）。
 */
export const METAL_PAINTS: Record<string, { rough: number; env: number; bulge: number }> = {
  '#FFC83D': { rough: 0.14, env: 2.8, bulge: 0.05 }, // 金ぴか（金の延べ棒のように、なめらかで明暗の差を大きく）
  '#D8DCE2': { rough: 0.14, env: 2.2, bulge: 0.045 }, // 銀ぴか
  '#D08155': { rough: 0.15, env: 2.4, bulge: 0.045 }, // 銅ぴか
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
  // 上を向いた面は、カメラの高さ（見下ろす角度）と同じだけ上の空を映す（展示は約 30°、対戦は約 60°）。
  // その帯を明るくして明暗の筋を入れ、横の面が映す地平から下は暗く落とす。明るい面と深い影の差が金属らしさ
  // （単色の面に近いと、金は黄土色に見える）
  const g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.1, '#FFFFFF');
  g.addColorStop(0.17, '#57534E');
  g.addColorStop(0.24, '#FFFFFF');
  g.addColorStop(0.31, '#8C8780');
  g.addColorStop(0.4, '#2A2622');
  g.addColorStop(0.49, '#FFFFFF');
  g.addColorStop(0.55, '#2E2925');
  g.addColorStop(1, '#0A0807');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 128);
  // 大きくやわらかい照明を 2 つ（向きによって、面の上に白い光のたまりが乗る）
  for (const [x, y, r] of [
    [60, 26, 30],
    [190, 34, 22],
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
 * 平らな面を、ふくらんだ面のように見せる（部品の中心から外へ、面の向きを少しずつ倒す）。
 * 金属は映り込みで明暗が付くので、1 つの面の中にも光から影への流れができる（平らな 1 色だと金が黄土色に見える）
 */
function addBulge(m: THREE.MeshStandardMaterial, bulge: number): void {
  m.customProgramCacheKey = () => 'metal-bulge';
  m.onBeforeCompile = (sh) => {
    sh.uniforms.bulgeAmt = { value: bulge };
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBulge;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvBulge = mat3(modelMatrix) * position;');
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nvarying vec3 vBulge;\nuniform float bulgeAmt;')
      .replace(
        '#include <normal_fragment_maps>',
        '#include <normal_fragment_maps>\nnormal = normalize(normal + (viewMatrix * vec4(vBulge, 0.0)).xyz * bulgeAmt);',
      );
  };
}

/** 金属の塗りの材質。color は面の色（模様を刷るときは白）、finish は本体の色（METAL_PAINTS の鍵） */
export function metalMat(color: string, finish: string): THREE.MeshStandardMaterial {
  const metal = METAL_PAINTS[finish];
  // メタリック塗装: 金属の色がそのまま光を返し、表面は少し粗くて光がやわらかく広がる（濡れたつやは乗せない）
  const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: metal.rough, metalness: 1 });
  addBulge(m, metal.bulge);
  m.envMap = metalSky();
  m.envMapIntensity = metal.env;
  return m;
}
