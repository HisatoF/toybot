/**
 * 対戦場（床・壁・障害物）と光。子ども部屋の木の机に広げたプレイマットの上で遊んでいる見た目にする。
 * 場の外の机・柵は動かないので、同じ形はまとめて1回で描く（描画回数を抑える、ADR-095）。
 */
import * as THREE from 'three';
import type { Belt, Stage } from '@toybot/types';
import { ARENA, cyl, mat, mergeStatic, rbox } from './look';

/** 部屋の空気の色（背景と霧）。机の端は霧に溶かして見せない */
export const ROOM = '#E8DCC6';
/** 柵の積み木の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
const BLOCKS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];

/** ステージごとの見た目。広場=プレイマットと積み木、庭=芝のマットと植え込み・白い柵、通路=青いマットと積み木の列 */
interface Theme {
  mat: string;
  print: string;
  garden: boolean;
}
const THEMES: Record<string, Theme> = {
  open: { mat: '#4E9E7E', print: '#F4EEDC', garden: false },
  blocks: { mat: '#6FAE5C', print: '#E9F2D8', garden: true },
  corridor: { mat: '#4F7FB8', print: '#EEF2FA', garden: false },
  factory: { mat: '#8C939E', print: '#F4EEDC', garden: false },
};

export function buildArena(stage: Stage, key = 'open'): THREE.Group {
  const g = new THREE.Group();
  const half = ARENA / 2;
  const th = THEMES[key] ?? THEMES.open;

  // 木の机（板の継ぎ目つき）
  const table = new THREE.Mesh(new THREE.PlaneGeometry(ARENA * 5, ARENA * 5), mat('#C9A27C', { rough: 0.7 }));
  table.rotation.x = -Math.PI / 2;
  table.position.y = -6;
  table.receiveShadow = true;
  g.add(table);
  const seams: number[] = [];
  for (let z = -ARENA * 2.5; z <= ARENA * 2.5; z += 90) seams.push(-ARENA * 2.5, -5.8, z, ARENA * 2.5, -5.8, z);
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.Float32BufferAttribute(seams, 3));
  g.add(
    new THREE.LineSegments(sg, new THREE.LineBasicMaterial({ color: '#8A6444', transparent: true, opacity: 0.45 })),
  );

  // プレイマット（少し厚みのある布）
  const mat0 = rbox(ARENA + 40, 4, ARENA + 40, mat(th.mat, { rough: 0.9 }), 1.5);
  mat0.position.y = -4;
  mat0.castShadow = false;
  mat0.receiveShadow = true;
  g.add(mat0);

  // マットの印刷: マス目・外枠・真ん中の円
  const lines: number[] = [];
  const seg = (x1: number, z1: number, x2: number, z2: number) => lines.push(x1, 0.2, z1, x2, 0.2, z2);
  for (let v = 60; v < ARENA; v += 60) {
    seg(v - half, -half, v - half, half);
    seg(-half, v - half, half, v - half);
  }
  const lg = new THREE.BufferGeometry();
  lg.setAttribute('position', new THREE.Float32BufferAttribute(lines, 3));
  g.add(new THREE.LineSegments(lg, new THREE.LineBasicMaterial({ color: '#FFFFFF', transparent: true, opacity: 0.1 })));
  const ink = new THREE.MeshBasicMaterial({ color: th.print, transparent: true, opacity: 0.55 });
  const frame = new THREE.Mesh(new THREE.RingGeometry(half * 1.385, half * 1.41, 4, 1, Math.PI / 4), ink);
  frame.rotation.x = -Math.PI / 2;
  frame.position.y = 0.25;
  g.add(frame);
  // 真ん中の円は、真ん中に障害物があるステージでは描かない
  if (!stage.obs.some(([x, y, r]) => Math.hypot(x - half, y - half) < r + 60)) {
    const circle = new THREE.Mesh(new THREE.RingGeometry(52, 58, 40), ink);
    circle.rotation.x = -Math.PI / 2;
    circle.position.y = 0.25;
    g.add(circle);
  }

  for (const b of stage.belts ?? []) g.add(belt(b));
  g.add(th.garden ? picketFence() : blockFence());
  if (th.garden) g.add(flowers(stage));
  for (const [x, y, r] of stage.obs) g.add(th.garden ? bush(x - half, y - half, r) : woodBlock(x - half, y - half, r));
  return mergeStatic(g);
}

