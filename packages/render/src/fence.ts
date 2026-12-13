/**
 * 終盤に場が縮む柵の見た目（ADR-167）。木の定規が四方から寄ってくる。
 * 寄り方は対戦の規則（ステージの shrink）と時刻だけで決まるので、記録には残さず、ここで同じ式から描く。
 * 柵はマシンだけを止め、弾は越える（低い定規なので、弾は上を飛ぶ）。
 */
import * as THREE from 'three';
import type { ShrinkRule } from '@toybot/types';
import { ARENA, INK, bake, cyl, mat, rbox } from './look';
import { fxMotion } from './motion';

/** 定規の幅（場の内へ向く面が柵の線）と高さ */
const T = 14,
  H = 7;
/** 寄り始める前の予告（秒）。定規が小さく跳ねて、来ることを知らせる */
const WARN = 2;

/** 柵の寄り（端からの幅）。エンジンと同じ式 */
export function shrinkEdge(rule: ShrinkRule | undefined, t: number): number {
  return rule && t >= rule.t ? rule.inset * Math.min(1, (t - rule.t) / rule.ramp) : 0;
}

/** 目盛り・金具を木の定規と一体に焼く。4辺で形を共用し、動くのは位置と長さだけ。 */
function rulers(): THREE.InstancedMesh {
  const g = new THREE.Group();
  const wood = mat('#DBA863'),
    ink = mat(INK),
    brass = mat('#9A562F'),
    paper = mat('#FFEBC0');
  // 両端の金具が木口を覆う。側面は少し奥に引き、重なりによるちらつきを防ぐ。
  const body = rbox(ARENA - 36, H, T - 0.4, wood, 1.5);
  body.position.y = H / 2;
  g.add(body);
  for (let s = -1; s <= 1; s += 2) {
    const cap = rbox(20, H + 0.35, T, brass, 1.3);
    cap.position.set(s * (ARENA / 2 - 10), H / 2, 0);
    const pin = cyl(2.2, 2.2, 0.5, 10, paper);
    pin.position.set(cap.position.x, H + 0.24, 0);
    g.add(cap, pin);
  }
  // 目盛りは木の上面に印刷し、隠れる裏・側面を作らない。
  function mark(w: number, d: number, color: THREE.Material, x: number, z: number): void {
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(w, d), color);
    strip.rotation.x = -Math.PI / 2;
    strip.position.set(x, H + 0.1, z);
    g.add(strip);
  }
  for (let j = -27; j <= 27; j++) {
    const long = j % 5 === 0;
    mark(long ? 2.6 : 1.65, long ? 6.3 : 3.6, ink, j * 10, long ? 2 : 3.3);
  }
  mark(548, 1.45, paper, 0, -3.6);
  const part = bake(g, { oneRough: 0.55 }).children[0] as THREE.Mesh;
  const bars = new THREE.InstancedMesh(part.geometry, part.material, 4);
  bars.frustumCulled = false;
  bars.castShadow = true;
  bars.receiveShadow = true;
  return bars;
}

export class Fence {
  readonly group = new THREE.Group();
  private bars?: THREE.InstancedMesh;
  private pose = new THREE.Object3D();

  constructor(private rule: ShrinkRule | undefined) {
    if (!rule) return;
    this.bars = rulers();
    this.bars.visible = false;
    this.group.add(this.bars);
  }

  /** t = 試合の経過秒。外柵の上に現れ、内側に出たところでマットの高さに降りる。 */
  update(t: number): void {
    const bars = this.bars;
    if (!this.rule || !bars) return;
    const lead = this.rule.t - t;
    bars.visible = lead < WARN;
    if (!bars.visible) return;
    const e = shrinkEdge(this.rule, t),
      d = (ARENA + T) / 2 - e;
    const hop = lead > 0 && !fxMotion.calm ? Math.abs(Math.sin((WARN - lead) * Math.PI * 3)) * 3 : 0;
    // 奥側の縁まで外柵を越えてから、定規1本の幅を使って下ろす。
    const h = 0.4 + 16 * THREE.MathUtils.clamp(2 - e / T, 0, 1) + hop;
    for (let k = 0; k < 4; k++) {
      const o = this.pose;
      // 上下は端まで、左右は間に収める。内面はどちらも記録上の境界に合わせる。
      o.position.set(k === 1 ? d : k === 3 ? -d : 0, h, k === 0 ? -d : k === 2 ? d : 0);
      o.rotation.y = (-k * Math.PI) / 2;
      o.scale.set((ARENA - 2 * e + (k % 2 ? 0 : 2 * T)) / ARENA, 1, 1);
      o.updateMatrix();
      bars.setMatrixAt(k, o.matrix);
    }
    bars.instanceMatrix.needsUpdate = true;
  }
}
