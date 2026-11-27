/**
 * 対戦場（床・壁・障害物）と光。子ども部屋の木の机に広げたプレイマットの上で遊んでいる見た目にする。
 * 机・マット・柵・障害物・机の上の小物は動かないので、まとめて焼き込む（描画回数を抑える、ADR-095）。
 *
 * 見た目の作り:
 * - 机は木目の絵（tex.ts）、マットはステージごとの柄の印刷（mat-print.ts）。どちらも起動時に描く
 * - マットのまわりに机の上の小物（room.ts）。場のまわりは薄い陰で少し暗くして、目を場へ集める
 *
 * 軽くする工夫（見た目は変えない）:
 * - 作った対戦場はステージごとにひな形として覚え、同じステージの試合では形・材質・絵を使い回す（直近 2 つ）
 * - 動かない物なので、位置の計算は作るときに1度だけ（毎フレームたどらない）
 * - 影を受けない形は頂点を共有する（look.ts の bake の lean）
 */
import * as THREE from 'three';
import type { Stage } from '@toybot/types';
import { buildBelt } from './belt';
import { ARENA, bake, cyl, mat, rbox } from './look';
import { THEMES, matTex } from './mat-print';
import { DESK_Y, buildRoom } from './room';
import { FALL_DROP, debugView } from './fall';
import { shadeTex, woodTex } from './tex';

/** 部屋の空気の色（背景と霧）。机の端は霧に溶かして見せない */
export const ROOM = '#E8DCC6';
/** 柵の積み木の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
const BLOCKS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];

/** 対戦場。tick は再生の時刻（秒）で動く物（動く床の帯）を進める */
export interface Arena {
  group: THREE.Group;
  tick: (t: number) => void;
}

/** ひな形（ステージごとに1つ作って覚える）。print はマットの絵（ひな形を捨てるときに一緒に捨てる） */
interface Template extends Arena {
  print: THREE.Texture;
}
const made = new Map<string, Template>();
/** 覚えておくひな形の数（マットの絵が大きいので、直近の分だけ） */
const KEEP = 2;

/**
 * 対戦場を作る。同じステージなら、覚えてあるひな形の写しを返す（形・材質・絵は共有、置き場所だけ新しく作る）。
 * 写しは画面（BattleView）ごとに要る（1つの物は1つの場面にしか置けない）
 */
export function buildArena(stage: Stage, key = 'open'): Arena {
  const id = `${key}|${JSON.stringify(stage)}|${debugView.rim}`;
  let base = made.get(id);
  if (base) made.delete(id);
  else base = assemble(stage, key);
  made.set(id, base);
  // 古いひな形を捨てる（形とマットの絵の GPU のメモリを返す）
  for (const [old, t] of made) {
    if (made.size <= KEEP) break;
    made.delete(old);
    t.group.traverse((o) => (o as THREE.Mesh).geometry?.dispose());
    t.print.dispose();
  }
  const group = base.group.clone(true);
  // 動かないので、位置は今ここで確定して、毎フレームの計算から外す
  group.updateMatrixWorld(true);
  group.matrixWorldAutoUpdate = false;
  return { group, tick: base.tick };
}

function assemble(stage: Stage, key: string): Template {
  const g = new THREE.Group();
  const half = ARENA / 2;
  const th = THEMES[key] ?? THEMES.open;
  let printTex: THREE.Texture;
  // 場外のあるステージ: 場は箱のふた。箱の高さだけ机（と机の上の物）を下げ、柵は置かない
  const drop = stage.fall ? FALL_DROP : 0;

  // 木の机（板を並べた天板）
  const wood = woodTex().clone();
  wood.needsUpdate = true;
  wood.repeat.set((ARENA * 5) / 960, (ARENA * 5) / 960);
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA * 5, ARENA * 5),
    new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, metalness: 0 }),
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = DESK_Y - drop;
  table.receiveShadow = true;
  g.add(table);
  // 場のまわりの陰
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA * 5, ARENA * 5),
    new THREE.MeshBasicMaterial({ map: shadeTex(), transparent: true, depthWrite: false }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = DESK_Y + 0.15 - drop;
  shade.renderOrder = -2;
  g.add(shade);

  // プレイマット（少し厚みのある布）と、上の面の印刷
  const cloth = rbox(ARENA + 40, 4 + drop, ARENA + 40, mat(th.deep, { rough: 0.9 }), 1.5);
  cloth.position.y = -3 - drop / 2;
  cloth.castShadow = false;
  cloth.receiveShadow = true;
  g.add(cloth);
  const print = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA + 38, ARENA + 38),
    new THREE.MeshStandardMaterial({ map: (printTex = matTex(key, stage)), roughness: 0.92, metalness: 0 }),
  );
  print.rotation.x = -Math.PI / 2;
  print.position.y = -0.4;
  print.receiveShadow = true;
  g.add(print);

  const belts = (stage.belts ?? []).map(buildBelt);
  for (const b of belts) g.add(b.group);
  if (!stage.fall) {
    g.add(th.garden ? picketFence() : blockFence());
    g.add(cornerPosts(th.garden));
  } else g.add(guardRails(stage.rails ?? []));
  if (th.garden) g.add(flowers(stage));
  for (const [x, y, r] of stage.obs) g.add(th.garden ? bush(x - half, y - half, r) : woodBlock(x - half, y - half, r));
  const room = buildRoom();
  room.position.y = -drop;
  g.add(room);
  const group = bake(g, [], undefined, true);
  // 動かない物: 位置を確定し、ひな形の形と材質は使い回す印を付ける（試合を読み直しても捨てない）
  group.traverse((o) => {
    o.updateMatrix();
    o.matrixAutoUpdate = false;
    const m = o as THREE.Mesh;
    if (!m.geometry) return;
    m.geometry.userData.shared = true;
    for (const mt of Array.isArray(m.material) ? m.material : [m.material]) mt.userData.shared = true;
  });
  return { group, tick: (t) => belts.forEach((b) => b.tick(t)), print: printTex! };
}