/** 柵: 色とりどりの積み木を並べる（1回で描く） */
function blockFence(): THREE.InstancedMesh {
  const half = ARENA / 2;
  const unit = 40;
  const n = Math.ceil((ARENA + 24) / unit);
  const blockGeo = rbox(unit - 2, 16, 12, mat('#FFFFFF'), 2.5).geometry;
  const fence = new THREE.InstancedMesh(blockGeo, mat('#FFFFFF', { rough: 0.4 }), n * 4);
  fence.castShadow = true;
  fence.receiveShadow = true;
  const o = new THREE.Object3D();
  const color = new THREE.Color();
  let k = 0;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++) {
      const t = -((n - 1) * unit) / 2 + i * unit;
      const edge = half + 8;
      o.position.set(side < 2 ? t : (side === 2 ? -1 : 1) * edge, 2, side < 2 ? (side === 0 ? -1 : 1) * edge : t);
      o.rotation.y = side < 2 ? 0 : Math.PI / 2;
      o.updateMatrix();
      fence.setMatrixAt(k, o.matrix);
      fence.setColorAt(k, color.set(BLOCKS[(i + side * 2) % BLOCKS.length]));
      k++;
    }
  return fence;
}

/** 障害物（広場）: 積み木の円柱（木目の色＋上面の面取り＋色の帯） */
function woodBlock(x: number, z: number, r: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const h = Math.max(22, r * 0.7);
  const c = cyl(r, r, h - 3, 14, mat('#C98F55', { rough: 0.6 }));
  c.position.y = (h - 3) / 2;
  c.receiveShadow = true;
  g.add(c);
  const t = cyl(r * 0.9, r, 3, 14, mat('#EBCB95', { rough: 0.6 }));
  t.position.y = h - 1.5;
  t.receiveShadow = true;
  g.add(t);
  const band = cyl(r + 0.6, r + 0.6, Math.min(7, h * 0.2), 14, mat(BLOCKS[Math.round(x + z) % BLOCKS.length]));
  band.position.y = h * 0.55;
  band.castShadow = false;
  g.add(band);
  return g;
}

/** 障害物（庭）: 植木鉢の植え込み。鉢の縁が当たりの円と同じ大きさ */
function bush(x: number, z: number, r: number): THREE.Group {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  const pot = cyl(r, r * 0.86, r * 0.42, 12, mat('#C8643C', { rough: 0.7 }));
  pot.position.y = r * 0.21;
  pot.receiveShadow = true;
  g.add(pot);
  const rim = cyl(r * 1.04, r * 1.04, r * 0.1, 12, mat('#D97A4E', { rough: 0.7 }));
  rim.position.y = r * 0.42;
  g.add(rim);
  // 葉: 低い多面体を3つ重ねる（上から見て丸く、高さは低めに抑えて車体を隠さない）
  const leaf = mat('#3F8F4A', { rough: 0.8 });
  const leaf2 = mat('#57A85A', { rough: 0.8 });
  const parts: [number, number, number, number, THREE.Material][] = [
    [0, 0.62, 0, 0.82, leaf],
    [-0.35, 0.7, 0.2, 0.5, leaf2],
    [0.3, 0.74, -0.25, 0.48, leaf2],
  ];
  for (const [px, py, pz, s, m] of parts) {
    const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * s, 0), m);
    b.scale.y = 0.6;
    b.position.set(px * r, py * r, pz * r);
    b.castShadow = true;
    g.add(b);
  }
  return g;
}

/** 柵（庭）: 白い板の柵（1回で描く） */
function picketFence(): THREE.InstancedMesh {
  const half = ARENA / 2;
  const gap = 16;
  const n = Math.ceil((ARENA + 24) / gap);
  const geo = rbox(9, 22, 3, mat('#FFFFFF'), 1.2).geometry;
  const fence = new THREE.InstancedMesh(geo, mat('#F6F1E4', { rough: 0.5 }), n * 4 + 8);
  fence.castShadow = true;
  const o = new THREE.Object3D();
  let k = 0;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++) {
      const t = -((n - 1) * gap) / 2 + i * gap;
      const edge = half + 8;
      o.position.set(side < 2 ? t : (side === 2 ? -1 : 1) * edge, 5, side < 2 ? (side === 0 ? -1 : 1) * edge : t);
      o.rotation.y = side < 2 ? 0 : Math.PI / 2;
      o.updateMatrix();
      fence.setMatrixAt(k++, o.matrix);
    }
  // 横木（各辺に1本ずつ、細長い板を置く）
  for (let side = 0; side < 4; side++) {
    const edge = half + 9.5;
    o.position.set(side < 2 ? 0 : (side === 2 ? -1 : 1) * edge, 8, side < 2 ? (side === 0 ? -1 : 1) * edge : 0);
    o.rotation.y = side < 2 ? 0 : Math.PI / 2;
    o.scale.set((ARENA + 24) / 9, 0.18, 0.6);
    o.updateMatrix();
    fence.setMatrixAt(k++, o.matrix);
    o.scale.set(1, 1, 1);
  }
  fence.count = k;
  return fence;
}

