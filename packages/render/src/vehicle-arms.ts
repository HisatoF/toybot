/**
 * 武装の形（主武器の砲身・サブと装置の背負い物・盾と反射板）。
 * 種類の見分けは今までどおり形で付け、金属の輪や口金を足して「おもちゃの部品」に見せる。
 */
import * as THREE from 'three';
import { GLOW, INK, METAL, box, chrome, cyl, mat, rbox } from './look';

/**
 * 砲口の位置（砲身から見た先端の x と、左右に並ぶ口の z。体の半径 R に対する割合）。
 * 発射の光と、弾が見え始める位置に使う。砲身の形（barrelFor）を変えたら、ここも合わせる
 */
const MUZZLE: Record<string, { x: number; z: number[] }> = {
  blaster: { x: 1.31, z: [-0.19, 0.19] },
  rifle: { x: 2.07, z: [0] },
  scatter: { x: 1.16, z: [0] },
  cannon: { x: 1.56, z: [0] },
  bounce: { x: 1.72, z: [0] },
  laser: { x: 2.27, z: [0] },
  gatling: { x: 1.4, z: [0] },
  curve: { x: 1.57, z: [0] },
  bow: { x: 1.5, z: [0] },
};
/** 主武器の砲口（砲身から見た位置）。口が2つある武器は2つ返す */
export function muzzlesOf(main: string, R: number): THREE.Vector3[] {
  const m = MUZZLE[main] ?? { x: 1.22, z: [0] };
  return m.z.map((z) => new THREE.Vector3(m.x * R, 0, z * R));
}