/** 柵の位置（場の端から少し外）と、四隅の柱の太さ。辺の柵は柱の間だけに並べて、四隅で重ならないようにする */
const EDGE = ARENA / 2 + 8;
const POST = 16;

/** 四隅の柱: 積み木を立てた塔（色は柵の積み木と同じ並び）。庭は白い角柱 */
function cornerPosts(garden: boolean): THREE.Group {
  const g = new THREE.Group();
  [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ].forEach(([sx, sz], k) => {
    if (garden) {
      const post = rbox(8, 30, 8, mat('#F6F1E4', { rough: 0.5 }), 1.6);
      post.position.set(sx * EDGE, 9, sz * EDGE);
      g.add(post);
      const cap = cyl(0.1, 6.4, 5, 4, mat('#F6F1E4', { rough: 0.5 }));
      cap.rotation.y = Math.PI / 4;
      cap.position.set(sx * EDGE, 26.5, sz * EDGE);
      g.add(cap);
    } else {
      const post = rbox(POST, 24, POST, mat(BLOCKS[(k * 2 + 1) % BLOCKS.length], { rough: 0.4 }), 2.8);
      post.position.set(sx * EDGE, 6, sz * EDGE);
      g.add(post);
      const cap = cyl(0.1, POST * 0.62, 10, 4, mat(BLOCKS[(k * 2 + 3) % BLOCKS.length], { rough: 0.4 }));
      cap.rotation.y = Math.PI / 4;
      cap.position.set(sx * EDGE, 23, sz * EDGE);
      g.add(cap);
    }
  });
  return g;
}

/**
 * ガードレール（場外のあるステージの、柵の代わり）: 低い柱と横木2本を、決まった辺にだけ立てる。
 * 地上のマシンはここで止まり、浮いていれば上を越える（掬い上げて落とす道）。書いていない辺は何も立てない（押し出して落とす道）
 */
function guardRails(sides: readonly string[]): THREE.Group {
  const g = new THREE.Group();
  const E = ARENA / 2 + 6,
    n = 9;
  for (const side of sides) {
    // top・bottom は横（x）に伸びる辺、left・right は奥行き（z）に伸びる辺。left は x = 0、top は y = 0 の側
    const hz = side === 'top' || side === 'bottom',
      sgn = side === 'left' || side === 'top' ? -1 : 1;
    for (const y of [7, 13]) {
      const bar = rbox(hz ? ARENA + 12 : 3, 2.4, hz ? 3 : ARENA + 12, mat('#F6F1E4', { rough: 0.45 }), 1);
      bar.position.set(hz ? 0 : sgn * E, y, hz ? sgn * E : 0);
      g.add(bar);
    }
    for (let i = 0; i < n; i++) {
      const at = (i / (n - 1) - 0.5) * (ARENA + 8);
      const post = cyl(1.8, 1.8, 16, 8, mat('#8C939E', { rough: 0.5 }));
      post.position.set(hz ? at : sgn * E, 7, hz ? sgn * E : at);
      g.add(post);
    }
  }
  return g;
}

