/**
 * チップの足もとの光と立ちのぼる印。床の円・カメラを向く印・光の粒を1つのメッシュにまとめる。
 * 位置と模様はチップの発動からの時刻で決め、シーク時にも同じ絵を返す。
 */
import * as THREE from 'three';
import type { SpecialFx } from './special-looks';

export type AuraStyle = SpecialFx;
const STYLE: Record<AuraStyle, number> = { flame: 0, wind: 1, shield: 2, spark: 3, heal: 4 };
const SIGNS = 5;
const LIGHTS = 12;
let geometry: THREE.BufferGeometry | undefined;

function layout(): THREE.BufferGeometry {
  if (geometry) return geometry;
  const positions: number[] = [],
    ids: number[] = [],
    indices: number[] = [];
  for (let id = 0; id <= SIGNS + LIGHTS; id++) {
    const i = id * 4;
    positions.push(-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0);
    ids.push(id, id, id, id);
    indices.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('mark', new THREE.Float32BufferAttribute(ids, 1));
  geometry.setIndex(indices);
  geometry.userData.shared = true;
  return geometry;
}

const VERT = /* glsl */ `
attribute float mark;
uniform float uTime;
uniform float uSeed;
uniform float uStyle;
varying vec2 vP;
varying float vKind;
varying float vOpacity;
void main(){
  vP=position.xy;
  vOpacity=1.;
  vec4 center;
  if(mark<0.5){
    vKind=0.;
    center=modelViewMatrix*vec4(vP.x*1.13,0.,vP.y*1.13,1.);
  }else{
    bool light=mark>${SIGNS}.5;
    vKind=light?2.:1.;
    float n=light?mark-${SIGNS + 1}.:mark-1.;
    float shift=light?fract(n*0.38197):fract(n*0.4);
    float speed=light?(0.86+0.33*fract(n*0.618)):(uStyle==1.?1.2:0.82);
    float phase=fract(uTime*speed+shift);
    float angle=uSeed+n*(light?2.40:1.256637)+uTime*(uStyle==1.?1.2:0.42);
    float radial=light ? 0.88+0.24*fract(n*0.77) : 1.01+phase*0.10;
    float h=light?0.08+phase*0.94:0.12+phase*0.72;
    center=modelViewMatrix*vec4(cos(angle)*radial,h,sin(angle)*radial,1.);
    float radius=length(modelViewMatrix[0].xyz);
    float scale=light?0.06+0.052*fract(n*0.739):0.235;
    center.xy+=vP*radius*scale*vec2(1.,light?2.15:1.);
    vOpacity=smoothstep(0.,0.16,phase)*(1.-smoothstep(0.58,1.,phase));
    // 手前に回った印は薄く残し、車体を見せる。
    vOpacity*=mix(1.,0.69,smoothstep(0.25,1.,sin(angle)));
  }
  gl_Position=projectionMatrix*center;
}`;

const FRAG = /* glsl */ `
uniform float uTime;
uniform float uSeed;
uniform float uPower;
uniform float uStyle;
uniform vec3 uColor;
varying vec2 vP;
varying float vKind;
varying float vOpacity;
float signDistance(vec2 p){
  if(uStyle<0.5){
    // 攻撃は上向きの二段の山形。
    return max(abs(p.x)-0.73,abs(abs(p.y+0.58*abs(p.x)-0.2)-0.245)-0.126);
  }
  if(uStyle<1.5){
    // 再使用の短縮は斜めに流れる二本の加速線。
    return max(abs(p.y)-0.60,abs(abs(p.x-p.y*0.52)-0.285)-0.148);
  }
  if(uStyle<2.5){
    // 防御は五角形の盾。中央にも小さな面を残す。
    float d=max(abs(p.x)-0.59,max(p.y-0.61,abs(p.x)*0.79-p.y-0.73));
    return min(abs(d+0.076)-0.099,d+0.335);
  }
  if(uStyle<3.5){
    // 急所は菱形のきらめき。
    p=abs(p);
    return (max(p.x,p.y)+1.90*min(p.x,p.y)-0.85)*0.65;
  }
  // 回復は十字。
  p=abs(p);
  return max(max(p.x,p.y)-0.70,min(p.x,p.y)-0.21);
}
void main(){
  vec3 color=uColor;
  float alpha;
  vec2 p=vP;
  if(vKind<0.5){
    // 一部を切った細い外周と内側の目盛り。中央は陣営の印のために空ける。
    float r=length(p)*1.13;
    float aa=clamp(fwidth(r),0.004,0.05);
    float a=atan(p.y,p.x+0.00001)+uSeed-uTime*0.57;
    float rim=1.-smoothstep(0.01,0.016+aa,abs(r-0.98));
    float sweep=smoothstep(0.04,0.23,fract(a*0.63662));
    float tick=1.-smoothstep(0.012,0.018+aa,abs(r-0.898));
    float mask=smoothstep(0.25,0.42,fract(-a*3.81972));
    float haze=1.-smoothstep(0.,0.17,abs(r-0.94));
    color=mix(uColor,vec3(1.),0.57*rim*sweep);
    alpha=0.20*haze+0.79*rim*sweep+0.63*tick*mask;
  }else if(vKind<1.5){
    float d=signDistance(p);
    float aa=clamp(0.65*fwidth(d),0.018,0.102);
    float face=1.-smoothstep(-aa,aa,d);
    float rim=1.-smoothstep(0.062-aa,0.062+aa,d);
    float tint=0.50+0.40*smoothstep(-0.55,0.73,p.y);
    color=mix(uColor*0.58,mix(uColor,vec3(1.),tint),face);
    alpha=rim+(1.-rim)*0.36*exp(-6.*abs(d));
  }else{
    float d=length(p*vec2(1.5,1.));
    float core=1.-smoothstep(0.10,0.44,d);
    color=mix(uColor,vec3(1.),core);
    alpha=core+0.65*(1.-smoothstep(0.19,1.,d));
  }
  gl_FragColor=vec4(color,clamp(alpha,0.,1.)*vOpacity*uPower);
  #include <colorspace_fragment>
}`;

/** オーラを 1 つ作る（形・大きさ・色などは setAura で毎フレーム決める） */
export function makeAura(): THREE.Mesh {
  const m = new THREE.Mesh(
    layout(),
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
      forceSinglePass: true,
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
  m.position.set(x, y, z);
  m.scale.set(r, tall, r);
  const u = (m.material as THREE.ShaderMaterial).uniforms;
  u.uTime.value = t;
  u.uSeed.value = seed;
  u.uPower.value = power;
  u.uStyle.value = STYLE[style];
  (u.uColor.value as THREE.Color).copy(color);
}
