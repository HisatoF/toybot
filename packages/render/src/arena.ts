/**
 * 対戦場（床・壁・障害物）と光。子ども部屋の木の机に広げたプレイマットの上で遊んでいる見た目にする。
 * 机・マット・柵・障害物・机の上の小物は動かないので、まとめて焼き込む（描画回数を抑える、ADR-095）。
 *
 * 見た目の作り:
 * - 机は木目の絵（tex.ts）、マットはステージごとの柄の印刷（mat-print.ts）。どちらも起動時に描く
 * - マットのまわりに机の上の小物（room.ts）。場のまわりは薄い陰で少し暗くして、目を場へ集める
 */
import * as THREE from 'three';
import type { Belt, Stage } from '@toybot/types';
import { ARENA, bake, cyl, mat, rbox } from './look';
import { THEMES, matTex } from './mat-print';
import { DESK_Y, buildRoom } from './room';
import { shadeTex, woodTex } from './tex';

/** 部屋の空気の色（背景と霧）。机の端は霧に溶かして見せない */
export const ROOM = '#E8DCC6';
/** 柵の積み木の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
const BLOCKS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];

export function buildArena(stage: Stage, key = 'open'): THREE.Group {
  const g = new THREE.Group();
  const half = ARENA / 2;
  const th = THEMES[key] ?? THEMES.open;

  // 木の机（板を並べた天板）
  const wood = woodTex().clone();
  wood.needsUpdate = true;
  wood.repeat.set((ARENA * 5) / 960, (ARENA * 5) / 960);
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA * 5, ARENA * 5),
    new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, metalness: 0 }),
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = DESK_Y;
  table.receiveShadow = true;
  g.add(table);
  // 場のまわりの陰
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA * 5, ARENA * 5),
    new THREE.MeshBasicMaterial({ map: shadeTex(), transparent: true, depthWrite: false }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = DESK_Y + 0.15;
  shade.renderOrder = -2;
  g.add(shade);

  // プレイマット（少し厚みのある布）と、上の面の印刷
  const cloth = rbox(ARENA + 40, 4, ARENA + 40, mat(th.deep, { rough: 0.9 }), 1.5);
  cloth.position.y = -3;
  cloth.castShadow = false;
  cloth.receiveShadow = true;
  g.add(cloth);
  const print = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA + 38, ARENA + 38),
    new THREE.MeshStandardMaterial({ map: matTex(key, stage), roughness: 0.92, metalness: 0 }),
  );
  print.rotation.x = -Math.PI / 2;
  print.position.y = -0.4;
  print.receiveShadow = true;
  g.add(print);

  for (const b of stage.belts ?? []) g.add(belt(b));
  g.add(th.garden ? picketFence() : blockFence());
  if (th.garden) g.add(flowers(stage));
  for (const [x, y, r] of stage.obs) g.add(th.garden ? bush(x - half, y - half, r) : woodBlock(x - half, y - half, r));
  g.add(buildRoom());
  return bake(g);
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
  // 上の面の年輪（木の積み木らしさ。高さはほぼないので車体を隠さない）
  for (const k of [0.62, 0.3]) {
    const ringTop = cyl(r * k, r * k, 0.5, 14, mat(k > 0.5 ? '#DDB57C' : '#EBCB95', { rough: 0.6 }));
    ringTop.position.y = h + 0.2 + (k > 0.5 ? 0 : 0.3);
    ringTop.castShadow = false;
    g.add(ringTop);
  }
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

/**
 * 光: 空の明るさ＋上から斜めの日差し1つ（影はこれだけ。Deck の負荷を抑える）。
 * 日差しの反対側から窓の青白い光を弱く当てて、影の側の面にも形が出るようにする（影は落とさない）
 */
export function buildLights(): THREE.Group {
  const g = new THREE.Group();
  g.add(new THREE.HemisphereLight('#FFF6E8', '#6A7F6E', 1.2));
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
  const fill = new THREE.DirectionalLight('#C4DAFF', 0.55);
  fill.position.set(260, 190, -220);
  g.add(fill);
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
