/**
 * マシン1台のローポリの形（ADR-055〜057、ADR-090）。
 * 形は大きさとパーツで決まり全員共通、塗り（色・模様・エンブレム）だけが自由。
 * 前が +x、上が +y。大きさは体の半径 R を単位にする。
 */
import * as THREE from 'three';
import type { Build, FrameSize } from '@toybot/types';
import { buggyDetails, heavyDetails } from './details';
import {
  DEFAULT_PAINT,
  GLASS,
  GLOW,
  INK,
  LAMP,
  METAL,
  box,
  chamfer,
  contactShadow,
  cyl,
  mat,
  ownMat,
  rbox,
} from './look';

/** 車輪の中心の色（明るい灰色で、黒いタイヤとの差で回転と形を読みやすく） */
const HUB = '#D5D8E2';

/** 動かす部品への手がかり */
export interface VehicleRig {
  root: THREE.Group;
  /** 跳ねる・傾く部分（足元の輪は含まない） */
  body: THREE.Group;
  /** 相手を向く砲塔 */
  turret: THREE.Group;
  /** 砲身（撃つと後ろへ下がる） */
  barrel: THREE.Group;
  /** 回る車輪（向きは z 軸） */
  wheels: THREE.Mesh[];
  /** 被弾・溜めで光らせる塗りの材質 */
  paint: THREE.MeshStandardMaterial;
  /** 構えで前に出す盾・反射板 */
  guardPart: THREE.Group | null;
  /** 足元の陣営の輪 */
  ring: THREE.Mesh;
  /** 体の半径 */
  R: number;
}

const BODY: Record<FrameSize, { len: number; wid: number; hgt: number; lift: number }> = {
  S: { len: 2.5, wid: 1.24, hgt: 0.45, lift: 0.35 },
  M: { len: 2.4, wid: 1.7, hgt: 0.7, lift: 0.32 },
  L: { len: 1.85, wid: 1.64, hgt: 0.8, lift: 0.3 },
};

function wheelSet(g: THREE.Group, frame: FrameSize, R: number, out: THREE.Mesh[]): void {
  const ink = mat(INK, { rough: 0.75 });
  const hub = mat(HUB, { rough: 0.35 });
  const xs = frame === 'S' ? [-0.8, 0.85] : [-0.75, 0, 0.75];
  const zr = frame === 'S' ? 0.78 : 0.95;
  for (const x of xs)
    for (const s of [-1, 1]) {
      // バギーは後ろの車輪を大きく（おもちゃのバギーらしい前傾の姿）
      const rad = frame === 'S' ? (x < 0 ? 0.38 : 0.3) * R : 0.27 * R;
      const w = cyl(rad, rad, 0.3 * R, 10, ink);
      w.rotation.x = Math.PI / 2;
      w.position.set(x * R, rad, s * zr * R);
      // 外側の面に明るい車輪の中心（回すと一緒に回る）
      const h = cyl(rad * 0.55, rad * 0.55, 0.04 * R, 6, hub);
      h.castShadow = false;
      h.position.y = s * 0.16 * R;
      w.add(h);
      g.add(w);
      out.push(w);
    }
}

function trackSet(g: THREE.Group, frame: FrameSize, R: number): void {
  const ink = mat(INK, { rough: 0.8 });
  const len = frame === 'L' ? 2.15 : 2.35;
  const zr = frame === 'L' ? 0.98 : frame === 'M' ? 0.95 : 0.78;
  for (const s of [-1, 1]) {
    const t = rbox(len * R, 0.42 * R, 0.34 * R, ink, 0.12 * R);
    t.position.set(frame === 'L' ? -0.05 * R : 0, 0.21 * R, s * zr * R);
    g.add(t);
    const cap = mat(METAL);
    for (const x of [-len / 2, len / 2]) {
      const c = cyl(0.21 * R, 0.21 * R, 0.36 * R, 6, cap);
      c.rotation.x = Math.PI / 2;
      c.position.set(x * R + (frame === 'L' ? -0.05 * R : 0), 0.21 * R, s * zr * R);
      g.add(c);
    }
  }
}

