/**
 * 対戦場の小物: 弾・地雷・タレット・ボム・チャフ・磁石・爆発・光線。
 * 毎フレーム作り直さず、種類ごとに使い回す（Deck で60fps を保つため、ADR-095）。
 */
import * as THREE from 'three';
import { GLOW, INK, METAL, SIDE, box, cyl, mat } from './look';

/** 同じ形の物体を使い回す入れ物。begin → take を必要な数だけ → end で余りを隠す */
export class Pool {
  private items: THREE.Object3D[] = [];
  private used = 0;
  constructor(
    private parent: THREE.Object3D,
    private make: () => THREE.Object3D,
  ) {}
  begin(): void {
    this.used = 0;
  }
  take(): THREE.Object3D {
    let o = this.items[this.used];
    if (!o) {
      o = this.make();
      this.items.push(o);
      this.parent.add(o);
    }
    o.visible = true;
    this.used++;
    return o;
  }
  end(): void {
    for (let i = this.used; i < this.items.length; i++) this.items[i].visible = false;
  }
}

const sideMats = SIDE.map((c) => mat(c, { emissive: c === SIDE[0] ? '#0C3A36' : '#4A1A14' }));
const fade = (color: string, opacity: number) =>
  new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false });

/** 弾の形（エンジンの shape）ごとの作り方。大きさは当たり判定の半径に合わせて後で拡大する */
const SHOT_MAKERS: Record<string, () => THREE.Mesh> = {
  dot: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), sideMats[0]),
  pellet: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat('#FFE08A', { emissive: '#5A4A10' })),
  needle: () => box(6, 0.5, 0.5, mat('#FFF6C8', { emissive: '#8A7A30' })),
  ball: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat('#2A2F42')),
  rocket: () => {
    const m = cyl(0.5, 0.6, 2.6, 6, mat('#E8E4DA'));
    m.rotation.z = Math.PI / 2;
    return m;
  },
  net: () => box(2, 0.2, 2, mat('#F3F1EA')),
  cluster: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat(METAL)),
  bomblet: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat(GLOW)),
  bouncer: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat('#7FE0B0')),
  hook: () => box(2, 0.4, 1.2, mat('#F3F1EA')),
  aa: () => box(3, 0.4, 0.4, mat('#B8F0FF', { emissive: '#2A6A80' })),
  shell: () => {
    const m = cyl(0.6, 0.6, 2.4, 6, mat(METAL));
    m.rotation.z = Math.PI / 2;
    return m;
  },
  reflect: () => new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), mat('#8FD3E8', { emissive: '#2A6A80' })),
  // 癖パーツ（ADR-108）
  curve: () => new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.3, 4, 8), mat('#C9A8FF', { emissive: '#4A2A80' })),
  beacon: () => new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), mat('#7FE0B0', { emissive: '#1F6A48' })),
  hack: () => box(1.6, 1.6, 1.6, mat('#9CFF6B', { emissive: '#2F6A10' })),
};

/** 1フレームの記録の小物の配列（エンジンの FrameRecord の m・tu・bo・cf・pr・mg） */
export type Tuple = readonly unknown[];

export class Props {
  readonly group = new THREE.Group();
  private shots = new Map<string, Pool>();
  private mines: Pool;
  private turrets: Pool;
  private zones: Pool;
  private skyMarks: Pool;
  private chaffs: Pool;
  private magnets: Pool;
  private booms: Pool;
  private beams: Pool;
  private lines: Pool;
  private decoys: Pool;