/** 主武器の砲身。種類で形を変える（試作の見た目と同じ区別）。+x が砲口 */
export function barrelFor(main: string, R: number): THREE.Group {
  const g = new THREE.Group();
  const ink = mat(INK, { rough: 0.6 });
  const steel = chrome();
  const add = <T extends THREE.Object3D>(m: T, x: number, y = 0, z = 0): T => (m.position.set(x, y, z), g.add(m), m);
  /** x 向きの筒 */
  const tube = (r1: number, r2: number, len: number, seg: number, m: THREE.Material) => {
    const c = cyl(r1 * R, r2 * R, len * R, seg, m);
    c.rotation.z = -Math.PI / 2;
    return c;
  };
  // 付け根の箱（砲塔とのつなぎ目）
  add(rbox(0.34 * R, 0.3 * R, 0.5 * R, mat(METAL, { rough: 0.5 }), 0.06 * R), 0.3 * R);
  if (main === 'blaster') {
    for (const z of [-0.19, 0.19]) {
      add(tube(0.085, 0.085, 1.0, 8, ink), 0.78 * R, 0, z * R);
      add(tube(0.11, 0.11, 0.14, 8, steel), 1.24 * R, 0, z * R);
    }
    add(rbox(0.2 * R, 0.12 * R, 0.52 * R, steel, 0.03 * R), 0.72 * R);
  } else if (main === 'rifle') {
    add(tube(0.08, 0.09, 1.75, 8, ink), 1.07 * R);
    add(tube(0.14, 0.14, 0.3, 8, steel), 1.86 * R);
    add(tube(0.12, 0.12, 0.08, 8, ink), 2.03 * R);
    // 照準器（上の小さな筒）
    add(tube(0.07, 0.07, 0.5, 8, steel), 0.7 * R, 0.17 * R);
    add(tube(0.055, 0.055, 0.02, 8, mat('#8FD3E8', { emissive: '#2A6A80' })), 0.96 * R, 0.17 * R);
  } else if (main === 'scatter') {
    for (const a of [-0.3, 0, 0.3]) {
      const p = new THREE.Group();
      p.rotation.y = a;
      const b = tube(0.075, 0.1, 0.9, 8, ink);
      b.position.x = 0.65 * R;
      const m = tube(0.125, 0.11, 0.12, 8, steel);
      m.position.x = 1.1 * R;
      p.add(b, m);
      g.add(p);
    }
  } else if (main === 'cannon') {
    add(tube(0.26, 0.24, 1.25, 10, ink), 0.78 * R);
    add(tube(0.33, 0.33, 0.3, 10, steel), 1.4 * R);
    add(tube(0.28, 0.28, 0.1, 10, steel), 0.5 * R);
    add(tube(0.2, 0.2, 0.02, 10, mat(INK)), 1.555 * R);
  } else if (main === 'bounce') {
    add(rbox(1.2 * R, 0.28 * R, 0.28 * R, ink, 0.05 * R), 0.8 * R);
    add(tube(0.2, 0.2, 0.1, 8, steel), 1.34 * R);
    add(
      new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 * R, 1), mat('#7FE0B0', { rough: 0.25 })),
      1.5 * R,
    ).castShadow = true;
  } else if (main === 'laser') {
    add(rbox(1.9 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 1.15 * R);
    for (const x of [0.6, 1.1, 1.6]) add(tube(0.15, 0.15, 0.08, 8, steel), x * R);
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 * R, 1), mat('#FF5A5A', { emissive: '#B01818' })), 2.12 * R);
  } else if (main === 'upper') {
    add(rbox(0.9 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 0.6 * R);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.35 * R, 0.5 * R, 4), steel);
    tip.rotation.z = -Math.PI / 2;
    tip.castShadow = true;
    add(tip, 1.25 * R);
    add(tube(0.2, 0.2, 0.1, 8, steel), 0.98 * R);
  } else if (main === 'hammer') {
    add(rbox(1.1 * R, 0.18 * R, 0.18 * R, ink, 0.04 * R), 0.65 * R);
    add(rbox(0.42 * R, 0.5 * R, 0.84 * R, steel, 0.07 * R), 1.26 * R);
    for (const z of [-0.43, 0.43])
      add(rbox(0.3 * R, 0.38 * R, 0.04 * R, mat(METAL, { rough: 0.4 }), 0.01 * R), 1.26 * R, 0, z * R);
  } else if (main === 'gatling') {
    for (let k = 0; k < 4; k++) {
      const a = (k / 4) * Math.PI * 2 + 0.78;
      add(tube(0.065, 0.065, 1.15, 6, ink), 0.82 * R, Math.sin(a) * 0.13 * R, Math.cos(a) * 0.13 * R);
    }
    add(tube(0.26, 0.26, 0.1, 10, steel), 1.2 * R);
    add(tube(0.26, 0.26, 0.1, 10, steel), 0.72 * R);
    add(tube(0.3, 0.3, 0.24, 10, steel), 0.38 * R);
  } else if (main === 'drill') {
    add(rbox(0.7 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 0.5 * R);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28 * R, 0.8 * R, 6), steel);
    tip.rotation.z = -Math.PI / 2;
    tip.castShadow = true;
    add(tip, 1.2 * R);
    // らせんの溝（斜めの輪を3つ）
    for (let k = 0; k < 3; k++) {
      const r = 0.24 - k * 0.07;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(r * R, 0.025 * R, 4, 8), mat(METAL, { rough: 0.4 }));
      ring.rotation.set(0, Math.PI / 2 + 0.35, 0);
      add(ring, (0.92 + k * 0.22) * R);
    }
  } else if (main === 'curve') {
    add(rbox(1.1 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 0.75 * R);
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.22 * R, 0.07 * R, 5, 10),
      mat('#C9A8FF', { emissive: '#4A2A80' }),
    );
    ring.rotation.y = Math.PI / 2;
    add(ring, 1.35 * R);
    add(tube(0.14, 0.14, 0.08, 8, steel), 1.2 * R);
  } else if (main === 'bow') {
    add(rbox(1.3 * R, 0.12 * R, 0.12 * R, ink, 0.03 * R), 0.85 * R);
    // 弓の腕（左右に反った2枚の板）と弦
    for (const s of [-1, 1]) {
      const limb = rbox(0.12 * R, 0.12 * R, 0.5 * R, mat('#E8E4DA', { rough: 0.4 }), 0.03 * R);
      limb.rotation.y = s * 0.35;
      add(limb, 0.9 * R, 0, s * 0.24 * R);
    }
    add(box(0.02 * R, 0.02 * R, 0.88 * R, steel), 0.76 * R);
  } else {
    add(tube(0.09, 0.09, 1.0, 8, ink), 0.7 * R);
    add(tube(0.12, 0.12, 0.12, 8, steel), 1.16 * R);
  }
  return g;
}

/** サブ武器・装置の色（種類の見分け。今までと同じ） */
const BACK_COLOR: Record<string, string> = {
  bomb: METAL,
  cluster: '#FFE08A',
  rockets: '#FF7A6B',
  sticky: '#7FE0B0',
  swap: '#7FE0B0',
  hack: '#9CFF6B',
  decoy: '#F3F1EA',
  spring: '#FFC845',
  net2: '#E8E4DA',
  lowmissile: '#FF7A6B',
  rocketpod: '#FF7A6B',
  bigmine: METAL,
  net: '#E8E4DA',
  missile: '#FF7A6B',
  wire: '#F3F1EA',
  aa: '#B8F0FF',
  shime: GLOW,
  sky: '#FF5A5A',
  mine: INK,
  chaff: '#C9CDD9',
  magnet: '#6BA8FF',
  turret: METAL,
};
/** 背負い物の形の仲間: 発射筒・玉・巻き物・缶（残りは小箱とつまみ） */
const TUBES = new Set(['rockets', 'missile', 'lowmissile', 'rocketpod', 'aa', 'sky']);
const BALLS = new Set(['bomb', 'cluster', 'sticky', 'bigmine', 'mine']);
const SPOOLS = new Set(['net', 'net2', 'wire', 'spring']);
const CANS = new Set(['chaff', 'decoy', 'magnet']);

