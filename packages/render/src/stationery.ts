/**
 * 場の障害物の見た目: 机の上の物（文房具）。データの名前（ステージの props）→ 形の表。
 * hisato:「世界観を踏まえて、エリア内の障害物は文房具などにした方が良いと思う。」
 *
 * 決まり:
 *        「インク瓶や絵の具の瓶は分かりづらい。ペン立ても微妙。それなら色鉛筆とかおいた方が良い」「ハサミとか絵の具とか」
 * - ひと目で何か分かる物にする（色鉛筆・ハサミ・絵の具・消しゴム・テープ・積み木の家と塔）。上から見て丸いだけの、びんや筒は置かない
 * - 当たりは円（半径 r）。形は、その円からはみ出さない大きさにする（細長い物は、開く・2 本並べるなどして円に収める）
 * - 高さは低め（上から斜めに見るので、高いと後ろのマシンを隠す）。立てる物でも 2r まで
 * - 壊れる物（積み木の家・塔）は白木の地に色の屋根。文房具（壊れない物）とは材質で見分ける
 * - 色は積み木の色（TOY_COLORS）と紙・ガラスの色。陣営の青緑・赤橙、溜めの黄、読みの紫そのものは使わない
 * - 足したら、データ（packages/data/json/props.json）にも同じ名前で足す（app の looks.test.ts が突き合わせる）
 */
import * as THREE from 'three';
import { INK, chrome, cyl, mat, rbox } from './look';

/** 積み木・文房具の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
export const TOY_COLORS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];
const PAPER = '#F1EDE2';
/** 色鉛筆の色（白は見分けにくいので入れない） */
const PENCIL_COLORS = ['#E05A4F', '#3C7BD9', '#3BA55C', '#7A5CC9', '#F2A7C3'];
const WOOD = '#EBCB95';

/** r = 当たりの半径、i = そのステージで何番目の障害物か（色・向きを少しずつ変える） */
type Maker = (r: number, i: number) => THREE.Group;

/** y を底として置く */
function put(g: THREE.Group, m: THREE.Mesh, y: number, shadow = true): THREE.Mesh {
  m.position.y = y;
  m.receiveShadow = true;
  m.castShadow = shadow;
  g.add(m);
  return m;
}

/** セロハンテープ: 寝かせた輪（紙の芯と、真ん中の穴） */
const tape: Maker = (r) => {
  const g = new THREE.Group(),
    h = r * 0.5;
  put(g, cyl(r, r, h, 20, mat('#D9B77A', { rough: 0.25 })), h / 2);
  put(g, cyl(r * 0.62, r * 0.62, h + 0.8, 16, mat('#B98A5A', { rough: 0.8 })), h / 2 + 0.4, false);
  put(g, cyl(r * 0.5, r * 0.5, 0.6, 16, mat('#3A3F55', { rough: 0.9 })), h + 0.9, false);
  // 端のめくれ（どこから剥がすかの耳）
  const tab = put(g, rbox(r * 0.34, h * 0.9, 1.6, mat('#EBD9A8', { rough: 0.25 }), 0.5), h / 2, false);
  tab.position.set(r * 0.98, h / 2, r * 0.2);
  tab.rotation.y = -0.5;
  return g;
};

/** 消しゴム: 角の丸い白いかたまりに、紙の帯。向きは 1 つずつ変える */
const eraser: Maker = (r, i) => {
  const g = new THREE.Group(),
    h = r * 0.5,
    body = new THREE.Group();
  put(body, rbox(r * 1.5, h, r * 1.15, mat(PAPER, { rough: 0.8 }), r * 0.12), h / 2);
  put(body, rbox(r * 0.86, h + 1, r * 1.19, mat('#3C7BD9', { rough: 0.6 }), r * 0.1), h / 2 + 0.3, false).position.x =
    r * 0.2;
  put(body, rbox(r * 0.86, 0.8, r * 0.4, mat(PAPER, { rough: 0.6 }), 0.3), h + 0.9, false).position.x = r * 0.2;
  body.rotation.y = 0.5 + i * 1.3;
  g.add(body);
  return g;
};

