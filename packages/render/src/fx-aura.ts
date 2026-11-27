/**
 * 特殊チップが効いている間の、マシンを包む演出（オーラ）。効き目とイメージが連動するよう、種類ごとに形を変える。
 * hisato:「演出はオーラとかのVFXで見れると良い」
 *        「VFXにもオーラ以外のバリエーションがあると思う。（チップの効果とイメージが連動するような見せ方だと良い。
 *          例えば攻撃力アップなら炎のオーラや剣のアイコンがVFXとして浮いているなど）」
 * - flame: 炎のオーラ。上へ広がる筒に、上へ流れる炎の舌を描く（与える傷が増える・クリティカル）
 * - wind: 渦を巻く風。筒に、斜めに巻き上がる細い筋を描く（再使用が速くなる・回復の光の柱）
 * - shield: 守りの殻。半球の縁を光らせ、下から上へ輪が走る（受ける傷が減る）
 * どれもシェーダーで模様を描く（絵のファイルも、重い後処理も使わない。Deck で 60fps、ADR-095）。
 * 状態を持たない: 位置・大きさ・色・強さ・時刻を毎フレーム渡す（巻き戻し・スローでも同じ絵）。
 * 試合は上から見下ろすので、筒は上へ広げてある（マシンのまわりに模様が開いて見える）。
 */
import * as THREE from 'three';

export type AuraStyle = 'flame' | 'wind' | 'shield';
const STYLE: Record<AuraStyle, number> = { flame: 0, wind: 1, shield: 2 };

const VERT = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uStyle;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
void main() {
  vUv = uv;
  vec3 p = position;
  // 炎と風は、上へ行くほどゆらゆら揺れる（殻は揺らさない）
  if (uStyle < 1.5) p.xz *= 1.0 + sin(uTime * 5.0 + uv.y * 7.0 + uv.x * 18.85 + uSeed) * 0.07 * uv.y;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  vN = normalize(normalMatrix * normal);
  vV = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uPower;
uniform float uStyle;
uniform vec3 uColor;
varying vec2 vUv;
varying vec3 vN;
varying vec3 vV;
void main() {
  float a = vUv.x * 6.2831853;
  float y = vUv.y;
  float alpha = 0.0;
  float core = 0.0;
  if (uStyle < 0.5) {
    // 炎の舌: 角度ごとに高さの違う山が、上へ流れながら揺れる（大・中・小の波を重ねる）
    float n1 = sin(a * 3.0 + uSeed + sin(y * 5.0 - uTime * 6.0) * 0.9);
    float n2 = sin(a * 7.0 - uTime * 2.3 + uSeed * 2.0 + y * 4.0);
    float n3 = sin(a * 13.0 + uTime * 3.7 + y * 9.0 - uTime * 8.0);
    float top = 0.64 + 0.2 * n1 + 0.13 * n2 + 0.07 * n3;
    float body = 1.0 - smoothstep(top - 0.44, top, y);
    alpha = body * smoothstep(0.0, 0.08, y) * (0.45 + 0.55 * (1.0 - y));
    core = body * body * body * 0.6;
  } else if (uStyle < 1.5) {
    // 渦を巻く風: 斜めの細い筋が、回りながら巻き上がる（太い筋と細い筋を重ねる）
    float s1 = sin(a * 3.0 + y * 9.0 - uTime * 9.0 + uSeed);
    float s2 = sin(a * 5.0 + y * 14.0 - uTime * 13.0 + uSeed * 1.7);
    float line = smoothstep(0.72, 1.0, s1) + 0.6 * smoothstep(0.86, 1.0, s2);
    alpha = line * smoothstep(0.0, 0.12, y) * (1.0 - smoothstep(0.55, 1.0, y));
    core = smoothstep(0.93, 1.0, s1) * 0.7;
  } else {
    // 守りの殻: 縁（見る向きと面が平行に近い所）を光らせ、下から上へ輪が走る。面は薄く色づく
    float rim = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.2);
    float sweep = smoothstep(0.9, 1.0, sin(y * 9.0 - uTime * 3.2 + uSeed));
    float grid = smoothstep(0.92, 1.0, sin(a * 8.0 + uSeed)) * 0.35;
    alpha = (0.1 + 0.85 * rim + 0.45 * sweep + grid * (0.4 + 0.6 * rim)) * smoothstep(0.0, 0.05, y);
    core = rim * 0.5 + sweep * 0.4;
  }
  alpha *= uPower;
  // 芯は白く光り、ふちは色のまま（床の色に近い色でも、芯の白で見分けられる）
  vec3 col = mix(uColor, vec3(1.0), clamp(core, 0.0, 1.0));
  // 色を乗せつつ光らせる（下の色を半分隠し、残りは足す。全部を加算にすると、明るい床の上で白く飛ぶ）
  gl_FragColor = vec4(col * alpha * 1.2, alpha * 0.5);
  #include <colorspace_fragment>
}`;

/** 形: 上へ広がる筒（底が y = 0、高さ 1、底の半径 1、上は 1.5）と、半球（半径 1。底が y = 0）。全部で使い回す */
let tube: THREE.BufferGeometry | null = null;
let dome: THREE.BufferGeometry | null = null;

/** オーラを 1 つ作る（形・大きさ・色などは setAura で毎フレーム決める） */
export function makeAura(): THREE.Mesh {
  tube ??= new THREE.CylinderGeometry(1.5, 1, 1, 32, 1, true).translate(0, 0.5, 0);
  dome ??= new THREE.SphereGeometry(1, 28, 10, 0, Math.PI * 2, 0, Math.PI / 2);
  const m = new THREE.Mesh(
    tube,
    new THREE.ShaderMaterial({
      uniforms: {
        uTime: { value: 0 },
        uSeed: { value: 0 },
        uPower: { value: 1 },
        uStyle: { value: 0 },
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

/**
 * 種類・置く場所（立体の座標）・底の半径 r・高さ tall・色・強さ（0〜1）・時刻・ずらし（マシンごとに模様を変える）。
 * 殻（shield）は、r が半球の半径、tall が高さ（つぶれ具合）
 */
export function setAura(
  m: THREE.Mesh,
  style: AuraStyle,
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
  m.geometry = style === 'shield' ? dome! : tube!;
  m.position.set(x, y, z);
  m.scale.set(r, tall, r);
  const u = (m.material as THREE.ShaderMaterial).uniforms;
  u.uTime.value = t;
  u.uSeed.value = seed;
  u.uPower.value = power;
  u.uStyle.value = STYLE[style];
  (u.uColor.value as THREE.Color).copy(color);
}