/** 主武器の砲身。種類で形を変える（試作の見た目と同じ区別） */
function barrelFor(main: string, R: number): THREE.Group {
  const g = new THREE.Group();
  const ink = mat(INK, { rough: 0.6 });
  const metal = mat(METAL);
  const add = (m: THREE.Mesh, x: number, y = 0, z = 0) => (m.position.set(x, y, z), g.add(m));
  if (main === 'blaster') {
    for (const z of [-0.19, 0.19]) add(box(1.05 * R, 0.16 * R, 0.16 * R, ink), 0.72 * R, 0, z * R);
  } else if (main === 'rifle') {
    add(box(1.75 * R, 0.16 * R, 0.16 * R, ink), 1.07 * R);
    add(box(0.28 * R, 0.3 * R, 0.3 * R, ink), 1.9 * R);
  } else if (main === 'scatter') {
    for (const a of [-0.3, 0, 0.3]) {
      const b = box(0.9 * R, 0.14 * R, 0.14 * R, ink);
      const p = new THREE.Group();
      p.rotation.y = a;
      b.position.x = 0.65 * R;
      p.add(b);
      g.add(p);
    }
  } else if (main === 'cannon') {
    const c = cyl(0.24 * R, 0.26 * R, 1.25 * R, 8, ink);
    c.rotation.z = Math.PI / 2;
    add(c, 0.78 * R);
    const m = cyl(0.32 * R, 0.32 * R, 0.3 * R, 8, metal);
    m.rotation.z = Math.PI / 2;
    add(m, 1.4 * R);
  } else if (main === 'bounce') {
    add(box(1.2 * R, 0.28 * R, 0.28 * R, ink), 0.8 * R);
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 * R, 0), mat('#7FE0B0')), 1.45 * R);
  } else if (main === 'laser') {
    add(box(1.9 * R, 0.2 * R, 0.2 * R, ink), 1.15 * R);
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 * R, 0), mat('#FF5A5A', { emissive: '#7A1010' })), 2.1 * R);
  } else if (main === 'upper') {
    add(box(0.9 * R, 0.2 * R, 0.2 * R, ink), 0.6 * R);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.35 * R, 0.5 * R, 4), metal);
    tip.rotation.z = -Math.PI / 2;
    add(tip, 1.25 * R);
  } else if (main === 'hammer') {
    add(box(1.1 * R, 0.18 * R, 0.18 * R, ink), 0.65 * R);
    add(box(0.42 * R, 0.5 * R, 0.84 * R, metal), 1.26 * R);
  } else if (main === 'gatling') {
    for (const z of [-0.14, 0.14]) {
      const c = cyl(0.1 * R, 0.1 * R, 1.15 * R, 6, ink);
      c.rotation.z = Math.PI / 2;
      add(c, 0.78 * R, 0, z * R);
    }
    const m = cyl(0.3 * R, 0.3 * R, 0.24 * R, 8, metal);
    m.rotation.z = Math.PI / 2;
    add(m, 0.35 * R);
  } else if (main === 'drill') {
    add(box(0.7 * R, 0.2 * R, 0.2 * R, ink), 0.5 * R);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.28 * R, 0.8 * R, 6), metal);
    tip.rotation.z = -Math.PI / 2;
    add(tip, 1.2 * R);
  } else if (main === 'curve') {
    add(box(1.1 * R, 0.2 * R, 0.2 * R, ink), 0.75 * R);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22 * R, 0.07 * R, 4, 8), mat('#C9A8FF'));
    ring.rotation.y = Math.PI / 2;
    add(ring, 1.35 * R);
  } else if (main === 'bow') {
    add(box(1.3 * R, 0.12 * R, 0.12 * R, ink), 0.85 * R);
    add(box(0.14 * R, 0.14 * R, 0.9 * R, mat('#E8E4DA')), 0.95 * R);
  } else {
    add(box(1.0 * R, 0.18 * R, 0.18 * R, ink), 0.7 * R);
  }
  return g;
}

/** サブ武器・装置は車体の後ろに小さな箱として載せる（見分けがつけばよい） */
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

