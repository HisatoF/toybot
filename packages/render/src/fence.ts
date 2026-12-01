/**
 * 終盤に場が縮む柵の見た目（ADR-167）。木の定規が四方から寄ってくる。
 * 寄り方は対戦の規則（rules.shrink）と時刻だけで決まるので、記録には残さず、ここで同じ式から描く。
 * 柵はマシンだけを止め、弾は越える（低い定規なので、弾は上を飛ぶ）。
 */
import * as THREE from 'three';
import type { ShrinkRule } from '@toybot/types';
import { INK, mat } from './look';

/** 定規の幅（場の内へ向く面が柵の線）と高さ */
const T = 14,
  H = 7;
/** 寄り始める前の予告（秒）。定規が小さく跳ねて、来ることを知らせる */
const WARN = 2;

/** 柵の寄り（端からの幅）。エンジンと同じ式 */
export function shrinkEdge(rule: ShrinkRule | undefined, t: number): number {
  return rule && t >= rule.t ? rule.inset * Math.min(1, (t - rule.t) / rule.ramp) : 0;
}

export class Fence {
  readonly group = new THREE.Group();
  private bars: THREE.Group[] = [];

  constructor(private rule: ShrinkRule | undefined) {
    if (!rule) return;
    const wood = mat('#E2BF7E', { rough: 0.6 }),
      ink = mat(INK);
    for (let k = 0; k < 4; k++) {
      const bar = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1, H, T), wood);
      body.position.y = H / 2;
      body.castShadow = true;
      body.receiveShadow = true;
      bar.add(body);
      // 目盛り（1 単位の長さに対する位置で並べ、長さに合わせて伸ばす）
      for (let s = 1; s < 20; s++) {
        const tick = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.6, s % 5 ? T * 0.3 : T * 0.55), ink);
        tick.position.set(s / 20 - 0.5, H + 0.3, (s % 5 ? T * 0.35 : T * 0.22) - T / 2);
        bar.add(tick);
      }
      bar.rotation.y = (k * Math.PI) / 2;
      this.bars.push(bar);
      this.group.add(bar);
    }
  }

  /** t = 試合の経過秒 */
  update(t: number): void {
    if (!this.rule) return;
    const e = shrinkEdge(this.rule, t),
      len = 600 - 2 * e + 2 * T,
      lead = this.rule.t - t,
      hop = lead > 0 && lead < WARN ? Math.abs(Math.sin((WARN - lead) * Math.PI * 3)) * 3 : 0;
    this.bars.forEach((bar, k) => {
      // 内へ向く面が柵の線（端から e）になる位置。k=0 が上（y=0 側）、時計回り
      const d = 300 - e + T / 2;
      const [x, z] = [
        [0, -d],
        [d, 0],
        [0, d],
        [-d, 0],
      ][k];
      bar.position.set(x, hop, z);
      bar.scale.set(len, 1, 1);
    });
  }
}
