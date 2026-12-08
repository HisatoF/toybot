/**
 * 対戦場の小物: 弾・地雷・タレット・ボム・チャフ・磁石・爆発・光線。
 * 毎フレーム作り直さず、種類ごとに使い回す（Deck で60fps を保つため、ADR-095）。
 */
import * as THREE from 'three';
import { GLOW, INK, METAL, SIDE, bake, box, chrome, cyl, hue, mat, rbox } from './look';
import type { ShotView } from './shots';
import { reticleTex } from './tex';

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
      // 名前の付いた部品への手がかりを覚えておく（毎フレーム名前でたどらない）
      for (const c of o.children) if (c.name) o.userData[c.name] = c;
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
/** 向きを持つ形（ロケット・砲弾）は入れ物に入れて返す（shot が入れ物の向きを毎フレーム決めるため） */
const lying = (m: THREE.Mesh): THREE.Group => {
  m.rotation.z = -Math.PI / 2;
  return bake(new THREE.Group().add(m), [], 0.4);
};
const SHOT_MAKERS: Record<string, () => THREE.Object3D> = {
  dot: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), sideMats[0]),
  pellet: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat('#FFE08A', { emissive: '#5A4A10' })),
  needle: () => box(6, 0.5, 0.5, mat('#FFF6C8', { emissive: '#8A7A30' })),
  ball: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat('#2A2F42')),
  rocket: () => {
    // ロケット: 白い胴・赤い頭・後ろの羽（+x が進む向き）
    const m = cyl(0.5, 0.6, 2.6, 6, mat('#E8E4DA'));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.5, 0.9, 6), mat('#E05A4F'));
    nose.position.y = 1.75;
    m.add(nose);
    for (const a of [0, Math.PI / 2]) {
      const fin = box(0.12, 0.8, 1.7, mat('#E05A4F'));
      fin.position.y = -1.1;
      fin.rotation.y = a;
      m.add(fin);
    }
    return lying(m);
  },
  net: () => box(2, 0.2, 2, mat('#F3F1EA')),
  cluster: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat(METAL)),
  bomblet: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat(GLOW)),
  bouncer: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 0), mat('#7FE0B0')),
  // スーパーボール: つやのあるゴムの球に、白い帯を1本
  superball: () => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), mat('#F2C14E', { rough: 0.25 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(1.01, 0.16, 5, 16), mat('#FFF6E2', { rough: 0.3 }));
    band.rotation.x = Math.PI / 3;
    m.add(band);
    return m;
  },
  hook: () => box(2, 0.4, 1.2, mat('#F3F1EA')),
  aa: () => box(3, 0.4, 0.4, mat('#B8F0FF', { emissive: '#2A6A80' })),
  shell: () => {
    const m = cyl(0.6, 0.6, 2.2, 8, chrome(METAL, 0.35));
    const nose = new THREE.Mesh(new THREE.ConeGeometry(0.6, 0.8, 8), chrome());
    nose.position.y = 1.5;
    m.add(nose);
    return lying(m);
  },
  reflect: () => new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), mat('#8FD3E8', { emissive: '#2A6A80' })),
  // 癖パーツ（ADR-108）
  curve: () => new THREE.Mesh(new THREE.TorusGeometry(0.8, 0.3, 4, 8), mat('#C9A8FF', { emissive: '#4A2A80' })),
  beacon: () => new THREE.Mesh(new THREE.OctahedronGeometry(1, 0), mat('#7FE0B0', { emissive: '#1F6A48' })),
  hack: () => box(1.6, 1.6, 1.6, mat('#9CFF6B', { emissive: '#2F6A10' })),
  // 火の玉（ADR-208）: 橙に光る玉
  fireball: () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat('#FF8A3D', { emissive: '#C8501A' })),
};