/**
 * 色鉛筆: 立てた短い色鉛筆（六角の軸・削った木・色の芯）。色は 1 本ずつ変える。
 * 並べると、色鉛筆の柵になる（当たりの円 1 つが 1 本）
 */
const pencil: Maker = (r, i) => {
  const g = new THREE.Group(),
    color = PENCIL_COLORS[i % PENCIL_COLORS.length],
    h = r * 1.15,
    cone = r * 0.5;
  // 軸（六角）と、根元の細い帯
  put(g, cyl(r * 0.96, r * 0.96, h, 6, mat(color, { rough: 0.45 })), h / 2);
  put(g, cyl(r * 0.98, r * 0.98, r * 0.1, 6, mat(PAPER, { rough: 0.5 })), r * 0.22, false);
  // 削った所（木）と、色の芯
  put(g, cyl(r * 0.4, r * 0.96, cone, 6, mat(WOOD, { rough: 0.75 })), h + cone / 2);
  put(g, cyl(r * 0.06, r * 0.4, r * 0.36, 6, mat(color, { rough: 0.4 })), h + cone + r * 0.18);
  g.rotation.y = i * 0.37;
  return g;
};

/** ハサミ: 開いて寝かせたハサミ（銀の刃 2 枚・色の持ち手の輪 2 つ・留め金）。向きは 1 つずつ変える */
const scissors: Maker = (r, i) => {
  const g = new THREE.Group(),
    body = new THREE.Group(),
    y = r * 0.1,
    grip = mat(i % 2 ? '#3C7BD9' : '#E05A4F', { rough: 0.4 });
  for (const side of [1, -1]) {
    const half = new THREE.Group();
    // 刃: 留め金から先へ、細くなる板
    const blade = put(half, rbox(r * 1.0, r * 0.08, r * 0.34, chrome(), r * 0.03), 0);
    blade.position.x = r * 0.5;
    const tip = put(half, rbox(r * 0.3, r * 0.07, r * 0.18, chrome(), r * 0.03), 0, false);
    tip.position.set(r * 1.04, 0, -side * r * 0.06);
    // 持ち手: 留め金から後ろへ柄、その先に輪
    const arm = put(half, rbox(r * 0.4, r * 0.12, r * 0.2, grip, r * 0.05), 0);
    arm.position.x = -r * 0.22;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 0.3, r * 0.1, 6, 14), grip);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(-r * 0.68, 0, 0);
    ring.castShadow = true;
    half.add(ring);
    half.rotation.y = side * 0.5;
    half.position.y = y + (side > 0 ? r * 0.06 : 0);
    body.add(half);
  }
  put(body, cyl(r * 0.1, r * 0.1, r * 0.26, 10, chrome()), y + r * 0.05, false);
  body.position.x = -r * 0.08;
  g.add(body);
  g.rotation.y = 0.6 + i * 1.9;
  return g;
};

/** 絵の具のパレット: 丸い白い板に、色の絵の具が 6 つと混ぜた跡。筆が 1 本のっている */
const palette: Maker = (r) => {
  const g = new THREE.Group(),
    h = r * 0.12;
  put(g, cyl(r * 0.98, r * 0.94, h, 22, mat('#F4F1EA', { rough: 0.35 })), h / 2);
  // 絵の具（ふちに沿って 6 色。溜めの黄は使わない）
  const dabs = ['#E05A4F', '#F2A7C3', '#7A5CC9', '#3C7BD9', '#3BA55C', '#B98A5A'];
  dabs.forEach((color, k) => {
    const a = -0.5 + k * 0.62,
      dab = new THREE.Mesh(new THREE.IcosahedronGeometry(r * 0.15, 0), mat(color, { rough: 0.3 }));
    dab.scale.y = 0.5;
    dab.position.set(Math.cos(a) * r * 0.66, h + r * 0.03, Math.sin(a) * r * 0.66);
    g.add(dab);
  });
  // 真ん中の、混ぜた跡と、指を通す穴
  put(g, cyl(r * 0.3, r * 0.3, 0.5, 12, mat('#C9A6D8', { rough: 0.4 })), h + 0.3, false).position.set(
    r * 0.05,
    h + 0.3,
    -r * 0.02,
  );
  put(g, cyl(r * 0.15, r * 0.15, 0.6, 10, mat('#3A3F55', { rough: 0.9 })), h + 0.35, false).position.set(
    -r * 0.62,
    h + 0.35,
    -r * 0.5,
  );
  // 筆: 木の柄・金具・毛先（板の上に斜めにのせる）
  const brush = new THREE.Group();
  const lay = (m: THREE.Mesh, x: number) => {
    m.rotation.z = Math.PI / 2;
    m.position.x = x;
    m.castShadow = true;
    brush.add(m);
  };
  lay(cyl(r * 0.045, r * 0.06, r * 1.1, 8, mat('#B5533C', { rough: 0.5 })), -r * 0.3);
  lay(cyl(r * 0.06, r * 0.06, r * 0.2, 8, chrome()), r * 0.35);
  lay(cyl(r * 0.07, r * 0.02, r * 0.3, 8, mat('#3C7BD9', { rough: 0.6 })), r * 0.6);
  brush.position.set(r * 0.1, h + r * 0.12, r * 0.28);
  brush.rotation.y = 0.5;
  g.add(brush);
  return g;
};

