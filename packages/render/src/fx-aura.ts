/**
 * 特殊チップが効いている間のオーラ: マシンを包んで立ちのぼる光の炎。
 * hisato:「特殊チップ効果中はエフェクトなどが出るとよさそう。」「演出はオーラとかのVFXで見れると良い」
 * - 上へ広がる、ふたのない筒に、上へ流れる炎の模様をシェーダーで描く（絵のファイルは使わない）。
 *   試合は上から見下ろすので、外へ広げると、マシンのまわりに炎の舌が開いて見える
 * - 色を乗せつつ少し光らせる。重い後処理は使わない（筒 1 枚ぶんの塗りだけ。Deck で 60fps、ADR-095）
 * - 状態を持たない: 位置・大きさ・色・強さ・時刻を毎フレーム渡す（巻き戻し・スローでも同じ絵）
 * - 色は呼ぶ側が決める（主は陣営の色、副は白。黄は溜め・紫は読みの合図に取ってあるので使わない）
 */
import * as THREE from 'three';

const VERT = /* glsl */ `
uniform float uTime;
uniform float uSeed;
varying vec2 vUv;
void main() {
  vUv = uv;
  vec3 p = position;
  // 上へ行くほど、ゆらゆら揺れる
  p.xz *= 1.0 + sin(uTime * 5.0 + uv.y * 7.0 + uv.x * 18.85 + uSeed) * 0.07 * uv.y;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
}`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uPower;
uniform vec3 uColor;
varying vec2 vUv;
void main() {
  float a = vUv.x * 6.2831853;
  float y = vUv.y;
  // 炎の舌: 角度ごとに高さの違う山が、上へ流れながら揺れる（大・中・小の波を重ねる）
  float n1 = sin(a * 3.0 + uSeed + sin(y * 5.0 - uTime * 6.0) * 0.9);
  float n2 = sin(a * 7.0 - uTime * 2.3 + uSeed * 2.0 + y * 4.0);
  float n3 = sin(a * 13.0 + uTime * 3.7 + y * 9.0 - uTime * 8.0);
  float top = 0.64 + 0.2 * n1 + 0.13 * n2 + 0.07 * n3;
  float body = 1.0 - smoothstep(top - 0.44, top, y);
  // 床の際はやわらかく、上へ行くほど薄く
  float alpha = body * smoothstep(0.0, 0.08, y) * (0.45 + 0.55 * (1.0 - y)) * uPower;
  // 舌の芯は白く光り、ふちは色のまま（床の色に近い陣営の色でも、芯の白で見分けられる）
  vec3 col = mix(uColor, vec3(1.0), body * body * body * 0.6);
  // 色を乗せつつ光らせる（下の色を半分隠し、残りは足す。全部を加算にすると、明るい床の上で白く飛ぶ）
  gl_FragColor = vec4(col * alpha * 1.2, alpha * 0.5);
  #include <colorspace_fragment>
}`;

/** 筒の形（底が y = 0、高さ 1、底の半径 1、上は 1.5 に広がる）。全部のオーラで使い回す */
let geo: THREE.BufferGeometry | null = null;

/** オーラの筒を 1 つ作る（大きさ・色などは setAura で毎フレーム決める） */
export function makeAura(): THREE.Mesh {
  geo ??= new THREE.CylinderGeometry(1.5, 1, 1, 32, 1, true).translate(0, 0.5, 0);
  const m = new THREE.Mesh(
    geo,
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: 0 },
        uPower: { value: 1 },
        uColor: { value: new THREE.Color('#FFFFFF') },
      },
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      // 色は掛け済みで出す（上の alpha * 0.5 のぶんだけ下の色を隠し、残りは足して光らせる）
      premultipliedAlpha: true,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );
  m.frustumCulled = false;
  m.renderOrder = 2;
  return m;
}

/** 置く場所（立体の座標）・底の半径 r・高さ tall・色・強さ（0〜1）・時刻・ずらし（マシンごとに模様を変える） */
export function setAura(
  m: THREE.Mesh,
  x: number,
  y: number,
  z: number,
  r: number,
  tall: number,
  color: THREE.Color,
  power: number,
  t: number,
  seed: number,
): void {
  m.position.set(x, y, z);
  m.scale.set(r, tall, r);
  const u = (m.material as THREE.ShaderMaterial).uniforms;
  u.uTime.value = t;
  u.uSeed.value = seed;
  u.uPower.value = power;
  (u.uColor.value as THREE.Color).copy(color);
}
