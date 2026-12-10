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
import { TOY_COLORS, obstacle } from './stationery';
import { DESK_Y, buildRoom } from './room';
import { FALL_DROP, debugView } from './fall';
import { shadeTex, woodTex } from './tex';

/** 部屋の空気の色（背景と霧）。机の端は霧に溶かして見せない */
export const ROOM = '#E8DCC6';
/** 柵の積み木の色（陣営の青緑・赤橙と、溜めの黄は避ける）。障害物の文房具と同じ色 */
const BLOCKS = TOY_COLORS;

/**
 * 対戦場。tick は再生の時刻（秒）で動く物（動く床の帯）を進める。
 * a・b・u = 衝撃で動く障害物の位置（今と次のフレームの記録 ob と、その間の割合）。動く物を、記録の位置へ置き直す
 * hp = 壊れる障害物の残りの耐久の割合（記録の hp）。削れると上の段から消え、0 で全部消える（ADR-181）
 */
export interface Arena {
  group: THREE.Group;
  tick: (t: number, a?: readonly number[], b?: readonly number[], u?: number, hp?: readonly number[]) => void;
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
export function buildArena(
  stage: Stage,
  key = 'open',
  loose: readonly number[] = [],
  breakable: readonly number[] = [],
): Arena {
  // 動く物と壊れる物は、どちらも試合ごとに作る（ひな形に焼き込まない）
  const own = [...new Set([...loose, ...breakable])];
  const id = `${key}|${JSON.stringify(stage)}|${debugView.rim}|${own.join()}`;
  let base = made.get(id);
  if (base) made.delete(id);
  else base = assemble(stage, key, own);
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
  // 衝撃で動く障害物（loose = その番号）は、ひな形に焼き込まず、試合ごとに作って毎フレーム置き直す
  const half = ARENA / 2;
  const movers = new Map<number, THREE.Group>();
  for (const i of own) {
    const o = stage.obs[i];
    if (!o) continue;
    const m = obstacle(stage.props?.[i], o[0] - half, o[1] - half, o[2], i);
    movers.set(i, m);
    group.add(m);
  }
  const tick: Arena['tick'] = (t, a, b, u = 0, hp) => {
    base.tick(t);
    // 記録は「番号, x, y」の並び。今と次のフレームの間を、なめらかにつなぐ
    for (let k = 0; a && k + 2 < a.length; k += 3) {
      const x = a[k + 1] + ((b?.[k + 1] ?? a[k + 1]) - a[k + 1]) * u,
        y = a[k + 2] + ((b?.[k + 2] ?? a[k + 2]) - a[k + 2]) * u;
      movers.get(a[k])?.position.set(x - half, 0, y - half);
    }
    for (let k = 0; hp && k + 1 < hp.length; k += 2) {
      const m = movers.get(hp[k]);
      if (m) crumble(m, hp[k + 1]);
    }
  };
  return { group, tick };
}

/** 壊れる障害物の見た目を、残りの耐久の割合 v に合わせる: 段のある物は上の段から消し、0 で全部消す */
function crumble(m: THREE.Group, v: number): void {
  const layers = m.userData.layers as THREE.Object3D[] | undefined;
  m.visible = v > 0;
  if (!layers) return;
  const keep = Math.ceil(v * layers.length - 1e-6);
  layers.forEach((L, k) => (L.visible = k < keep));
}

function assemble(stage: Stage, key: string, loose: readonly number[]): Template {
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
  if (th.garden) g.add(flowers());
  // 障害物は、机の上の物（文房具）。何かはデータ（stage.props）で決まり、形は stationery.ts の表
  // 衝撃で動く物（loose）は、ここには置かない（buildArena が試合ごとに作る）
  stage.obs.forEach(([x, y, r], i) => {
    if (!loose.includes(i)) g.add(obstacle(stage.props?.[i], x - half, y - half, r, i));
  });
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

/** 庭の小さな花（マットの上の飾り。柵の近くに散らす。1回で描く） */
function flowers(): THREE.InstancedMesh {
  const half = ARENA / 2;
  const spots: [number, number][] = [];
  // 決まった並び（乱数は使わない: 毎回同じ見た目）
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
 * 0 昼下がり（今までの絵）、1 夕方（低い橙の日差しと紫の影）、2 夜（スタンドの明かり。まわりは暗く影は青いが、場は昼に近い明るさを保つ）、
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
    // 夜は暗くしすぎると試合が見えない（hisato 指摘 2026-12-08）。夜らしさは部屋の色と青い影で出し、場の明るさは昼に近づける
    room: '#1A2033',
    hemi: ['#8FA4E0', '#3A4260', 0.8],
    sun: ['#FFD9A0', 3.0, [-60, 440, 110]],
    fill: ['#6F8CF0', 0.7],
    env: 0.22,
    exposure: 1.02,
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
