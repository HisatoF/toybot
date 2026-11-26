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
import { INK, blobTex, box, chrome, cyl, mat, rbox } from './look';

/** 机の面の高さ（arena.ts の机と同じ） */
export const DESK_Y = -6;
const WOOD = '#EBCB95';
const PAPER = '#F6F1E4';
const GOLD = '#E9B949';
/** 積み木・クレヨンの色（柵の積み木と同じ並び。陣営の色と溜めの黄は避ける） */
const TOY = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];

type Spot = [x: number, z: number, rx: number, rz: number];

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
  lay(cyl(r, r, len, 6, mat(color, { rough: 0.35 })), 0);
  lay(cyl(r * 0.3, r, r * 2.6, 6, mat(WOOD, { rough: 0.7 })), len / 2 + r * 1.3);
  lay(cyl(0.2, r * 0.3, r * 0.9, 6, mat(INK)), len / 2 + r * 3.05);
  lay(cyl(r * 1.04, r * 1.04, r * 1.6, 8, chrome()), -len / 2 - r * 0.8);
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
  lay(cyl(2.4, 6.4, 16, 8, mat(color, { rough: 0.55 })), 48);
  return g;
}

/** コインの山（n 枚）。少しずつずらして積む */
function coins(n: number, seed: number): THREE.Group {
  const g = new THREE.Group();
  const gold = mat(GOLD, { rough: 0.32, metal: 0.85 });
  for (let k = 0; k < n; k++) {
    const c = cyl(14, 14, 3.2, 14, gold);
    c.position.set(Math.sin(seed + k * 2.4) * 1.6, 1.6 + k * 3.3, Math.cos(seed * 1.7 + k * 1.9) * 1.6);
    g.add(c);
  }
  return g;
}

/** サイコロ（中心が原点）: 上と手前2面に目 */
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
      const p = cyl(size * 0.085, size * 0.085, 0.8, 8, n === 1 ? red : ink);
      p.castShadow = false;
      turn(p, u * size * 0.25, v * size * 0.25);
      g.add(p);
    }
  };
  face(top, (p, u, v) => p.position.set(u, size / 2, v));
  face(top === 5 ? 1 : 2, (p, u, v) => {
    p.rotation.x = Math.PI / 2;
    p.position.set(u, v, size / 2);
  });
  face(3, (p, u, v) => {
    p.rotation.z = Math.PI / 2;
    p.position.set(size / 2, u, v);
  });
  return g;
}

/** 小物の下のぼかした影を1枚の形にまとめる */
function shadows(spots: Spot[]): THREE.Mesh {
  const geos = spots.map(([x, z, rx, rz]) => {
    const p = new THREE.PlaneGeometry(rx * 2, rz * 2);
    p.rotateX(-Math.PI / 2);
    p.translate(x, DESK_Y + 0.25, z);
    return p;
  });
  const m = new THREE.Mesh(
    mergeGeometries(geos),
    new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 0.38, depthWrite: false }),
  );
  m.renderOrder = -1;
  return m;
}