  constructor() {
    const g = this.group;
    this.mines = new Pool(g, () => {
      const o = new THREE.Group();
      o.add(cyl(7, 8, 4, 8, mat(INK)));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(7.5, 1.2, 4, 10), sideMats[0]);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2;
      rim.name = 'rim';
      o.add(rim);
      return o;
    });
    this.turrets = new Pool(g, () => {
      const o = new THREE.Group();
      const base = box(16, 8, 16, sideMats[0]);
      base.position.y = 4;
      base.name = 'base';
      o.add(base);
      const gun = box(12, 3, 3, mat(INK));
      gun.position.set(6, 10, 0);
      o.add(gun);
      return o;
    });
    this.zones = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 24), fade(SIDE[0], 0.25));
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.8;
      return m;
    });
    this.skyMarks = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 24), fade('#FF5A5A', 0.9));
      m.rotation.x = -Math.PI / 2;
      m.position.y = 1;
      return m;
    });
    this.chaffs = new Pool(g, () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), fade('#C9CDD9', 0.32)));
    this.magnets = new Pool(g, () => {
      const o = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 32), fade(SIDE[0], 0.45));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 1;
      ring.name = 'ring';
      o.add(ring);
      const core = box(14, 8, 10, mat('#E8E4DA'));
      core.position.y = 4;
      o.add(core);
      return o;
    });
    this.booms = new Pool(g, () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), fade(GLOW, 0.8)));
    this.beams = new Pool(g, () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), fade('#FFE0E0', 0.9)));
    this.lines = new Pool(g, () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), fade('#FF5A5A', 0.7)));
    // おとり人形：持ち主の色の小さな人形
    this.decoys = new Pool(g, () => {
      const o = new THREE.Group();
      const body = box(10, 14, 10, sideMats[0]);
      body.position.y = 7;
      body.name = 'body';
      o.add(body);
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(5, 0), mat('#F3F1EA'));
      head.position.y = 18;
      o.add(head);
      return o;
    });
  }

  private shotPool(shape: string): Pool {
    let p = this.shots.get(shape);
    if (!p) {
      const make = SHOT_MAKERS[shape] ?? SHOT_MAKERS.dot;
      p = new Pool(this.group, make);
      this.shots.set(shape, p);
    }
    return p;
  }

  beginFrame(): void {
    for (const p of this.shots.values()) p.begin();
    for (const p of [
      this.mines,
      this.turrets,
      this.zones,
      this.skyMarks,
      this.chaffs,
      this.magnets,
      this.booms,
      this.beams,
      this.lines,
      this.decoys,
    ])
      p.begin();
  }
  endFrame(): void {
    for (const p of this.shots.values()) p.end();
    for (const p of [
      this.mines,
      this.turrets,
      this.zones,
      this.skyMarks,
      this.chaffs,
      this.magnets,
      this.booms,
      this.beams,
      this.lines,
      this.decoys,
    ])
      p.end();
  }

  /** 弾 [x, y, 陣営, 大きさ, 形, 向き] */
  shot([x, y, o, size, shape, a]: Tuple): void {
    const m = this.shotPool(shape as string).take() as THREE.Mesh;
    m.position.set((x as number) - 300, 10, (y as number) - 300);
    m.rotation.set(0, -(a as number), 0);
    const s = Math.max(2, size as number);
    m.scale.setScalar(s);
    if (shape === 'dot') m.material = sideMats[o as number];
  }
  mine([x, y, o]: Tuple): void {
    const g = this.mines.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    (g.getObjectByName('rim') as THREE.Mesh).material = sideMats[o as number];
  }
  turret([x, y, o]: Tuple, aim: number): void {
    const g = this.turrets.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    g.rotation.y = -aim;
    (g.getObjectByName('base') as THREE.Mesh).material = sideMats[o as number];
  }
  /** ボム [x, y, 陣営, 経過, 半径, 空から, 追う] */
  bomb([x, y, o, t, rad, sky]: Tuple): void {
    const px = (x as number) - 300,
      pz = (y as number) - 300;
    if (sky) {
      const r = this.skyMarks.take() as THREE.Mesh;
      r.position.set(px, 1, pz);
      r.scale.setScalar(rad as number);
    }
    const z = this.zones.take() as THREE.Mesh;
    z.position.set(px, 0.8, pz);
    z.scale.setScalar(rad as number);
    const m = z.material as THREE.MeshBasicMaterial;
    m.color.set(sky ? '#FF5A5A' : SIDE[o as number]);
    m.opacity = 0.3 * Math.max(0.1, 1 - (t as number) / (sky ? 1.3 : 0.7));
  }
  chaff([x, y, , life, rad]: Tuple, f: number): void {
    for (let k = 0; k < 5; k++) {
      const c = this.chaffs.take() as THREE.Mesh;
      const an = k * 1.25 + f * 0.01;
      const r = rad as number;
      c.position.set(
        (x as number) - 300 + Math.cos(an) * r * 0.45,
        8 + k * 3,
        (y as number) - 300 + Math.sin(an) * r * 0.45,
      );
      c.scale.setScalar(r * (0.35 + 0.08 * k));
      (c.material as THREE.MeshBasicMaterial).opacity = 0.3 * Math.min(1, life as number);
    }
  }
  magnet([x, y, o, , rad]: Tuple, f: number): void {
    const g = this.magnets.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    const ring = g.getObjectByName('ring') as THREE.Mesh;
    const ph = (f % 30) / 30;
    ring.scale.setScalar((rad as number) * (1 - ph * 0.6));
    const m = ring.material as THREE.MeshBasicMaterial;
    m.color.set(SIDE[o as number]);
    m.opacity = 0.5 * (1 - ph) + 0.15;
  }
  /** おとり人形 [x, y, 陣営, 残り秒数]。消える前は点滅する */
  decoy([x, y, o, life]: Tuple, f: number): void {
    const g = this.decoys.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    g.visible = (life as number) > 0.6 || f % 6 < 3;
    (g.getObjectByName('body') as THREE.Mesh).material = sideMats[o as number];
  }
  boom(x: number, y: number, rad: number, age: number): void {
    const b = this.booms.take() as THREE.Mesh;
    b.position.set(x - 300, 6, y - 300);
    b.scale.set(rad * (0.6 + age * 0.5), rad * 0.4 * (1 - age * 0.5), rad * (0.6 + age * 0.5));
    (b.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - age);
  }
  /** 光線（レーザー）。from から to まで、age 0〜1 で消える */
  beam(sx: number, sy: number, ex: number, ey: number, age: number): void {
    const b = this.beams.take() as THREE.Mesh;
    this.stretch(b, sx, sy, ex, ey, 12, 3 * (1 - age) + 0.6);
    (b.material as THREE.MeshBasicMaterial).opacity = 1 - age;
  }
  /** 照準のレーザー・網の綱 */
  line(sx: number, sy: number, ex: number, ey: number, color: string): void {
    const b = this.lines.take() as THREE.Mesh;
    this.stretch(b, sx, sy, ex, ey, 10, 0.8);
    (b.material as THREE.MeshBasicMaterial).color.set(color);
  }
  private stretch(m: THREE.Mesh, sx: number, sy: number, ex: number, ey: number, h: number, w: number): void {
    const dx = ex - sx,
      dy = ey - sy;
    m.position.set((sx + ex) / 2 - 300, h, (sy + ey) / 2 - 300);
    m.rotation.set(0, -Math.atan2(dy, dx), 0);
    m.scale.set(Math.hypot(dx, dy), w, w);
  }
}