/** 絵の具のチューブ: 寝かせたチューブ 2 本（つぶした尻・色の帯・ふた）。色は 1 つずつ変える */
const paints: Maker = (r, i) => {
  const g = new THREE.Group();
  const tube = (color: string, x: number, z: number, turn: number) => {
    const t = new THREE.Group(),
      rad = r * 0.24,
      len = r * 0.95;
    const lay = (m: THREE.Mesh, at: number, flat = 0.62) => {
      m.rotation.z = Math.PI / 2;
      m.scale.z = flat;
      m.position.set(at, rad * flat, 0);
      m.castShadow = true;
      m.receiveShadow = true;
      t.add(m);
    };
    // 胴（少しつぶれた筒）・色の帯・肩・ふた・つぶした尻
    lay(cyl(rad, rad, len, 10, mat('#F4F1EA', { rough: 0.35 })), 0);
    lay(cyl(rad * 1.02, rad * 1.02, len * 0.5, 10, mat(color, { rough: 0.45 })), -len * 0.05);
    lay(cyl(rad * 0.4, rad, rad * 0.5, 10, mat('#F4F1EA', { rough: 0.35 })), len / 2 + rad * 0.25, 0.8);
    lay(cyl(rad * 0.42, rad * 0.42, rad * 0.6, 8, mat(INK, { rough: 0.5 })), len / 2 + rad * 0.8, 1);
    const tail = put(t, rbox(rad * 0.5, rad * 0.24, rad * 2.2, mat('#C9CEDB', { rough: 0.4 }), rad * 0.08), rad * 0.3);
    tail.position.x = -len / 2 - rad * 0.2;
    t.position.set(x, 0, z);
    t.rotation.y = turn;
    return t;
  };
  const c1 = TOY_COLORS[(i * 2) % TOY_COLORS.length],
    c2 = TOY_COLORS[(i * 2 + 3) % TOY_COLORS.length];
  g.add(tube(c1 === PAPER ? '#3BA55C' : c1, -r * 0.05, -r * 0.3, 0.25));
  g.add(tube(c2 === PAPER ? '#7A5CC9' : c2, r * 0.05, r * 0.32, -0.3));
  g.rotation.y = i * 1.1;
  return g;
};

/** 積み木の町の、木の地（白木）と屋根の色。壊れる物は木で作り、文房具（壊れない物）と材質で見分ける（ADR-181） */
const BLOCK_WOOD = ['#EBC991', '#DDB277'];
const ROOFS = ['#D2604F', '#4C7CC4', '#4E9E62', '#8E6CC9'];

/** 段を下から積む。段は userData.layers に並べ、削れると上の段から消える（arena.ts の crumble） */
function stack(): { g: THREE.Group; layer: (h: number, add: (L: THREE.Group, y: number) => void) => void } {
  const g = new THREE.Group(),
    layers: THREE.Group[] = [];
  let y = 0;
  g.userData.layers = layers;
  return {
    g,
    layer: (h, add) => {
      const L = new THREE.Group();
      add(L, y);
      y += h;
      layers.push(L);
      g.add(L);
    },
  };
}

