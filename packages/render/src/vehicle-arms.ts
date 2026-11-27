/**
 * 武装の形（主武器の砲身・サブと装置の背負い物・盾と反射板）。
 * 種類の見分けは今までどおり形で付け、金属の輪や口金を足して「おもちゃの部品」に見せる。
 */
import * as THREE from 'three';
import { GLOW, INK, METAL, box, chrome, cyl, mat, rbox } from './look';

/** 砲身を組むときの道具（R を掛けた寸法で置く） */
interface Kit {
  R: number;
  /** 黒い砲身・銀の金具 */
  ink: THREE.Material;
  steel: THREE.Material;
  /** 部品を置く（x は前、y は上、z は左右） */
  add: <T extends THREE.Object3D>(m: T, x: number, y?: number, z?: number) => T;
  /** x 向きの筒（半径 r1→r2、長さ len。どれも R に対する割合） */
  tube: (r1: number, r2: number, len: number, seg: number, m: THREE.Material) => THREE.Mesh;
  /** そのほかの形を足す入れ物 */
  g: THREE.Group;
}

/**
 * 主武器1つの見た目の型。形（build）と砲口の位置（muzzle）を同じ所に書く。
 * 砲口は発射の光と、弾が見え始める位置に使う（shots.ts）。形だけ直して砲口を直し忘れると
 * 光と弾がずれるので、必ず並べて書く。x は先端、z は左右に並ぶ口（R に対する割合）
 */
export interface MainLook {
  muzzle: { x: number; z?: number[] };
  build: (k: Kit) => void;
}

