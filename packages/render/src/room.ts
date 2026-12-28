/**
 * 机の上の小物（世界観の作り込み）。プレイマットのまわりに、子ども部屋の机にある物を置く:
 * 積んだ本・鉛筆立て・鉛筆・定規・消しゴム・クレヨン・ビー玉・積み木、そして「Gambit」の賭けのコインとサイコロ。
 *
 * 決まりごと:
 * - 場の中は試合が主役。小物は柵の外だけに置き、手前（カメラ側）は低い物だけにする（車体を隠さない）
 * - 動かない物なので、対戦場とまとめて焼き込む（arena.ts の bake。色がいくつあっても描画は増えない）
 * - 影の地図は場の中だけなので、小物の影はぼかした丸を1枚にまとめて足す
 * - 置き方は決まった並び（乱数は使わない: 毎回同じ机）
 */
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { INK, blobTex, box, chrome, cyl, mat, rbox, turned } from './look';
import { craft, star } from './room-craft';
import { CUP_AT, GOLD, buildPodium, cupSpot } from './room-cup';
import { CASE_AT, placeCase } from './badge-case';
import { FALL_DROP } from './fall';
import { hash01 } from './tex';
import { TOY_COLORS as TOY } from './stationery';

/** 机の面の高さ（arena.ts の机と同じ） */
export const DESK_Y = -6;
const WOOD = '#EBCB95';
const PAPER = '#F6F1E4';

/** 場外のある机では、箱から滑り落ちたマシンが着地する場所を空ける。 */
const CLEAR = 76;

/** 観客の座席（crowd.ts）。最後の 5 つは、積んだ本の上 */
export const ON_BOOKS = 5;
export function seats(raised: boolean): [number, number, number][] {
  const out: [number, number, number][] = [];
  const gap = raised ? CLEAR : 0;
  for (let i = 0; i < 12; i++) {
    const x = (i - 5.5) * 46 + ((i % 3) - 1) * 8;
    out.push([x, DESK_Y, -342 - gap - hash01(i * 1.25) * 5]);
  }
  for (const side of [-1, 1]) {
    for (let i = 0; i < 9; i++) {
      const z = (i - 4) * 57 + ((i % 3) - 1) * 13;
      out.push([side * (341 + gap + hash01(z + side) * 4), DESK_Y, z]);
    }
  }
  for (let i = 0; i < ON_BOOKS; i++) out.push([-246 + i * 34, DESK_Y + 68, -486 + (i % 2) * 22 - gap]);
  return out;
}

type Spot = [x: number, z: number, rx: number, rz: number, angle?: number, height?: number];

/** 置く: 机の面からの高さ y に、向き ry で */
function put<T extends THREE.Object3D>(g: THREE.Group, o: T, x: number, y: number, z: number, ry = 0): T {
  o.position.set(x, DESK_Y + y, z);
  o.rotation.y = ry;
  g.add(o);
  return o;
}

/** 本: 表紙2枚と背、紙の束 */
function book(w: number, h: number, d: number, color: string): THREE.Group {
  const g = new THREE.Group();
  const cover = mat(color, { rough: 0.6 });
  for (const s of [-1, 1]) {
    const c = rbox(w, 3, d, cover, 1);
    c.position.y = s * (h / 2 - 1.5);
    g.add(c);
  }
  const spine = rbox(4, h, d, cover, 1.2);
  spine.position.x = -w / 2 + 2;
  g.add(spine);
  const pages = box(w - 8, h - 6, d - 6, mat(PAPER, { rough: 0.9 }));
  pages.position.x = 2;
  g.add(pages);
  // 小口の紙の束、背に沿う飾り罫、別冊で位置の違う栞
  for (const side of [-1, 1]) {
    const stripe = box(w - 9, 0.65, d - 5.5, mat('#D3B98B', { rough: 0.85 }));
    stripe.position.set(2, side * h * 0.13, 0);
    g.add(stripe);
    const line = box(w - 18, 0.4, 1.8, mat(WOOD));
    line.position.set(0, h / 2 + 0.05, side * (d / 2 - 10));
    g.add(line);
  }
  const foil = box(2.4, 0.55, d - 18, mat(WOOD));
  foil.position.set(-w / 2 + 14, h / 2, 0);
  const bookmark = box(14, 1, 18, mat(color));
  bookmark.position.set((220 - w) * 2.25, 1, d / 2 + 3);
  g.add(foil, bookmark);
  return g;
}