/** サブ・装置は車体の後ろに小さな背負い物として載せる。色は今までどおり、形は仲間ごと。なければ null */
export function backPack(key: string, R: number): THREE.Group | null {
  const c = BACK_COLOR[key];
  if (!c) return null;
  const g = new THREE.Group();
  const col = mat(c, { rough: 0.4 });
  const tray = rbox(0.5 * R, 0.1 * R, 0.5 * R, mat(METAL, { rough: 0.5 }), 0.03 * R);
  tray.position.y = 0.05 * R;
  g.add(tray);
  if (TUBES.has(key)) {
    // 発射筒: 斜め上を向いた2本の筒と、のぞく弾の頭
    for (const z of [-0.12, 0.12]) {
      const t = cyl(0.1 * R, 0.1 * R, 0.46 * R, 8, mat(INK, { rough: 0.5 }));
      t.rotation.z = -1.15;
      t.position.set(0, 0.26 * R, z * R);
      g.add(t);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085 * R, 0.16 * R, 8), col);
      tip.rotation.z = -1.15;
      tip.position.set(0.24 * R, 0.37 * R, z * R);
      tip.castShadow = true;
      g.add(tip);
    }
  } else if (BALLS.has(key)) {
    // 玉: 台に載った丸い弾と、上の金具
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 * R, 1), col);
    b.position.y = 0.28 * R;
    b.castShadow = true;
    g.add(b);
    const cap = cyl(0.06 * R, 0.06 * R, 0.08 * R, 6, chrome());
    cap.position.y = 0.5 * R;
    g.add(cap);
  } else if (SPOOLS.has(key)) {
    // 巻き物: 横向きの糸巻き
    const s = cyl(0.16 * R, 0.16 * R, 0.36 * R, 10, col);
    s.rotation.x = Math.PI / 2;
    s.position.y = 0.27 * R;
    g.add(s);
    for (const z of [-0.2, 0.2]) {
      const f = cyl(0.21 * R, 0.21 * R, 0.04 * R, 10, chrome());
      f.rotation.x = Math.PI / 2;
      f.position.set(0, 0.27 * R, z * R);
      g.add(f);
    }
  } else if (CANS.has(key)) {
    // 缶: 立てた筒とふた
    const s = cyl(0.19 * R, 0.19 * R, 0.34 * R, 10, col);
    s.position.y = 0.27 * R;
    g.add(s);
    const lid = cyl(0.21 * R, 0.21 * R, 0.05 * R, 10, chrome());
    lid.position.y = 0.46 * R;
    g.add(lid);
  } else {
    // 小箱: 色の箱と、上のつまみ
    const k = rbox(0.42 * R, 0.3 * R, 0.42 * R, col, 0.07 * R);
    k.position.y = 0.25 * R;
    g.add(k);
    const knob = cyl(0.07 * R, 0.07 * R, 0.07 * R, 6, chrome());
    knob.position.y = 0.43 * R;
    g.add(knob);
  }
  return g;
}

/**
 * 構えの盾・反射板（構えると前に出る）。面は +x を向く。
 * 盾は読み・防御の紫（火花の色と同じ仲間）、反射板ははね返しの水色の鏡
 */
export function guardPlate(defense: string, R: number): THREE.Group {
  const g = new THREE.Group();
  if (defense === 'shield') {
    const face = cyl(0.66 * R, 0.66 * R, 0.1 * R, 8, mat('#C9C3FF', { emissive: '#2A2260' }));
    face.rotation.z = Math.PI / 2;
    g.add(face);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.66 * R, 0.07 * R, 5, 8), chrome());
    rim.rotation.y = Math.PI / 2;
    rim.castShadow = true;
    g.add(rim);
    const boss = cyl(0.16 * R, 0.2 * R, 0.1 * R, 8, chrome());
    boss.rotation.z = -Math.PI / 2;
    boss.position.x = 0.09 * R;
    g.add(boss);
  } else {
    const frame = rbox(0.12 * R, 0.96 * R, 1.46 * R, mat(METAL, { rough: 0.45 }), 0.05 * R);
    g.add(frame);
    const mirror = rbox(0.06 * R, 0.8 * R, 1.3 * R, mat('#BFE6F2', { rough: 0.08, metal: 0.9 }), 0.02 * R);
    mirror.position.x = 0.06 * R;
    g.add(mirror);
  }
  return g;
}