/** 主武器の見た目の表（data の parts.json の main と同じ名前）。足すときはここに1つ足す */
export const MAIN_LOOKS: Record<string, MainLook> = {
  blaster: {
    muzzle: { x: 1.31, z: [-0.19, 0.19] },
    build: ({ R, ink, steel, add, tube }) => {
      for (const z of [-0.19, 0.19]) {
        add(tube(0.085, 0.085, 1.0, 8, ink), 0.78 * R, 0, z * R);
        add(tube(0.11, 0.11, 0.14, 8, steel), 1.24 * R, 0, z * R);
      }
      add(rbox(0.2 * R, 0.12 * R, 0.52 * R, steel, 0.03 * R), 0.72 * R);
    },
  },
  rifle: {
    muzzle: { x: 2.07 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.08, 0.09, 1.75, 8, ink), 1.07 * R);
      add(tube(0.14, 0.14, 0.3, 8, steel), 1.86 * R);
      add(tube(0.12, 0.12, 0.08, 8, ink), 2.03 * R);
      // 照準器（上の小さな筒）
      add(tube(0.07, 0.07, 0.5, 8, steel), 0.7 * R, 0.17 * R);
      add(tube(0.055, 0.055, 0.02, 8, mat('#8FD3E8', { emissive: '#2A6A80' })), 0.96 * R, 0.17 * R);
    },
  },
  scatter: {
    muzzle: { x: 1.16 },
    build: ({ R, ink, steel, tube, g }) => {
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
    },
  },
  cannon: {
    muzzle: { x: 1.56 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.26, 0.24, 1.25, 10, ink), 0.78 * R);
      add(tube(0.33, 0.33, 0.3, 10, steel), 1.4 * R);
      add(tube(0.28, 0.28, 0.1, 10, steel), 0.5 * R);
      add(tube(0.2, 0.2, 0.02, 10, mat(INK)), 1.555 * R);
    },
  },
  bounce: {
    muzzle: { x: 1.72 },
    build: ({ R, ink, steel, add, tube }) => {
      add(rbox(1.2 * R, 0.28 * R, 0.28 * R, ink, 0.05 * R), 0.8 * R);
      add(tube(0.2, 0.2, 0.1, 8, steel), 1.34 * R);
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 * R, 1), mat('#7FE0B0', { rough: 0.25 }));
      ball.castShadow = true;
      add(ball, 1.5 * R);
    },
  },
  laser: {
    muzzle: { x: 2.27 },
    build: ({ R, ink, steel, add, tube }) => {
      add(rbox(1.9 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 1.15 * R);
      for (const x of [0.6, 1.1, 1.6]) add(tube(0.15, 0.15, 0.08, 8, steel), x * R);
      add(
        new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 * R, 1), mat('#FF5A5A', { emissive: '#B01818' })),
        2.12 * R,
      );
    },
  },
  // ここから近接（弾は撃たない。砲口は先端の位置）
  upper: {
    muzzle: { x: 1.5 },
    build: ({ R, ink, steel, add, tube }) => {
      add(rbox(0.9 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 0.6 * R);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.35 * R, 0.5 * R, 4), steel);
      tip.rotation.z = -Math.PI / 2;
      tip.castShadow = true;
      add(tip, 1.25 * R);
      add(tube(0.2, 0.2, 0.1, 8, steel), 0.98 * R);
    },
  },
  hammer: {
    muzzle: { x: 1.47 },
    build: ({ R, ink, steel, add }) => {
      add(rbox(1.1 * R, 0.18 * R, 0.18 * R, ink, 0.04 * R), 0.65 * R);
      add(rbox(0.42 * R, 0.5 * R, 0.84 * R, steel, 0.07 * R), 1.26 * R);
      for (const z of [-0.43, 0.43])
        add(rbox(0.3 * R, 0.38 * R, 0.04 * R, mat(METAL, { rough: 0.4 }), 0.01 * R), 1.26 * R, 0, z * R);
    },
  },
  gatling: {
    muzzle: { x: 1.4 },
    build: ({ R, ink, steel, add, tube }) => {
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + 0.78;
        add(tube(0.065, 0.065, 1.15, 6, ink), 0.82 * R, Math.sin(a) * 0.13 * R, Math.cos(a) * 0.13 * R);
      }
      add(tube(0.26, 0.26, 0.1, 10, steel), 1.2 * R);
      add(tube(0.26, 0.26, 0.1, 10, steel), 0.72 * R);
      add(tube(0.3, 0.3, 0.24, 10, steel), 0.38 * R);
    },
  },
  drill: {
    muzzle: { x: 1.6 },
    build: ({ R, ink, steel, add }) => {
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
    },
  },
  curve: {
    muzzle: { x: 1.57 },
    build: ({ R, ink, steel, add, tube }) => {
      add(rbox(1.1 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 0.75 * R);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22 * R, 0.07 * R, 5, 10),
        mat('#C9A8FF', { emissive: '#4A2A80' }),
      );
      ring.rotation.y = Math.PI / 2;
      add(ring, 1.35 * R);
      add(tube(0.14, 0.14, 0.08, 8, steel), 1.2 * R);
    },
  },
  bow: {
    muzzle: { x: 1.5 },
    build: ({ R, ink, steel, add }) => {
      add(rbox(1.3 * R, 0.12 * R, 0.12 * R, ink, 0.03 * R), 0.85 * R);
      // 弓の腕（左右に反った2枚の板）と弦
      for (const s of [-1, 1]) {
        const limb = rbox(0.12 * R, 0.12 * R, 0.5 * R, mat('#E8E4DA', { rough: 0.4 }), 0.03 * R);
        limb.rotation.y = s * 0.35;
        add(limb, 0.9 * R, 0, s * 0.24 * R);
      }
      add(box(0.02 * R, 0.02 * R, 0.88 * R, steel), 0.76 * R);
    },
  },
};
/** 表にない主武器（データだけ先に足したとき）の仮の形: 短い筒 */
const PLAIN_MAIN: MainLook = {
  muzzle: { x: 1.22 },
  build: ({ R, ink, steel, add, tube }) => {
    add(tube(0.09, 0.09, 1.0, 8, ink), 0.7 * R);
    add(tube(0.12, 0.12, 0.12, 8, steel), 1.16 * R);
  },
};

/** 主武器の砲口（砲身から見た位置）。口が2つある武器は2つ返す */
export function muzzlesOf(main: string, R: number): THREE.Vector3[] {
  const m = (MAIN_LOOKS[main] ?? PLAIN_MAIN).muzzle;
  return (m.z ?? [0]).map((z) => new THREE.Vector3(m.x * R, 0, z * R));
}