/** 鉛筆（+x が芯の側）。六角の軸・削った木・芯・金具・消しゴム */
function pencil(len: number, color: string, r = 5.5): THREE.Group {
  const g = new THREE.Group();
  const lay = (m: THREE.Mesh, x: number) => {
    m.rotation.z = -Math.PI / 2;
    m.position.x = x;
    g.add(m);
  };
  lay(cyl(r, r, len, 6, mat(color, { rough: 0.35 }), 'bottom'), 0);
  lay(cyl(r * 0.3, r, r * 2.6, 6, mat(WOOD, { rough: 0.7 }), 'none'), len / 2 + r * 1.3);
  lay(cyl(0.2, r * 0.3, r * 0.9, 6, mat(INK), 'top'), len / 2 + r * 3.05);
  lay(cyl(r * 1.04, r * 1.04, r * 1.6, 8, chrome()), -len / 2 - r * 0.8);
  for (const a of [0.35, 1.25]) lay(cyl(r * 1.1, r * 1.1, r * 0.2, 8, mat('#6A7585')), -len / 2 - r * a);
  lay(cyl(r, r, r * 1.8, 8, mat('#F2A7C3', { rough: 0.8 })), -len / 2 - r * 2.5);
  return g;
}

/** クレヨン: 紙を巻いた太い棒 */
function crayon(color: string): THREE.Group {
  const g = new THREE.Group();
  const lay = (m: THREE.Mesh, x: number) => {
    m.rotation.z = -Math.PI / 2;
    m.position.x = x;
    g.add(m);
  };
  lay(cyl(7, 7, 80, 8, mat(color, { rough: 0.55 })), 0);
  lay(cyl(7.4, 7.4, 46, 8, mat(PAPER, { rough: 0.9 })), -4);
  for (const a of [-21, -16, 9, 14]) lay(cyl(7.65, 7.65, 2.1, 8, mat(color)), a);
  lay(cyl(2.4, 6.4, 16, 8, mat(color, { rough: 0.55 })), 48);
  return g;
}

/** コインの山（n 枚）。少しずつずらして積む */
function coins(n: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const gold = mat(GOLD, { rough: 0.32, metal: 0.85 });
  for (let k = 0; k < n; k++) {
    const c = cyl(14, 14, 3.1, 14, gold);
    c.position.set(Math.sin(seed + k * 2.4) * 1.25, 1.55 + k * 3.1, Math.cos(seed * 1.7 + k * 1.9) * 1.25);
    const edge = turned(
      14.18,
      1,
      [
        [1, -0.4],
        [1, 0.4],
      ],
      14,
      mat('#A6642B'),
    );
    edge.position.y = -0.65;
    c.add(edge);
    if (k === n - 1) {
      const inset = cyl(11, 11, 0.5, 14, mat('#BE7A32'));
      inset.position.y = 1.58;
      const stamp = star(9, '#F9D99B');
      stamp.position.y = 1.95;
      c.add(inset, stamp);
    }
    g.add(c);
  }
  return g;
}