/** 三角の屋根（切妻）。幅 w・高さ h・奥行き d の三角柱を、底を y に置く */
function gable(w: number, h: number, d: number, m: THREE.Material): THREE.Mesh {
  const sh = new THREE.Shape();
  sh.moveTo(-w / 2, 0);
  sh.lineTo(w / 2, 0);
  sh.lineTo(0, h);
  sh.closePath();
  const geo = new THREE.ExtrudeGeometry(sh, {
    depth: d,
    bevelEnabled: true,
    bevelSize: 0.6,
    bevelThickness: 0.6,
    bevelSegments: 1,
  });
  geo.translate(0, 0, -d / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = true;
  return mesh;
}

/**
 * 積み木の家（壊れる障害物、props の hp。ADR-181）: 白木の壁 2 段（戸と窓）・色の切妻屋根・煙突の 4 段。
 * 白木と屋根の色で、文房具（壊れない物）と見分ける
 */
const house: Maker = (r, i) => {
  const { g, layer } = stack(),
    roof = ROOFS[i % ROOFS.length],
    w = r * 1.34,
    d = r * 0.98;
  layer(r * 0.55, (L, y) => {
    put(L, rbox(w, r * 0.55, d, mat(BLOCK_WOOD[0], { rough: 0.6 }), r * 0.05), y + r * 0.275);
    const door = put(
      L,
      rbox(r * 0.3, r * 0.42, r * 0.06, mat('#8A5A3A', { rough: 0.6 }), r * 0.03),
      y + r * 0.21,
      false,
    );
    door.position.z = d / 2 + r * 0.01;
  });
  layer(r * 0.4, (L, y) => {
    put(L, rbox(w, r * 0.4, d, mat(BLOCK_WOOD[1], { rough: 0.6 }), r * 0.05), y + r * 0.2);
    for (const sx of [-1, 1]) {
      const win = put(
        L,
        rbox(r * 0.26, r * 0.22, r * 0.06, mat('#BFE6F2', { rough: 0.2 }), r * 0.03),
        y + r * 0.2,
        false,
      );
      win.position.set(sx * r * 0.36, win.position.y, d / 2 + r * 0.01);
    }
  });
  layer(r * 0.5, (L, y) => put(L, gable(w * 1.12, r * 0.5, d * 1.08, mat(roof, { rough: 0.5 })), y));
  layer(r * 0.3, (L, y) => {
    put(L, rbox(r * 0.2, r * 0.42, r * 0.2, mat('#F1EDE2', { rough: 0.6 }), r * 0.03), y - r * 0.05).position.x =
      r * 0.34;
  });
  g.rotation.y = (i % 2) * Math.PI;
  return g;
};

/**
 * 積み木の塔（壊れる障害物）: 白木の丸い台・胴・色のぎざぎざ（城壁）・とんがり屋根と旗の 4 段。
 */
const tower: Maker = (r, i) => {
  const { g, layer } = stack(),
    roof = ROOFS[(i + 1) % ROOFS.length];
  layer(r * 0.5, (L, y) =>
    put(L, cyl(r * 0.86, r * 0.92, r * 0.5, 10, mat(BLOCK_WOOD[0], { rough: 0.6 })), y + r * 0.25),
  );
  layer(r * 0.5, (L, y) => {
    put(L, cyl(r * 0.68, r * 0.68, r * 0.5, 10, mat(BLOCK_WOOD[1], { rough: 0.6 })), y + r * 0.25);
    const slit = put(
      L,
      rbox(r * 0.14, r * 0.28, r * 0.08, mat('#5A3E2B', { rough: 0.7 }), r * 0.03),
      y + r * 0.25,
      false,
    );
    slit.position.z = r * 0.67;
  });
  layer(r * 0.3, (L, y) => {
    put(L, cyl(r * 0.8, r * 0.8, r * 0.16, 10, mat(roof, { rough: 0.5 })), y + r * 0.08);
    for (let k = 0; k < 6; k++) {
      const a = (k / 6) * Math.PI * 2,
        c = put(L, rbox(r * 0.24, r * 0.16, r * 0.24, mat(roof, { rough: 0.5 }), r * 0.03), y + r * 0.24);
      c.position.x = Math.cos(a) * r * 0.62;
      c.position.z = Math.sin(a) * r * 0.62;
      c.rotation.y = -a;
    }
  });
  layer(r * 0.6, (L, y) => {
    put(L, cyl(0, r * 0.62, r * 0.55, 10, mat(roof, { rough: 0.5 })), y + r * 0.275);
    put(L, cyl(r * 0.03, r * 0.03, r * 0.3, 4, mat(INK, { rough: 0.5 })), y + r * 0.6, false);
    const flag = put(
      L,
      rbox(r * 0.26, r * 0.14, r * 0.03, mat('#F1EDE2', { rough: 0.6 }), r * 0.01),
      y + r * 0.68,
      false,
    );
    flag.position.x = r * 0.14;
  });
  g.rotation.y = i * 0.9;
  return g;
};

/**
 * ミニカー（衝撃で動く障害物、props の mass）: 色の車体・窓・4 つの黒い車輪。道路に置く。
 * i が奇数なら縦の道路向き（奥行き方向）、偶数なら横の道路向き（ステージの並べ方で合わせる）
 */
const car: Maker = (r, i) => {
  const g = new THREE.Group(),
    body = new THREE.Group(),
    color = ROOFS[(i + 2) % ROOFS.length],
    L = r * 1.75,
    w = r * 0.95;
  put(body, rbox(L, r * 0.42, w, mat(color, { rough: 0.3 }), r * 0.14), r * 0.36);
  put(body, rbox(L * 0.52, r * 0.34, w * 0.86, mat('#BFE6F2', { rough: 0.15 }), r * 0.12), r * 0.72).position.x =
    -L * 0.05;
  put(body, rbox(L * 0.46, r * 0.08, w * 0.8, mat(color, { rough: 0.3 }), r * 0.03), r * 0.92).position.x = -L * 0.05;
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const wh = put(body, cyl(r * 0.22, r * 0.22, r * 0.16, 12, mat(INK, { rough: 0.7 })), r * 0.22);
      wh.rotation.x = Math.PI / 2;
      wh.position.set(sx * L * 0.3, wh.position.y, sz * w * 0.5);
    }
  body.rotation.y = i % 2 === 1 ? Math.PI / 2 : 0;
  g.add(body);
  return g;
};