/** 主武器の砲身（+x が砲口）。形は MAIN_LOOKS の表から */
export function barrelFor(main: string, R: number): THREE.Group {
  const g = new THREE.Group();
  const add = <T extends THREE.Object3D>(m: T, x: number, y = 0, z = 0): T => (m.position.set(x, y, z), g.add(m), m);
  const tube = (r1: number, r2: number, len: number, seg: number, m: THREE.Material) => {
    const c = cyl(r1 * R, r2 * R, len * R, seg, m);
    c.rotation.z = -Math.PI / 2;
    return c;
  };
  // 付け根の箱（砲塔とのつなぎ目）は全武器で共通
  add(rbox(0.34 * R, 0.3 * R, 0.5 * R, mat(METAL, { rough: 0.5 }), 0.06 * R), 0.3 * R);
  (MAIN_LOOKS[main] ?? PLAIN_MAIN).build({ R, ink: mat(INK, { rough: 0.6 }), steel: chrome(), add, tube, g });
  return g;
}

/** 背負い物の形の仲間: 発射筒・玉・糸巻き・缶・小箱 */
export type PackFamily = 'tubes' | 'ball' | 'spool' | 'can' | 'box';

/**
 * サブ武器・装置（背負い物）の見た目の表（data の parts.json の sub・device と同じ名前）。
 * 色で種類を、形の仲間で働きを見分ける。足すときはここに1行足す
 * （弾を撃つ物は発射筒、置く・投げる爆弾は玉、網や綱は糸巻き、まく・置く装置は缶、そのほかは小箱）
 */
export const PACK_LOOKS: Record<string, { family: PackFamily; color: string }> = {
  bomb: { family: 'ball', color: METAL },
  cluster: { family: 'ball', color: '#FFE08A' },
  rockets: { family: 'tubes', color: '#FF7A6B' },
  sticky: { family: 'ball', color: '#7FE0B0' },
  swap: { family: 'box', color: '#7FE0B0' },
  hack: { family: 'box', color: '#9CFF6B' },
  decoy: { family: 'can', color: '#F3F1EA' },
  spring: { family: 'spool', color: '#FFC845' },
  net2: { family: 'spool', color: '#E8E4DA' },
  lowmissile: { family: 'tubes', color: '#FF7A6B' },
  superball: { family: 'tubes', color: '#F2C14E' },
  rocketpod: { family: 'tubes', color: '#FF7A6B' },
  bigmine: { family: 'ball', color: METAL },
  net: { family: 'spool', color: '#E8E4DA' },
  missile: { family: 'tubes', color: '#FF7A6B' },
  wire: { family: 'spool', color: '#F3F1EA' },
  aa: { family: 'tubes', color: '#B8F0FF' },
  shime: { family: 'box', color: GLOW },
  sky: { family: 'tubes', color: '#FF5A5A' },
  mine: { family: 'ball', color: INK },
  chaff: { family: 'can', color: '#C9CDD9' },
  magnet: { family: 'can', color: '#6BA8FF' },
  turret: { family: 'box', color: METAL },
};

/** サブ・装置は車体の後ろに小さな背負い物として載せる。色は今までどおり、形は仲間ごと。なければ null */
export function backPack(key: string, R: number): THREE.Group | null {
  const look = PACK_LOOKS[key];
  if (!look) return null;
  const g = new THREE.Group();
  const col = mat(look.color, { rough: 0.4 });
  const tray = rbox(0.5 * R, 0.1 * R, 0.5 * R, mat(METAL, { rough: 0.5 }), 0.03 * R);
  tray.position.y = 0.05 * R;
  g.add(tray);
  if (look.family === 'tubes') {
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
  } else if (look.family === 'ball') {
    // 玉: 台に載った丸い弾と、上の金具
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(0.2 * R, 1), col);
    b.position.y = 0.28 * R;
    b.castShadow = true;
    g.add(b);
    const cap = cyl(0.06 * R, 0.06 * R, 0.08 * R, 6, chrome());
    cap.position.y = 0.5 * R;
    g.add(cap);
  } else if (look.family === 'spool') {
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
  } else if (look.family === 'can') {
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

/** 防御の見た目の仲間: なし・構えで前に出す板（盾・反射板）・車体の左右に張る追加装甲 */
export type DefenseFamily = 'none' | 'guard' | 'armor';

/**
 * 防御の見た目の表（data の parts.json の defense と同じ名前）。足すときはここに1行足す。
 * guard の板の形は guardPlate、armor の板は vehicle.ts
 */
export const DEFENSE_LOOKS: Record<string, DefenseFamily> = {
  none: 'none',
  shield: 'guard',
  reflector: 'guard',
  armor: 'armor',
};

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