/** サイコロ（中心が原点）。上と手前、左右に目を入れる。 */
function die(size: number, top: number): THREE.Group {
  const g = new THREE.Group();
  g.add(rbox(size, size, size, mat(PAPER, { rough: 0.35 }), size * 0.16));
  const PIPS: Record<number, [number, number][]> = {
    1: [[0, 0]],
    2: [
      [-1, -1],
      [1, 1],
    ],
    3: [
      [-1, -1],
      [0, 0],
      [1, 1],
    ],
    4: [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ],
    5: [
      [-1, -1],
      [1, -1],
      [0, 0],
      [-1, 1],
      [1, 1],
    ],
  };
  const red = mat('#D9473B'),
    ink = mat(INK);
  const face = (n: number, turn: (p: THREE.Mesh, u: number, v: number) => void) => {
    for (const [u, v] of PIPS[n]) {
      const p = new THREE.Mesh(new THREE.CircleGeometry(size * 0.085, 8), n === 1 ? red : ink);
      turn(p, u * size * 0.25, v * size * 0.25);
      g.add(p);
    }
  };
  const surface = size / 2 + 0.22;
  face(top, (p, u, v) => {
    p.rotation.x = -Math.PI / 2;
    p.position.set(u, surface, v);
  });
  face(1, (p, u, v) => {
    p.position.set(u, v, surface);
  });
  const right = top === 5 ? 4 : 2;
  for (const side of [-1, 1]) {
    face(side > 0 ? right : 7 - right, (p, u, v) => {
      p.rotation.y = (side * Math.PI) / 2;
      p.position.set(side * surface, u, v);
    });
  }
  return g;
}

/** 小物の下のぼかした影を1枚の形にまとめる */
function shadows(spots: Spot[]): THREE.Mesh {
  const geos = spots.map(([x, z, rx, rz, angle = 0, height = DESK_Y]) => {
    const p = new THREE.PlaneGeometry(rx * 2, rz * 2);
    p.rotateX(-Math.PI / 2);
    p.rotateY(angle);
    p.translate(x, height + 0.25, z);
    return p;
  });
  const m = new THREE.Mesh(
    mergeGeometries(geos),
    new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 0.48, depthWrite: false }),
  );
  m.renderOrder = -1;
  return m;
}

/** 各ステージに合わせて、工作の台紙と揃いの色をアクセントにする。 */
const COVERS: Record<string, string> = {
  open: '#2D638C',
  blocks: '#749352',
  corridor: '#B35A52',
  factory: '#355674',
  desk: '#506482',
  town: '#985E45',
};

/** 鉛筆立ての場所。表彰台とのあいだに、バッジのケースが立つ（ADR-312） */
const PENS = { x: 318, z: -474 };

/** 積んだ本のてっぺん。リーグの最後の相手が居すわる（story-set.ts） */
export const throne = (raised: boolean): THREE.Vector3 =>
  new THREE.Vector3(-178, DESK_Y + 68.5 - (raised ? FALL_DROP : 0), -478 - (raised ? CLEAR : 0));

/** バッジのケースを、机の奥に置く */
export const caseOnDesk = (o: THREE.Object3D, raised: boolean): void => placeCase(o, DESK_Y, raised, CLEAR);

/** 金のカップの置き場所（底のまん中） */
export const cupOnDesk = (raised: boolean): THREE.Vector3 => cupSpot(DESK_Y, raised, CLEAR);

