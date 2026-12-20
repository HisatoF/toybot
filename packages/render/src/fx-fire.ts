/**
 * 燃える地面（ADR-208）とロケットの火の道（ADR-282）。
 * 1 地点につき床・3 枚の炎・2 粒の火の粉を 1 組にして、全地点を 1 回で描く。
 * 物を置いた順に前後の円を覚え、同じ機体の連続した火は重なる内側の縁だけを消す。
 */
import * as THREE from 'three';
import { SIDE } from './look';
import { fxMotion } from './motion';

const VERT = `
attribute vec4 spot; // 場の中心からの x,z・半径・残りの濃さ（符号は陣営）
attribute vec4 joins; // 前後の火の中心（半径を 1 とした相対位置）
uniform float time;
uniform float motion;
uniform vec3 friendly;
uniform vec3 enemy;
varying vec4 part;
varying vec4 adjacent;
varying vec3 rim;
void main() {
  float layer = position.z;
  float fade = abs(spot.w);
  vec3 p = vec3(spot.x, 0.85, spot.y);
  vec2 uv = position.xy;
  part = vec4(uv, layer, fade);
  adjacent = joins;
  rim = spot.w >= 0.0 ? friendly : enemy;
  vec4 eye;
  if (layer == 0.0) {
    p.xz += uv * spot.z;
    eye = modelViewMatrix * vec4(p, 1.0);
  } else {
    float seed = dot(spot.xy, vec2(0.37,0.11)) + layer * 2.4;
    vec2 radial = vec2(cos(seed), sin(seed));
    float wave = sin(time * 9.0 + seed);
    if (layer < 4.0) {
      float scale = (layer == 1.0 ? 1.0 : 0.62) * spot.z * fade;
      p.xz += radial * spot.z * (layer == 1.0 ? 0.07 : 0.47);
      float h = uv.y * 0.5 + 0.5;
      eye = modelViewMatrix * vec4(p, 1.0);
      eye.xy += vec2((uv.x + h * h * wave * 0.72) * 0.32, h * (0.82 + 0.14 * wave)) * scale;
    } else {
      float age = fract(time * 1.25 + seed);
      p.xz += radial * spot.z * (0.26 + age * 0.36);
      p.y += (0.25 + age * 0.88) * spot.z;
      eye = modelViewMatrix * vec4(p, 1.0);
      eye.xy += uv * vec2(0.066, 0.1) * spot.z * (1.0 - age) * motion;
      part.w *= motion * (1.0 - age);
    }
  }
  gl_Position = projectionMatrix * eye;
}`;

const FRAG = `
varying vec4 part;
varying vec4 adjacent;
varying vec3 rim;
void main() {
  vec2 p = part.xy;
  vec3 col = vec3(1.0,0.60,0.16);
  float alpha;
  if (part.z < 0.5) {
    float d = length(p);
    float aa = max(fwidth(d), 0.002);
    float border = smoothstep(0.89 - aa, 0.92, d);
    float other = min(distance(p,adjacent.xy), distance(p,adjacent.zw));
    border *= smoothstep(0.96 - aa, 1.0, other);
    col = mix(mix(vec3(1.0,0.48,0.035), vec3(0.91,0.114,0.012), d), rim, border);
    float fill = (0.55 - d * 0.28) * mix(0.46,1.0,smoothstep(0.9,1.1,other));
    alpha = mix(fill, 0.98, border) * (1.0 - smoothstep(1.0-aa, 1.0, d));
  } else if (part.z < 3.5) {
    // 炎は先を絞った二色のしずく。低い視点でも車体を隠さない。
    float h = p.y * 0.5 + 0.5;
    float d = length(vec2((p.x+0.13*sin(6.28*h)) / (1.04 - 0.96*h), p.y + 0.21*p.x));
    float aa = max(fwidth(d), 0.025);
    float core = 1.0 - smoothstep(0.46-aa,0.56+aa,d + h * 0.42 - 0.2);
    col = mix(vec3(1.0,0.18,0.012),vec3(1.0,0.91,0.3),core);
    alpha = (1.0-smoothstep(0.94-aa,1.0,d)) * (0.98 - h * 0.16);
  } else {
    alpha = 1.0 - smoothstep(0.57,1.0,abs(p.x)+abs(p.y));
  }
  gl_FragColor = vec4(col, alpha * part.w);
  #include <colorspace_fragment>
}`;

function geometry(capacity: number) {
  const g = new THREE.InstancedBufferGeometry();
  const vertices: number[] = [],
    index: number[] = [];
  for (let i = 0; i < 6; i++) {
    const k = i * 4;
    vertices.push(-1, -1, i, 1, -1, i, 1, 1, i, -1, 1, i);
    index.push(k, k + 1, k + 2, k, k + 2, k + 3);
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3));
  g.setIndex(index);
  for (const key of ['spot', 'joins'])
    g.setAttribute(
      key,
      new THREE.InstancedBufferAttribute(new Float32Array(capacity * 4), 4).setUsage(THREE.DynamicDrawUsage),
    );
  g.instanceCount = 0;
  return g;
}

export class FireField {
  readonly mesh = new THREE.Mesh(
    geometry(16),
    new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        time: { value: 0 },
        motion: { value: 1 },
        friendly: { value: new THREE.Color(SIDE[0]) },
        enemy: { value: new THREE.Color(SIDE[1]) },
      },
    }),
  );
  private readonly last = new Map<number, number>();

  constructor() {
    this.mesh.visible = false;
    this.mesh.material.forceSinglePass = true;
    this.mesh.frustumCulled = false;
  }

  /** [x, y, マシンの番号, 残り秒数, 半径] と再生時刻だけから毎回置き直す。 */
  draw(rows: unknown[] | undefined, t: number) {
    const m = this.mesh;
    m.visible = !!rows?.length;
    if (!rows?.length) {
      m.geometry.instanceCount = 0;
      return;
    }
    if (rows.length > m.geometry.attributes.spot.count) {
      m.geometry.dispose();
      m.geometry = geometry(THREE.MathUtils.ceilPowerOfTwo(rows.length));
    }
    const { spot, joins } = m.geometry.attributes;
    this.last.clear();
    for (let i = 0; i < rows.length; i++) {
      const [x, y, o, life, r] = rows[i] as number[];
      const fade = Math.min(1, life / 0.5);
      spot.setXYZW(i, x - 300, y - 300, r, o & 1 ? -fade : fade);
      joins.setXYZW(i, 4, 4, 4, 4);
      const prev = this.last.get(o);
      this.last.set(o, i);
      if (prev === undefined) continue;
      const [px, py, , , pr] = rows[prev] as number[];
      if (r !== pr || r <= 0) continue;
      const dx = (x - px) / r,
        dy = (y - py) / r,
        d2 = dx * dx + dy * dy;
      if (d2 >= 4 || d2 < 0.0001) continue;
      joins.setXY(i, -dx, -dy);
      joins.setZ(prev, dx);
      joins.setW(prev, dy);
    }
    m.material.uniforms.time.value = fxMotion.calm ? 0 : t;
    m.material.uniforms.motion.value = fxMotion.calm ? 0 : 1;
    spot.needsUpdate = joins.needsUpdate = true;
    m.geometry.instanceCount = rows.length;
  }
}