/** 机の上の小物ひとそろい */
export function buildRoom(): THREE.Group {
  const g = new THREE.Group();
  const sh: Spot[] = [];

  // 奥の左: 積んだ本（観客席。上に人形が立つ、crowd.ts）
  put(g, book(250, 26, 170, '#3C7BD9'), -175, 13, -480, 0.06);
  put(g, book(222, 22, 158, '#E05A4F'), -168, 37, -476, -0.1);
  put(g, book(196, 20, 142, '#3BA55C'), -180, 58, -482, 0.16);
  sh.push([-172, -470, 170, 125]);

  // 奥の右: 鉛筆立てと、ささった鉛筆
  put(g, cyl(46, 42, 96, 14, mat('#7A5CC9', { rough: 0.5 })), 215, 48, -455);
  const lip = put(g, cyl(47.5, 47.5, 6, 14, mat('#8F72DA', { rough: 0.45 })), 215, 97, -455);
  lip.castShadow = false;
  const inCup: [string, number, number, number][] = [
    ['#E05A4F', -14, 0.2, 0.5],
    ['#3BA55C', 12, -0.24, 2.2],
    ['#F1EDE2', 2, 0.3, 4.1],
    ['#3C7BD9', -4, -0.16, 5.4],
  ];
  for (const [color, dx, tilt, turn] of inCup) {
    const p = pencil(120, color);
    p.rotation.z = Math.PI / 2 + tilt;
    const hold = new THREE.Group();
    hold.add(p);
    put(g, hold, 215 + dx, 96, -455 + Math.sin(turn) * 12, turn);
  }
  sh.push([215, -450, 78, 70]);

  // 奥の右すみ: 積み木の塔と、転がった積み木
  put(g, rbox(46, 46, 46, mat(TOY[0], { rough: 0.4 }), 5), 395, 23, -400, 0.2);
  put(g, rbox(44, 44, 44, mat(TOY[1], { rough: 0.4 }), 5), 392, 68, -398, -0.25);
  put(g, cyl(0.1, 30, 30, 4, mat(TOY[4], { rough: 0.4 })), 392, 105, -398, 0.52);
  put(g, cyl(20, 20, 44, 14, mat(TOY[3], { rough: 0.4 })), 452, 22, -330, 0);
  put(g, rbox(60, 22, 30, mat(TOY[2], { rough: 0.4 }), 4), 468, 11, -420, 0.7);
  sh.push([394, -396, 60, 56], [452, -328, 34, 32], [468, -418, 46, 34]);

  // 左: 定規（目盛りつき）・消しゴム・手札・コインの山
  const ruler = put(g, rbox(36, 2.6, 440, mat('#DCC48C', { rough: 0.35 }), 1), -388, 1.3, 10, 0.035);
  ruler.castShadow = false;
  for (let k = 0; k <= 21; k++) {
    const long = k % 5 === 0;
    const t = box(long ? 14 : 8, 0.5, 1.2, mat(INK));
    t.castShadow = false;
    t.position.set(11 - (long ? 7 : 4), 1.5, -210 + k * 20);
    ruler.add(t);
  }
  sh.push([-388, 10, 30, 232]);
  put(g, rbox(70, 26, 40, mat(PAPER, { rough: 0.8 }), 6), -452, 13, -250, 0.5);
  put(g, rbox(44, 27, 41, mat('#3C7BD9', { rough: 0.6 }), 4), -446, 13.5, -253.5, 0.5);
  sh.push([-450, -250, 52, 40]);
  [0.32, 0.05, -0.2].forEach((ry, k) => {
    const card = put(
      g,
      rbox(46, 0.9, 64, mat(k === 1 ? '#E05A4F' : PAPER, { rough: 0.5 }), 0.4),
      -456 + k * 20,
      0.6 + k * 0.9,
      96,
      ry,
    );
    card.castShadow = false;
    const pip = cyl(9, 9, 0.4, k === 1 ? 4 : 5, mat(k === 1 ? PAPER : TOY[k ? 3 : 1]));
    pip.castShadow = false;
    pip.position.y = 0.6;
    card.add(pip);
  });
  sh.push([-436, 96, 54, 44]);
  put(g, coins(7, 1), -430, 0, 250);
  put(g, coins(4, 2), -462, 0, 270);
  put(g, coins(2, 3), -440, 0, 290);
  put(g, coins(1, 4), -398, 0, 286);
  sh.push([-440, 268, 46, 40]);

  // 右: クレヨン・ビー玉・サイコロ・コイン
  put(g, crayon(TOY[3]), 420, 7, -210, 0.5);
  put(g, crayon(TOY[4]), 448, 7, -170, -0.3);
  put(g, crayon(TOY[0]), 414, 7, -140, 1.9);
  sh.push([428, -175, 66, 56]);
  const glass: [string, number, number, number][] = [
    ['#4FA3C4', 374, 40, 11],
    ['#D2799B', 392, 62, 8.5],
    ['#62B257', 410, 30, 9.5],
  ];
  for (const [color, x, z, r] of glass) {
    const m = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 2), mat(color, { rough: 0.12, metal: 0.3 }));
    m.castShadow = true;
    put(g, m, x, r, z);
    sh.push([x, z, r * 1.3, r * 1.3]);
  }
  put(g, die(30, 5), 416, 15, 258, 0.5);
  put(g, die(30, 3), 456, 15, 226, -0.3);
  sh.push([416, 258, 26, 26], [456, 226, 26, 26]);
  put(g, coins(5, 5), 372, 0, 196);
  put(g, coins(2, 6), 392, 0, 220);
  sh.push([380, 206, 36, 32]);

  // 手前: 低い物だけ（鉛筆1本とコイン。車体を隠さない）
  put(g, pencil(260, '#E05A4F'), -110, 5.5, 362, 0.05);
  put(g, coins(1, 7), 150, 0, 368);
  put(g, coins(1, 8), 176, 0, 352);
  sh.push([-110, 362, 150, 14], [162, 360, 30, 22]);

  g.add(shadows(sh));
  return g;
}