/** 机の上の小物ひとそろい */
export function buildRoom(key = 'open', raised = key === 'desk'): THREE.Group {
  const g = new THREE.Group();
  const sh: Spot[] = [];
  const cover = COVERS[key] ?? COVERS.open;

  // 奥の左。積んだ本の表紙が観客席になる。
  put(g, book(250, 26, 170, '#426591'), -175, 13, -480, 0.06);
  put(g, book(222, 22, 158, '#B4534A'), -168, 37, -476, -0.1);
  put(g, book(196, 20, 142, cover), -180, 58, -482, 0.16);
  sh.push([-172, -466, 193, 143]);

  // 奥のまん中。表彰台。上に乗る金のカップは cupOnDesk（どの試合でも見える「てっぺん」、ADR-310）
  put(g, buildPodium(cover), CUP_AT.x, 0, CUP_AT.z);
  sh.push([CUP_AT.x, CUP_AT.z + 6, 116, 62], [CASE_AT.x, CASE_AT.z - 6, 66, 40]);

  // 奥の右。上から見たときに筒の中が見えるように、内壁まで断面を回す。
  put(
    g,
    turned(
      1,
      1,
      [
        [0, 0],
        [40, 0],
        [43, 4],
        [46, 90],
        [48, 92],
        [48, 97],
        [46, 99],
        [42, 99],
        [40, 96],
        [39, 65],
      ],
      16,
      mat(cover),
    ),
    PENS.x,
    0,
    PENS.z,
  );
  put(g, cyl(40, 40, 1, 16, mat('#3E3D50', { rough: 0.9 })), PENS.x, 65, PENS.z);
  for (const h of [10, 84])
    put(
      g,
      turned(
        h < 40 ? 44 : 46.4,
        1,
        [
          [1, -2],
          [1, 2],
        ],
        16,
        mat(PAPER),
      ),
      PENS.x,
      h,
      PENS.z,
    );
  const label = put(g, star(18, '#F3DAA7'), PENS.x, 47, PENS.z + 45);
  label.rotation.x = 0.035;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3 + 0.2;
    const p = pencil(118 + 13 * (i % 3), TOY[(i + 2) % TOY.length]);
    p.rotation.z = Math.PI / 2 - 0.14 - (i % 2) * 0.09;
    const hold = new THREE.Group();
    hold.add(p);
    put(g, hold, PENS.x + Math.cos(a) * 19, 90, PENS.z - Math.sin(a) * 19, a);
  }
  sh.push([PENS.x, PENS.z + 6, 82, 76]);

  // 奥の右すみ。面に星を刷った木のブロックと屋根。
  for (const k of [0, 1]) {
    const block = put(
      g,
      rbox(44, 44, 44, mat(k ? cover : '#BC5C54'), 4),
      395 - k * 3,
      22 + 44 * k,
      -400 + 2 * k,
      k ? -0.25 : 0.2,
    );
    const emblem = star(13, PAPER);
    emblem.position.z = 22.4;
    emblem.rotation.x = 0;
    block.add(emblem);
  }
  put(g, cyl(0.1, 30, 30, 4, mat('#578454')), 392, 103, -398, 0.52);
  put(g, cyl(20, 20, 44, 14, mat(cover)), 452, 22, -330);
  put(g, rbox(60, 22, 30, mat(TOY[2]), 4), 468, 11, -420, 0.7);
  sh.push([394, -396, 60, 56], [452, -328, 34, 32], [468, -418, 46, 34]);

  // 左。薄い定規の長短の目盛り、端にひも穴。
  const ruler = put(g, rbox(36, 2.6, 428, mat('#D3B576'), 1), -381, 1.3, 10, 0.025);
  ruler.castShadow = false;
  const guide = box(2.4, 0.45, 418, mat('#A88047'));
  guide.position.set(-13, 1.3, 0);
  ruler.add(guide);
  for (let k = 0; k <= 80; k++) {
    const w = k % 20 === 0 ? 15 : k % 4 === 0 ? 10 : k % 2 === 0 ? 6 : 3;
    const t = new THREE.Mesh(new THREE.PlaneGeometry(w, k % 4 === 0 ? 1.4 : 0.8), mat('#463E3E'));
    t.rotation.x = -Math.PI / 2;
    t.position.set(16 - w / 2, 1.5, -204 + k * 5);
    ruler.add(t);
  }
  const hole = cyl(3.8, 3.8, 0.6, 10, mat('#825637'));
  hole.position.set(-6, 1.4, 204);
  ruler.add(hole);
  sh.push([-381, 10, 40, 278, 0.025]);

  // 消しゴムの紙のスリーブと手札。
  put(g, rbox(70, 26, 40, mat(PAPER, { rough: 0.8 }), 6), -445, 13, -250, 0.5);
  const sleeve = put(g, rbox(44, 27, 41, mat(cover, { rough: 0.6 }), 4), -439, 13.5, -253.5, 0.5);
  for (const x of [-16, 16]) {
    const stripe = box(2, 27.2, 41.2, mat(PAPER));
    stripe.position.x = x;
    sleeve.add(stripe);
  }
  const seal = star(10, PAPER);
  seal.position.y = 13.8;
  sleeve.add(seal);
  sh.push([-442, -250, 55, 42, 0.5]);
  for (let k = 0; k < 3; k++) {
    const card = put(
      g,
      rbox(46, 1.4, 64, mat(PAPER, { rough: 0.7 }), 0.6),
      -485 + k * 22,
      0.7 + k * 1.4,
      96,
      0.32 - k * 0.27,
    );
    card.castShadow = false;
    const panel = box(40, 0.4, 58, mat([TOY[1], '#B64D55', cover][k]));
    panel.position.y = 0.7;
    const pip = star(12, PAPER);
    pip.position.y = 1.1;
    card.add(panel, pip);
    for (const side of [-1, 1]) {
      const dot = cyl(2.8, 2.8, 0.4, 4, mat(PAPER));
      dot.position.set(side * 14, 1, side * 22);
      card.add(dot);
    }
  }
  sh.push([-461, 96, 72, 58]);

  // 右。工作台紙の手前に紙巻きクレヨン、ビー玉、サイコロ。
  put(g, craft(key, cover), 413, 0, -154, 0.12);
  sh.push([413, -153, 79, 104, 0.12]);
  for (const i of [0, 1]) {
    const x = 411 + i * 21,
      z = -16 - i * 5;
    put(g, crayon(i ? '#B36A92' : '#62984F'), x, 7, z, 1.52 - i * 0.09);
    sh.push([x, z, 70, 15, 1.52 - i * 0.09]);
  }
  const glass: [string, number, number, number][] = [
    ['#4FA3C4', 381, 52, 11],
    ['#D2799B', 397, 74, 8.5],
    ['#62B257', 422, 59, 9.5],
  ];
  for (const [color, x, z, r] of glass) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), mat(color, { rough: 0.12 }));
    m.castShadow = true;
    put(g, m, x, r, z);
    const glint = cyl(r * 0.21, r * 0.21, 0.5, 7, mat(PAPER));
    glint.position.set(-r * 0.4, r * 0.9, r * 0.24);
    glint.rotation.z = 0.42;
    m.add(glint);
    sh.push([x, z, r * 1.9, r * 1.9]);
  }
  put(g, die(33, 5), 411, 16.5, 266, 0.5);
  put(g, die(31, 3), 455, 15.5, 226, -0.3);
  sh.push([411, 266, 39, 39], [455, 226, 37, 37]);

  // 手前は低い物だけ。コインは少しずつずらし、てっぺんの星を見せる。
  put(g, pencil(260, cover), -110, 5.5, 362, 0.05);
  sh.push([-110, 362, 196, 14, 0.05]);
  const piles: [number, number, number][] = [
    [-430, 250, 6],
    [-464, 270, 4],
    [-438, 294, 2],
    [-398, 286, 1],
    [375, 180, 5],
    [402, 209, 2],
    [150, 368, 1],
    [178, 350, 1],
  ];
  piles.forEach(([x, z, n], i) => {
    put(g, coins(n, i + 1), x, 0, z);
    sh.push([x, z, 27, 27]);
  });

  if (raised) {
    const offset = (v: number) => (Math.abs(v) > 320 ? v + Math.sign(v) * CLEAR : v);
    for (const m of g.children) {
      m.position.x = offset(m.position.x);
      m.position.z = offset(m.position.z);
    }
    for (const p of sh) {
      p[0] = offset(p[0]);
      p[1] = offset(p[1]);
    }
  }
  g.add(shadows(sh));
  return g;
}
