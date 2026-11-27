/**
 * 場の障害物の見た目: 机の上の物（文房具）。データの名前（ステージの props）→ 形の表。
 * hisato:「世界観を踏まえて、エリア内の障害物は文房具などにした方が良いと思う。」
 *
 * 決まり:
 * - 当たりは円（半径 r）。形は、その円にほぼ収まる丸い物か、角がはみ出さない大きさの物にする（見た目と当たりをずらさない）
 * - 高さは低め（上から斜めに見るので、高いと後ろのマシンを隠す）。立てる物でも 2r まで
 * - 色は積み木の色（TOY_COLORS）と紙・ガラスの色。陣営の青緑・赤橙、溜めの黄、読みの紫そのものは使わない
 * - 足したら、データ（packages/data/json/props.json）にも同じ名前で足す（app の looks.test.ts が突き合わせる）
 */
import * as THREE from 'three';
import { INK, cyl, mat, rbox } from './look';

/** 積み木・文房具の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
export const TOY_COLORS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];
const PAPER = '#F1EDE2';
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

/** ペン立て: 筒に、短い鉛筆が 4 本 */
const pencup: Maker = (r) => {
  const g = new THREE.Group(),
    h = r * 0.8;
  put(g, cyl(r, r * 0.92, h, 16, mat('#3C7BD9', { rough: 0.5 })), h / 2);
  put(g, cyl(r * 1.03, r * 1.03, r * 0.08, 16, mat('#2F63B3', { rough: 0.5 })), h);
  put(g, cyl(r * 0.9, r * 0.9, 0.6, 16, mat(INK, { rough: 0.9 })), h + r * 0.04, false);
  // 鉛筆: 六角の軸・木の削り口・芯。筒の中から外へ少し傾ける
  const pens: [number, string][] = [
    [0.4, '#E05A4F'],
    [2.1, '#3BA55C'],
    [3.6, PAPER],
    [5.2, '#7A5CC9'],
  ];
  for (const [a, color] of pens) {
    const p = new THREE.Group(),
      pr = r * 0.11,
      len = r * 0.95;
    put(p, cyl(pr, pr, len, 6, mat(color)), len / 2);
    put(p, cyl(pr * 0.25, pr, pr * 2, 6, mat(WOOD, { rough: 0.7 })), len + pr);
    put(p, cyl(0.2, pr * 0.3, pr * 0.8, 6, mat(INK)), len + pr * 2.3, false);
    p.position.set(Math.cos(a) * r * 0.45, h * 0.35, Math.sin(a) * r * 0.45);
    p.rotation.set(Math.sin(a) * 0.32, 0, -Math.cos(a) * 0.32);
    g.add(p);
  }
  return g;
};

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

/** インクびん: ずんぐりした濃い色のガラスびんに、紙のラベルとふた */
const inkpot: Maker = (r) => {
  const g = new THREE.Group(),
    h = r * 0.6;
  put(g, cyl(r * 0.96, r, h, 14, mat('#2B3350', { rough: 0.2 })), h / 2);
  put(g, cyl(r * 0.99, r * 0.99, h * 0.5, 14, mat(PAPER, { rough: 0.7 })), h * 0.5, false);
  put(g, cyl(r * 0.5, r * 0.96, r * 0.2, 14, mat('#2B3350', { rough: 0.2 })), h + r * 0.1);
  put(g, cyl(r * 0.46, r * 0.46, r * 0.26, 12, mat(INK, { rough: 0.5 })), h + r * 0.33);
  return g;
};

/** 絵の具のびん: 白いびんの中に色の絵の具、肩の上に同じ色の小さめのふた。色は 1 つずつ変える */
const paintpot: Maker = (r, i) => {
  const g = new THREE.Group(),
    h = r * 0.72,
    color = TOY_COLORS[i % TOY_COLORS.length],
    // 白い絵の具は、ふたを灰色にして、びんと見分けがつくようにする
    lid = color === PAPER ? '#9AA0B0' : color;
  put(g, cyl(r * 0.96, r * 0.9, h, 14, mat('#F4F1EA', { rough: 0.3 })), h / 2);
  put(g, cyl(r * 0.97, r * 0.92, h * 0.55, 14, mat(color, { rough: 0.5 })), h * 0.32, false);
  // 肩（びんの口へすぼまる所）と、ねじぶた（ふちに段）
  put(g, cyl(r * 0.7, r * 0.96, r * 0.14, 14, mat('#F4F1EA', { rough: 0.3 })), h + r * 0.07);
  put(g, cyl(r * 0.74, r * 0.74, r * 0.2, 12, mat(lid, { rough: 0.45 })), h + r * 0.24);
  put(g, cyl(r * 0.6, r * 0.66, r * 0.06, 12, mat(lid, { rough: 0.3 })), h + r * 0.37, false);
  return g;
};

/** スティックのり: 立てた筒。紙のラベルと、色のふた */
const gluestick: Maker = (r) => {
  const g = new THREE.Group(),
    h = r * 1.3;
  put(g, cyl(r * 0.86, r * 0.9, h, 14, mat(PAPER, { rough: 0.5 })), h / 2);
  put(g, cyl(r * 0.88, r * 0.9, h * 0.42, 14, mat('#3BA55C', { rough: 0.6 })), h * 0.4, false);
  put(g, cyl(r * 0.92, r * 0.92, r * 0.12, 14, mat('#C9CEDB', { rough: 0.4 })), h * 0.97, false);
  put(g, cyl(r * 0.84, r * 0.9, r * 0.5, 14, mat('#E05A4F', { rough: 0.45 })), h + r * 0.25);
  return g;
};

/** データの名前 → 形 */
export const OBSTACLE_LOOKS: Record<string, Maker> = { pencup, tape, eraser, inkpot, paintpot, gluestick };

/** 障害物を 1 つ作る。名前が表にない・付いていない物は、絵の具のびんで出す（色で気づけるように） */
export function obstacle(key: string | undefined, x: number, z: number, r: number, i: number): THREE.Group {
  const g = (OBSTACLE_LOOKS[key ?? ''] ?? paintpot)(r, i);
  g.position.set(x, 0, z);
  return g;
}