const tmpA = new THREE.Vector3(),
  tmpB = new THREE.Vector3(),
  AXIS_X = new THREE.Vector3(1, 0, 0);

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
  private cores: Pool;
  private lines: Pool;
  private decoys: Pool;
  private fireRings: Pool;
  private fireFloors: Pool;
  private lobFloors: Pool;
  private lobs: Pool;

  constructor() {
    const g = this.group;
    this.mines = new Pool(g, () => {
      // 地雷: 黒い円盤に陣営の色の輪、真ん中に点滅する灯
      const o = new THREE.Group();
      o.add(cyl(7, 8.4, 4, 10, mat(INK)));
      const rim = new THREE.Mesh(new THREE.TorusGeometry(7.5, 1.2, 4, 12), sideMats[0]);
      rim.rotation.x = Math.PI / 2;
      rim.position.y = 2.2;
      rim.name = 'rim';
      o.add(rim);
      const lamp = new THREE.Mesh(
        new THREE.IcosahedronGeometry(2, 1),
        new THREE.MeshBasicMaterial({ color: '#FFFFFF' }),
      );
      lamp.position.y = 4.6;
      lamp.name = 'lamp';
      o.add(lamp);
      return o;
    });
    this.turrets = new Pool(g, () => {
      // 置き砲台: 陣営の色の台・金属の首・短い砲身
      const o = new THREE.Group();
      const base = rbox(17, 7, 17, sideMats[0], 2.2);
      base.position.y = 3.5;
      base.name = 'base';
      o.add(base);
      const neck = cyl(5, 6, 4, 8, chrome(METAL, 0.4));
      neck.position.y = 9;
      o.add(neck);
      const head = rbox(9, 5, 8, mat(INK, { rough: 0.5 }), 1.4);
      head.position.set(1, 12, 0);
      o.add(head);
      const gun = cyl(1.5, 1.5, 11, 6, chrome());
      gun.rotation.z = -Math.PI / 2;
      gun.position.set(9, 12, 0);
      o.add(gun);
      return o;
    });
    // 爆発の範囲の印（的）: 縁の外周が当たりの半径。爆発が近づくと濃くなる
    this.zones = new Pool(g, () => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(2, 2),
        new THREE.MeshBasicMaterial({ map: reticleTex(), color: SIDE[0], transparent: true, depthWrite: false }),
      );
      m.rotation.x = -Math.PI / 2;
      m.position.y = 0.8;
      return m;
    });
    this.skyMarks = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.9, 1, 32), fade('#FF5A5A', 0.9));
      m.rotation.x = -Math.PI / 2;
      m.position.y = 1;
      return m;
    });
    this.chaffs = new Pool(g, () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), fade('#C9CDD9', 0.32)));
    this.magnets = new Pool(g, () => {
      // 磁石: U 字の磁石（金属の腕と白い先）と、引き寄せる範囲の輪
      const o = new THREE.Group();
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.96, 1, 40), fade(SIDE[0], 0.45));
      ring.rotation.x = -Math.PI / 2;
      ring.position.y = 1;
      ring.name = 'ring';
      o.add(ring);
      const red = mat('#D9473B', { rough: 0.35 });
      const bridge = rbox(14, 5, 5, red, 1.5);
      bridge.position.y = 3;
      o.add(bridge);
      for (const sx of [-1, 1]) {
        const arm = rbox(4.6, 9, 5, red, 1.4);
        arm.position.set(sx * 4.7, 8, 0);
        o.add(arm);
        const tip = rbox(4.8, 3.4, 5.2, mat('#F3F1EA'), 1);
        tip.position.set(sx * 4.7, 13.4, 0);
        o.add(tip);
      }
      return o;
    });
    this.booms = new Pool(g, () => new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), fade(GLOW, 0.5)));
    // 光線: 赤い光の帯（白い芯は fx-director が重ねる）
    this.beams = new Pool(g, () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), fade('#FF4D4D', 0.9)));
    this.lines = new Pool(g, () => new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), fade('#FF5A5A', 0.7)));
    this.cores = new Pool(g, () => {
      const m = fade('#FFFFFF', 1);
      m.blending = THREE.AdditiveBlending;
      m.toneMapped = false;
      return new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), m);
    });
    // おとり人形：持ち主の色の小さな木の人形（観客の人形と同じ作り）
    this.decoys = new Pool(g, () => {
      const o = new THREE.Group();
      const body = cyl(4.4, 7, 15, 8, sideMats[0]);
      body.position.y = 7.5;
      body.name = 'body';
      o.add(body);
      const head = new THREE.Mesh(new THREE.IcosahedronGeometry(5.4, 1), mat('#EBCB95', { rough: 0.55 }));
      head.position.y = 19;
      head.castShadow = true;
      o.add(head);
      return o;
    });
    // 燃える地面（ADR-208）: 傷を受ける範囲の縁（持ち主の陣営の色の輪）と、焦げた床（炎は fx-fire.ts）
    this.fireRings = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 40), fade(SIDE[0], 0.9));
      m.rotation.x = -Math.PI / 2;
      return m;
    });
    this.fireFloors = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), fade('#E0621C', 0.3));
      m.rotation.x = -Math.PI / 2;
      return m;
    });
    // 山なりの弾が落ちる所の面（陣営の色。落ちるまでに濃くなる）
    this.lobFloors = new Pool(g, () => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(1, 32), fade(SIDE[0], 0.2));
      m.rotation.x = -Math.PI / 2;
      return m;
    });
    // 山なりに飛ぶ弾（ADR-208）: 砲撃の弾は黄の玉に黒い帯（芝の上で見失わない色）、火を残す弾は赤い玉に橙の口。
    // クラスター爆弾は、黄の子爆弾を抱いた紺の玉（ADR-209。子爆弾は、砲撃の弾を小さくした姿）
    this.lobs = new Pool(g, () => {
      const o = new THREE.Group();
      const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat(GLOW, { emissive: '#7A5A10' }));
      shell.add(new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.2, 5, 14), mat('#2A2F42')));
      shell.name = 'shell';
      const pot = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat('#D9473B', { rough: 0.35 }));
      const wick = new THREE.Mesh(new THREE.ConeGeometry(0.5, 1.1, 6), mat('#FF8A3D', { emissive: '#C8501A' }));
      wick.position.y = 1.2;
      pot.add(wick);
      pot.name = 'pot';
      const can = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), mat('#3A3F55', { rough: 0.5 }));
      for (let i = 0; i < 5; i++) {
        const kid = new THREE.Mesh(new THREE.IcosahedronGeometry(0.42, 0), mat(GLOW, { emissive: '#7A5A10' }));
        kid.position.set(Math.cos(i * 1.2566) * 0.92, 0, Math.sin(i * 1.2566) * 0.92);
        can.add(kid);
      }
      can.add(new THREE.Mesh(new THREE.TorusGeometry(1.02, 0.16, 5, 14), mat(GLOW, { emissive: '#7A5A10' })));
      can.name = 'can';
      o.add(shell, pot, can);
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
      this.cores,
      this.lines,
      this.decoys,
      this.fireRings,
      this.fireFloors,
      this.lobFloors,
      this.lobs,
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
      this.cores,
      this.lines,
      this.decoys,
      this.fireRings,
      this.fireFloors,
      this.lobFloors,
      this.lobs,
    ])
      p.end();
  }

  /** 弾 [x, y, 陣営, 大きさ, 形, 向き]。v は描く位置と高さ（shots.ts。砲口から出たように寄せた位置） */
  shot([, , o, size, shape, a]: Tuple, v: ShotView): void {
    const m = this.shotPool(shape as string).take();
    m.position.set(v.x - 300, v.h, v.y - 300);
    m.rotation.set(0, -(a as number), 0);
    const s = Math.max(2, size as number);
    m.scale.setScalar(s);
    if (shape === 'dot') (m as THREE.Mesh).material = sideMats[(o as number) & 1];
  }
  /** 地雷 [x, y, 陣営]。f はフレーム（灯の点滅に使う） */
  mine([x, y, o]: Tuple, f = 0): void {
    const g = this.mines.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    (g.userData.rim as THREE.Mesh).material = sideMats[(o as number) & 1];
    const lamp = g.userData.lamp as THREE.Mesh;
    // 場所ごとに少しずらして点滅（全部が同時に光らないように）
    const on = (f + Math.floor((x as number) * 0.7 + (y as number) * 0.3)) % 24 < 5;
    (lamp.material as THREE.MeshBasicMaterial).color.copy(hue(on ? SIDE[(o as number) & 1] : INK));
    lamp.scale.setScalar(on ? 1.25 : 1);
  }
  turret([x, y, o]: Tuple, aim: number): void {
    const g = this.turrets.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    g.rotation.y = -aim;
    (g.userData.base as THREE.Mesh).material = sideMats[(o as number) & 1];
  }
  /**
   * ボム [x, y, 陣営, 残り秒数, 半径, 空から, 追う, 投げた所 x, y, 落ちるまでの秒数, 火を残すか]。f はフレーム（的の回転に使う）。
   * 投げた所があるボムは、そこから落ちる所へ山なりに飛ぶ弾を描く（ADR-208）
   */
  bomb([x, y, o, t, rad, sky, , sx, sy, t0, look]: Tuple, f = 0): void {
    const px = (x as number) - 300,
      pz = (y as number) - 300;
    if (sx !== undefined) {
      const u = Math.min(1, Math.max(0, 1 - (t as number) / (t0 as number))),
        ox = (sx as number) - 300,
        oz = (sy as number) - 300,
        // 姿: 0 = 砲弾、1 = 火を残す壺、2 = クラスター爆弾、3 = その子爆弾（爆発した所から、低く小さく跳ねる）
        kid = look === 3,
        y0 = kid ? 4 : 14,
        top = (kid ? 20 : 46) + Math.hypot(px - ox, pz - oz) * 0.28;
      const g = this.lobs.take() as THREE.Group;
      g.position.set(ox + (px - ox) * u, y0 + (2 - y0) * u + top * 4 * u * (1 - u), oz + (pz - oz) * u);
      g.scale.setScalar(kid ? 4.2 : look === 2 ? 7.5 : look === 1 ? 6 : 6.5);
      g.rotation.set(f * 0.21, f * 0.13, 0);
      (g.userData.shell as THREE.Object3D).visible = !look || kid;
      (g.userData.pot as THREE.Object3D).visible = look === 1;
      (g.userData.can as THREE.Object3D).visible = look === 2;
      const d = this.lobFloors.take() as THREE.Mesh;
      d.position.set(px, 0.75, pz);
      d.scale.setScalar(rad as number);
      const dm = d.material as THREE.MeshBasicMaterial;
      dm.color.copy(hue(SIDE[(o as number) & 1]));
      dm.opacity = 0.1 + 0.3 * u;
    }
    if (sky) {
      const r = this.skyMarks.take() as THREE.Mesh;
      r.position.set(px, 1, pz);
      r.scale.setScalar(rad as number);
    }
    // 爆発が近づくほど濃く、速く脈打つ
    const near = Math.max(0.1, 1 - (t as number) / ((t0 as number | undefined) ?? (sky ? 1.3 : 0.7)));
    const z = this.zones.take() as THREE.Mesh;
    z.position.set(px, 0.8, pz);
    z.scale.setScalar((rad as number) * (1 + 0.03 * Math.sin(f * (0.3 + near * 0.6))));
    z.rotation.z = f * 0.02;
    const m = z.material as THREE.MeshBasicMaterial;
    m.color.copy(hue(sky ? '#FF5A5A' : SIDE[(o as number) & 1]));
    m.opacity = 0.35 + 0.65 * near;
  }
  /** 燃える地面 [x, y, 陣営, 残り秒数, 半径]。縁の輪は、消える前の 0.5 秒で薄くなる（ADR-208） */
  fire([x, y, o, life, rad]: Tuple, f: number): void {
    const k = Math.min(1, (life as number) / 0.5),
      px = (x as number) - 300,
      pz = (y as number) - 300;
    const floor = this.fireFloors.take() as THREE.Mesh;
    floor.position.set(px, 0.7, pz);
    floor.scale.setScalar(rad as number);
    (floor.material as THREE.MeshBasicMaterial).opacity = (0.26 + 0.05 * Math.sin(f * 0.5)) * k;
    const ring = this.fireRings.take() as THREE.Mesh;
    ring.position.set(px, 0.9, pz);
    ring.scale.setScalar(rad as number);
    const m = ring.material as THREE.MeshBasicMaterial;
    m.color.copy(hue(SIDE[(o as number) & 1]));
    m.opacity = 0.9 * k;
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
    const ring = g.userData.ring as THREE.Mesh;
    const ph = (f % 30) / 30;
    ring.scale.setScalar((rad as number) * (1 - ph * 0.6));
    const m = ring.material as THREE.MeshBasicMaterial;
    m.color.copy(hue(SIDE[(o as number) & 1]));
    m.opacity = 0.5 * (1 - ph) + 0.15;
  }
  /** おとり人形 [x, y, 陣営, 残り秒数]。消える前は点滅する */
  decoy([x, y, o, life]: Tuple, f: number): void {
    const g = this.decoys.take() as THREE.Group;
    g.position.set((x as number) - 300, 0, (y as number) - 300);
    g.visible = (life as number) > 0.6 || f % 6 < 3;
    (g.userData.body as THREE.Mesh).material = sideMats[(o as number) & 1];
  }
  boom(x: number, y: number, rad: number, age: number): void {
    const b = this.booms.take() as THREE.Mesh;
    b.position.set(x - 300, 6, y - 300);
    b.scale.set(rad * (0.6 + age * 0.5), rad * 0.4 * (1 - age * 0.5), rad * (0.6 + age * 0.5));
    (b.material as THREE.MeshBasicMaterial).opacity = 0.8 * (1 - age);
  }
  /** 光線（レーザー）。砲口 from から (ex, ey, eh) まで、age 0〜1 で消える。赤い光の帯に白い芯を重ねる */
  beam(from: THREE.Vector3, ex: number, ey: number, eh: number, age: number): void {
    const b = this.beams.take() as THREE.Mesh;
    this.span(b, from, ex, ey, eh, 5 * (1 - age) + 0.6);
    (b.material as THREE.MeshBasicMaterial).opacity = 1 - age;
    const c = this.cores.take() as THREE.Mesh;
    this.span(c, from, ex, ey, eh, 1.8 * (1 - age) + 0.3);
    (c.material as THREE.MeshBasicMaterial).opacity = 1 - age;
  }
  /** 照準のレーザー（砲口から狙い先へ）。w は太さ、a は濃さ（狙いが止まると太く濃く） */
  aim(from: THREE.Vector3, ex: number, ey: number, eh: number, color: string, w = 0.8, a = 0.7): void {
    const b = this.lines.take() as THREE.Mesh;
    this.span(b, from, ex, ey, eh, w);
    const m = b.material as THREE.MeshBasicMaterial;
    m.color.copy(hue(color));
    m.opacity = a;
  }
  /** 網の綱など、床と平行な線 */
  line(sx: number, sy: number, ex: number, ey: number, color: string): void {
    const b = this.lines.take() as THREE.Mesh;
    this.span(b, tmpA.set(sx - 300, 10, sy - 300), ex, ey, 10, 0.8);
    const m = b.material as THREE.MeshBasicMaterial;
    m.color.copy(hue(color));
    m.opacity = 0.7;
  }
  /** 箱を from から (ex, ey, eh) まで伸ばす（高さの違う2点も結べる） */
  private span(m: THREE.Mesh, from: THREE.Vector3, ex: number, ey: number, eh: number, w: number): void {
    tmpB.set(ex - 300, eh, ey - 300);
    const len = tmpB.distanceTo(from);
    m.position.copy(from).add(tmpB).multiplyScalar(0.5);
    m.quaternion.setFromUnitVectors(AXIS_X, tmpB.sub(from).normalize());
    m.scale.set(Math.max(0.01, len), w, w);
  }
}