/** 庭の小さな花（マットの上の飾り。障害物と柵の近くに散らす。1回で描く） */
function flowers(stage: Stage): THREE.InstancedMesh {
  const half = ARENA / 2;
  const spots: [number, number][] = [];
  // 決まった並び（乱数は使わない: 毎回同じ見た目）
  for (const [x, y, r] of stage.obs)
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + x * 0.01;
      spots.push([x - half + Math.cos(a) * (r + 10), y - half + Math.sin(a) * (r + 10)]);
    }
  for (let i = 0; i < 24; i++) {
    const t = -half + 20 + ((i * 97) % (ARENA - 40));
    spots.push(i % 2 ? [t, -half + 14 + (i % 3) * 4] : [-half + 14 + (i % 3) * 4, t]);
  }
  const colors = ['#F2A7C3', '#FFFFFF', '#E05A4F', '#B45CD6'];
  const m = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(2.6, 0), mat('#FFFFFF'), spots.length);
  const o = new THREE.Object3D();
  const c = new THREE.Color();
  spots.forEach(([x, z], i) => {
    o.position.set(x, 1.5, z);
    o.updateMatrix();
    m.setMatrixAt(i, o.matrix);
    m.setColorAt(i, c.set(colors[i % colors.length]));
  });
  return m;
}

/** 光: 空の明るさ＋上から斜めの日差し1つ（影はこれだけ。Deck の負荷を抑える） */
export function buildLights(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight('#FFF6E8', '#6A7F6E', 1.35));
  const sun = new THREE.DirectionalLight('#FFF1DA', 2.4);
  sun.position.set(-180, 420, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 3;
  const c = sun.shadow.camera;
  c.left = -360;
  c.right = 360;
  c.top = 360;
  c.bottom = -360;
  c.near = 50;
  c.far = 900;
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.6;
  g.add(sun);
  return g;
}

/** ベルトコンベア（ADR-112）: 黒いゴムの帯と、運ぶ向きの黄色い矢印。両端にローラー */
function belt([x, y, w, h, vx, vy]: Belt): THREE.Group {
  const half = ARENA / 2;
  const g = new THREE.Group();
  g.position.set(x + w / 2 - half, 0, y + h / 2 - half);
  const band = rbox(w, 2, h, mat('#2E323C', { rough: 0.85 }), 0.8);
  band.position.y = 0.6;
  band.receiveShadow = true;
  g.add(band);
  const along = Math.abs(vx) >= Math.abs(vy);
  const len = along ? w : h,
    span = along ? h : w;
  const ang = Math.atan2(vy, vx);
  const arrow = mat('#FFC845', { rough: 0.5 });
  for (let t = -len / 2 + 30; t <= len / 2 - 30; t += 48) {
    const c = new THREE.Group();
    c.position.set(along ? t : 0, 1.9, along ? 0 : t);
    c.rotation.y = -ang;
    for (const s of [-1, 1]) {
      const bar = rbox(span * 0.32, 0.6, 5, arrow, 0.2);
      bar.position.set(-span * 0.08, 0, s * span * 0.12);
      bar.rotation.y = s * 0.6;
      c.add(bar);
    }
    g.add(c);
  }
  for (const s of [-1, 1]) {
    const r = cyl(4, 4, span, 10, mat('#C9CDD9', { rough: 0.4 }));
    r.rotation[along ? 'x' : 'z'] = Math.PI / 2;
    r.position.set(along ? (s * len) / 2 : 0, 2, along ? 0 : (s * len) / 2);
    g.add(r);
  }
  return g;
}