/** 模様を車体の上面に載せる。帯・格子・水玉・ほのおを、ローポリでも見分けがつく形で */
function pattern(top: THREE.Group, pat: string, c2: string, len: number, wid: number): void {
  const m = mat(c2);
  const strip = (x: number, z: number, w: number, d: number) => {
    const s = box(w, 0.6, d, m);
    s.castShadow = false;
    s.position.set(x, 0, z);
    top.add(s);
  };
  if (pat === 'stripe') {
    strip(0, -wid * 0.12, len * 0.96, wid * 0.1);
    strip(0, wid * 0.12, len * 0.96, wid * 0.1);
  } else if (pat === 'check') {
    const n = 4,
      sx = (len * 0.9) / n,
      sz = (wid * 0.9) / 3;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++)
        if ((i + j) % 2) strip(-len * 0.45 + sx * (i + 0.5), -wid * 0.45 + sz * (j + 0.5), sx, sz);
  } else if (pat === 'dots') {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const d = cyl(wid * 0.1, wid * 0.1, 0.6, 6, m);
        d.castShadow = false;
        d.position.set(-len * 0.3 + i * len * 0.3, 0, (j - 0.5) * wid * 0.45 + (i % 2) * wid * 0.1);
        top.add(d);
      }
  } else if (pat === 'flame') {
    for (let k = 0; k < 3; k++) {
      const f = new THREE.Mesh(new THREE.ConeGeometry(wid * 0.14, len * 0.45, 3), m);
      f.rotation.z = Math.PI / 2;
      f.position.set(len * 0.18, 0, (k - 1) * wid * 0.28);
      top.add(f);
    }
  }
}

