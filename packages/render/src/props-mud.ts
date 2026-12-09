/**
 * ぬかるみパッド（ADR-218）の床: こげ茶の泥の面と、中にいると鈍る範囲の縁（持ち主の陣営の色）。
 * 泥は敵も味方も鈍らせるので、面は陣営で塗り分けず、縁だけ持ち主の色にする
 */
import * as THREE from 'three';
import { SIDE, hue } from './look';
import { Pool } from './pool';

const fade = (color: string, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

export class MudPools {
  private floors: Pool;
  private rings: Pool;
  constructor(g: THREE.Group) {
    this.floors = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 28), fade('#6B4A2E', 0.55));
      m.rotation.x = -Math.PI / 2;
      return m;
    });
    this.rings = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.94, 1, 40), fade(SIDE[0], 0.7));
      m.rotation.x = -Math.PI / 2;
      return m;
    });
  }
  begin(): void {
    this.floors.begin();
    this.rings.begin();
  }
  end(): void {
    this.floors.end();
    this.rings.end();
  }
  /** 泥 [x, y, 持ち主, 残り秒数, 半径] */
  draw([x, y, o, life, rad]: readonly unknown[], f: number): void {
    const k = Math.min(1, (life as number) / 0.5),
      px = (x as number) - 300,
      pz = (y as number) - 300;
    const floor = this.floors.take() as THREE.Mesh;
    floor.position.set(px, 0.6, pz);
    floor.scale.setScalar((rad as number) * (1 + 0.015 * Math.sin(f * 0.2)));
    (floor.material as THREE.MeshBasicMaterial).opacity = 0.55 * k;
    const ring = this.rings.take() as THREE.Mesh;
    ring.position.set(px, 0.8, pz);
    ring.scale.setScalar(rad as number);
    const m = ring.material as THREE.MeshBasicMaterial;
    m.color.copy(hue(SIDE[(o as number) & 1]));
    m.opacity = 0.7 * k;
  }
}