/** 柵: 色とりどりの積み木を、四隅の柱の間に並べる（1回で描く） */
function blockFence(): THREE.InstancedMesh {
  const unit = 40;
  const n = Math.floor((EDGE * 2 - POST) / unit);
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
      o.position.set(side < 2 ? t : (side === 2 ? -1 : 1) * EDGE, 2, side < 2 ? (side === 0 ? -1 : 1) * EDGE : t);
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

/** 柵（庭）: 白い板の柵を、四隅の柱の間に並べる（1回で描く）。横木は柱から柱まで */
function picketFence(): THREE.InstancedMesh {
  const gap = 16;
  const n = Math.floor((EDGE * 2 - 12) / gap);
  const geo = rbox(9, 22, 3, mat('#FFFFFF'), 1.2).geometry;
  const fence = new THREE.InstancedMesh(geo, mat('#F6F1E4', { rough: 0.5 }), n * 4 + 4);
  fence.castShadow = true;
  const o = new THREE.Object3D();
  let k = 0;
  for (let side = 0; side < 4; side++)
    for (let i = 0; i < n; i++) {
      const t = -((n - 1) * gap) / 2 + i * gap;
      o.position.set(side < 2 ? t : (side === 2 ? -1 : 1) * EDGE, 5, side < 2 ? (side === 0 ? -1 : 1) * EDGE : t);
      o.rotation.y = side < 2 ? 0 : Math.PI / 2;
      o.updateMatrix();
      fence.setMatrixAt(k++, o.matrix);
    }
  // 横木（各辺に1本ずつ。両端は四隅の柱の中で止まる）
  for (let side = 0; side < 4; side++) {
    const at = EDGE + 1.5;
    o.position.set(side < 2 ? 0 : (side === 2 ? -1 : 1) * at, 8, side < 2 ? (side === 0 ? -1 : 1) * at : 0);
    o.rotation.y = side < 2 ? 0 : Math.PI / 2;
    o.scale.set((EDGE * 2 - 4) / 9, 0.18, 0.6);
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
  const hemi = new THREE.HemisphereLight('#FFF6E8', '#6A7F6E', 1.2);
  g.add(hemi);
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
  g.userData.lights = { hemi, sun, fill };
  return g;
}

/**
 * 机の上の時間帯（リーグが進むと変わる。進んだ実感を景色で返す）。
 * 明かりの色・強さ・向き、部屋の映り込みと全体の明るさ、部屋の奥の色を変える。
 * 0 昼下がり（今までの絵）、1 夕方（低い橙の日差しと紫の影）、2 夜（スタンドの明かりだけ。まわりは暗く、影は青い）、
 * 3 決勝の舞台（白い照明に桃色の照り返し。まわりを落として場を浮かせる）。足すときはここに1行
 */
export const MOODS: {
  room: string;
  hemi: [string, string, number];
  sun: [string, number, [number, number, number]];
  fill: [string, number];
  /** 部屋の映り込みの強さと、全体の明るさ */
  env: number;
  exposure: number;
}[] = [
  {
    room: ROOM,
    hemi: ['#FFF6E8', '#6A7F6E', 1.2],
    sun: ['#FFF1DA', 2.4, [-180, 420, 220]],
    fill: ['#C4DAFF', 0.55],
    env: 0.35,
    exposure: 1,
  },
  {
    room: '#D99A6C',
    hemi: ['#FFC28F', '#5E4458', 0.62],
    sun: ['#FF8A3D', 3.1, [-340, 210, 120]],
    fill: ['#8E7CFF', 0.7],
    env: 0.2,
    exposure: 0.98,
  },
  {
    room: '#1A2033',
    hemi: ['#5F78C4', '#141826', 0.3],
    sun: ['#FFD08A', 2.5, [-60, 440, 110]],
    fill: ['#4E6FE0', 0.5],
    env: 0.1,
    exposure: 0.9,
  },
  {
    room: '#2B2440',
    hemi: ['#FFFFFF', '#5A5F78', 0.85],
    sun: ['#FFFFFF', 2.9, [-140, 440, 190]],
    fill: ['#FF8FCB', 1.0],
    env: 0.3,
    exposure: 1.04,
  },
];
const moodOf = (mood = 0) => MOODS[((mood % MOODS.length) + MOODS.length) % MOODS.length];

/**
 * 時間帯を明かり（buildLights の返り値）と背景に当てる。mood は MOODS の番号（範囲の外は割った余り）。
 * 返り値は全体の明るさ（描画の toneMappingExposure に入れる）
 */
export function applyMood(lights: THREE.Group, scene: THREE.Scene, mood = 0): number {
  const m = moodOf(mood);
  const { hemi, sun, fill } = lights.userData.lights as {
    hemi: THREE.HemisphereLight;
    sun: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
  };
  hemi.color.set(m.hemi[0]);
  hemi.groundColor.set(m.hemi[1]);
  hemi.intensity = m.hemi[2];
  sun.color.set(m.sun[0]);
  sun.intensity = m.sun[1];
  sun.position.set(...m.sun[2]);
  fill.color.set(m.fill[0]);
  fill.intensity = m.fill[1];
  scene.environmentIntensity = m.env;
  (scene.background as THREE.Color).set(m.room);
  (scene.fog as THREE.Fog).color.set(m.room);
  return m.exposure;
}