export function buildVehicle(b: Build, R: number, sideColor: string): VehicleRig {
  const p = b.paint ?? DEFAULT_PAINT;
  const spec = BODY[b.frame];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const wheels: THREE.Mesh[] = [];
  const paint = ownMat(p.c1);

  // 足元の陣営の輪（ADR-055: 陣営は塗りではなく輪で示す）
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(R * 1.55, R * 1.8, 24),
    new THREE.MeshBasicMaterial({ color: sideColor, transparent: true, opacity: 0.9 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.6;
  root.add(ring);
  // 接地の影
  const shadow = contactShadow(R * 1.7);
  shadow.position.y = 0.3;
  root.add(shadow);

  // 足回り
  const tracked = b.legs === 'treads' || (b.frame === 'L' && b.legs !== 'hover');
  if (b.legs === 'hover') {
    const skirt = cyl(R * 1.35, R * 1.45, 0.3 * R, 10, mat(METAL));
    skirt.position.y = 0.2 * R;
    body.add(skirt);
    const air = cyl(R * 1.4, R * 1.4, 0.06 * R, 10, mat('#8FD3E8', { emissive: '#2A6A80' }));
    air.position.y = 0.04 * R;
    body.add(air);
  } else if (tracked) trackSet(body, b.frame, R);
  else wheelSet(body, b.frame, R, wheels);
  if (b.legs === 'booster')
    for (const z of [-0.35, 0.35]) {
      const t = cyl(0.17 * R, 0.13 * R, 0.4 * R, 6, mat(METAL));
      t.rotation.z = Math.PI / 2;
      t.position.set(-spec.len * 0.5 * R - 0.1 * R, (spec.lift + 0.25) * R, z * R);
      body.add(t);
    }

  // 車体（塗り）
  const L = spec.len * R,
    W = spec.wid * R,
    H = spec.hgt * R,
    y0 = spec.lift * R;
  let hull: THREE.Mesh;
  if (b.frame === 'S') {
    // バギー: 前が低いくさび形
    const shape = new THREE.Shape();
    shape.moveTo(-L / 2, 0);
    shape.lineTo(L / 2, 0);
    shape.lineTo(L / 2, H * 0.45);
    shape.lineTo(L * 0.1, H);
    shape.lineTo(-L / 2, H);
    shape.closePath();
    hull = chamfer(shape, W, paint, 0.06 * R);
  } else if (b.frame === 'M') {
    // 装甲車: 前が斜めに落ちる箱。後ろも少し落として、おもちゃらしい丸みを出す
    const shape = new THREE.Shape();
    shape.moveTo(-L / 2, 0);
    shape.lineTo(L / 2, 0);
    shape.lineTo(L / 2, H * 0.5);
    shape.lineTo(L / 2 - 0.38 * R, H);
    shape.lineTo(-L / 2 + 0.12 * R, H);
    shape.lineTo(-L / 2, H * 0.78);
    shape.closePath();
    hull = chamfer(shape, W, paint, 0.07 * R);
  } else {
    hull = rbox(L, H, W, paint, 0.12 * R);
    hull.geometry.translate(0, H / 2, 0);
  }
  hull.position.set(b.frame === 'L' ? -0.12 * R : 0, y0, 0);
  body.add(hull);
  if (b.defense === 'armor')
    for (const s of [-1, 1]) {
      const plate = rbox(L * 0.8, H * 0.6, 0.14 * R, mat('#8A91AD'), 0.05 * R);
      plate.position.set(0, y0 + H * 0.45, s * (W / 2 + 0.06 * R));
      body.add(plate);
    }
  else if (b.frame !== 'S')
    // 側面の帯（2色目）。横から見ても塗りの組み合わせが分かる
    for (const s of [-1, 1]) {
      const skirt = rbox(L * 0.82, H * 0.22, 0.08 * R, mat(p.c2), 0.03 * R);
      skirt.position.set(hull.position.x - 0.04 * R, y0 + H * 0.3, s * (W / 2 + 0.02 * R));
      body.add(skirt);
    }

  // 模様（上面）
  const top = new THREE.Group();
  top.position.set(hull.position.x, y0 + H + 0.3, 0);
  pattern(top, p.pat, p.c2, L, W);
  body.add(top);

  // 運転席・ライト
  const glass = mat(GLASS, { rough: 0.2 });
  if (b.frame === 'S') {
    const g = box(0.3 * R, 0.4 * R, 0.76 * R, glass);
    g.position.set(0.3 * R, y0 + H + 0.1 * R, 0);
    body.add(g);
  } else if (b.frame === 'M') {
    // 斜めの前面にのぞき窓
    const g = rbox(0.08 * R, 0.3 * R, 1.0 * R, glass, 0.03 * R);
    g.position.set(L / 2 - 0.19 * R, y0 + H * 0.76, 0);
    g.rotation.z = Math.atan2(0.38 * R, H * 0.5);
    body.add(g);
  } else {
    const cab = rbox(0.7 * R, 0.7 * R, 1.1 * R, mat(METAL), 0.08 * R);
    cab.position.set(-0.65 * R, y0 + H + 0.35 * R, 0);
    body.add(cab);
    const g = box(0.72 * R, 0.3 * R, 0.8 * R, glass);
    g.position.set(-0.65 * R, y0 + H + 0.45 * R, 0);
    body.add(g);
    // 排土板
    const blade = rbox(0.22 * R, 0.8 * R, 2.4 * R, mat(METAL), 0.06 * R);
    blade.position.set(1.1 * R, 0.45 * R, 0);
    blade.rotation.z = -0.15;
    body.add(blade);
  }
  const lampX = b.frame === 'L' ? 0.72 * R : b.frame === 'M' ? L / 2 + 0.02 * R : L / 2 - 0.05 * R;
  for (const s of [-1, 1]) {
    const l = cyl(0.11 * R, 0.11 * R, 0.1 * R, 6, mat(LAMP, { emissive: '#8A7A30' }));
    l.rotation.z = Math.PI / 2;
    l.position.set(lampX, y0 + H * 0.4, s * 0.42 * R);
    body.add(l);
  }

  // 大きさごとの飾り
  const size = { L, W, H, y0, R, x0: hull.position.x, c2: p.c2 };
  if (b.frame === 'S') buggyDetails(body, size);
  else if (b.frame === 'L') heavyDetails(body, size, tracked);

  // サブ・装置（後ろ）
  let back = 0;
  for (const key of [b.sub, b.device]) {
    const c = BACK_COLOR[key];
    if (!c) continue;
    const k = rbox(0.5 * R, 0.35 * R, 0.5 * R, mat(c), 0.07 * R);
    k.position.set(-L / 2 + 0.35 * R, y0 + H + 0.18 * R, (back ? 0.35 : -0.35) * R);
    body.add(k);
    back++;
  }

  // エンブレム（上面の小さな印）
  if (p.em !== 'none') {
    const e =
      p.em === 'star'
        ? new THREE.Mesh(new THREE.CylinderGeometry(0.28 * R, 0.28 * R, 0.08 * R, 5), mat(p.c2))
        : p.em === 'heart' || p.em === 'ring'
          ? new THREE.Mesh(new THREE.TorusGeometry(0.2 * R, 0.07 * R, 4, 8), mat(p.c2))
          : new THREE.Mesh(new THREE.OctahedronGeometry(0.22 * R, 0), mat(p.c2));
    if (p.em === 'heart' || p.em === 'ring') e.rotation.x = Math.PI / 2;
    e.position.set(b.frame === 'M' ? -0.6 * R : b.frame === 'L' ? 0.2 * R : -0.65 * R, y0 + H + 0.08 * R, 0.45 * R);
    body.add(e);
  }

  // アンテナ（先に2色目の玉）。おもちゃらしさと、小さくても向きが分かる目印
  if (b.frame !== 'S') {
    const ax = b.frame === 'L' ? -0.85 * R : -L / 2 + 0.28 * R;
    const ay = b.frame === 'L' ? y0 + H + 0.7 * R : y0 + H;
    const rod = cyl(0.03 * R, 0.03 * R, 0.8 * R, 4, mat(INK));
    rod.position.set(ax, ay + 0.4 * R, -0.5 * R);
    body.add(rod);
    const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09 * R, 0), mat(p.c2));
    tip.position.set(ax, ay + 0.82 * R, -0.5 * R);
    body.add(tip);
  }

  // 砲塔と主武器（相手を向く）
  const turret = new THREE.Group();
  turret.position.set(b.frame === 'S' ? -0.05 * R : b.frame === 'L' ? 0.05 * R : 0, y0 + H, 0);
  const dome = cyl(0.4 * R, 0.47 * R, 0.3 * R, 10, paint);
  dome.position.y = 0.15 * R;
  turret.add(dome);
  const cap = cyl(0.16 * R, 0.16 * R, 0.06 * R, 8, mat(p.c2));
  cap.position.y = 0.32 * R;
  turret.add(cap);
  const barrel = barrelFor(b.main, R);
  barrel.position.y = 0.18 * R;
  turret.add(barrel);
  body.add(turret);

  // 構えの盾・反射板（構えると前に出る）
  let guardPart: THREE.Group | null = null;
  if (b.defense === 'shield' || b.defense === 'reflector') {
    guardPart = new THREE.Group();
    const m = b.defense === 'shield' ? mat('#C9C3FF', { emissive: '#2A2260' }) : mat('#DDE6F0', { rough: 0.15 });
    const part = b.defense === 'shield' ? cyl(0.7 * R, 0.7 * R, 0.12 * R, 12, m) : box(0.14 * R, 0.9 * R, 1.4 * R, m);
    if (b.defense === 'shield') part.rotation.z = Math.PI / 2;
    guardPart.add(part);
    // 構えていない間は横に畳んでおく（構えると前に出る。view.ts）
    guardPart.position.set(0.1 * R, y0 + H * 0.6, 0.85 * R);
    guardPart.rotation.y = Math.PI / 2;
    guardPart.scale.setScalar(0.6);
    body.add(guardPart);
  }

  return { root, body, turret, barrel, wheels, paint, guardPart, ring, R };
}

/** 被弾の白・溜めの黄を塗りに重ねる。0 なら元の色 */
const white = new THREE.Color('#FFFFFF'),
  glow = new THREE.Color(GLOW);
export function lightUp(rig: VehicleRig, flash: number, wind: number): void {
  rig.paint.emissive.setRGB(0, 0, 0);
  if (wind > 0) rig.paint.emissive.lerp(glow, wind * 0.75);
  if (flash > 0) rig.paint.emissive.lerp(white, flash * 0.8);
}