/** ロータリーの噴水（壊れない障害物）: プラスチックの水色の池・白いふち・水面・真ん中の噴き出し。交差点の真ん中に置く */
const fountain: Maker = (r) => {
  const g = new THREE.Group();
  put(g, cyl(r, r * 1.02, r * 0.34, 24, mat('#F4F1EA', { rough: 0.35 })), r * 0.17);
  put(g, cyl(r * 0.84, r * 0.84, r * 0.36, 24, mat('#6FB6E0', { rough: 0.1 })), r * 0.18, false);
  put(g, cyl(r * 0.3, r * 0.36, r * 0.5, 16, mat('#F4F1EA', { rough: 0.35 })), r * 0.25);
  put(g, cyl(r * 0.12, r * 0.2, r * 0.55, 12, mat('#BFE6F2', { rough: 0.05 })), r * 0.72, false);
  put(g, cyl(r * 0.24, r * 0.08, r * 0.14, 12, mat('#BFE6F2', { rough: 0.05 })), r * 1.04, false);
  return g;
};

/** データの名前 → 形 */
export const OBSTACLE_LOOKS: Record<string, Maker> = {
  pencil,
  scissors,
  palette,
  paints,
  tape,
  eraser,
  house,
  tower,
  car,
  fountain,
};

/** 障害物を 1 つ作る。名前が表にない・付いていない物は、色鉛筆で出す */
export function obstacle(key: string | undefined, x: number, z: number, r: number, i: number): THREE.Group {
  const g = (OBSTACLE_LOOKS[key ?? ''] ?? pencil)(r, i);
  g.position.set(x, 0, z);
  return g;
}
