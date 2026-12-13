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
import { INK, box, chamfer, chrome, cyl, mat, rbox, turned } from './look';
import { type Maker, prop, put } from './stage-prop';
import { car, fountain, house, tower } from './town-props';

/** 積み木・文房具の色（陣営の青緑・赤橙と、溜めの黄は避ける） */
export const TOY_COLORS = ['#E05A4F', '#3C7BD9', '#F1EDE2', '#7A5CC9', '#3BA55C'];
const PENCIL_COLORS = ['#DA5047', '#3A73C8', '#3A9766', '#8365C4', '#E38B98', '#416295'];
const paper = mat('#FFFCF0', { rough: 0.51 });

/** セロハンテープ。中空の巻き芯、厚い飴色のテープと上面を回る巻き筋。 */
const tape: Maker = (r) => {
  const g = prop(r),
    film = mat('#DBA457', { rough: 0.26 }),
    edge = mat('#FFDC90', { rough: 0.24 }),
    kraft = mat('#BB7749', { rough: 0.78 });
  put(
    g,
    turned(
      1,
      1,
      [
        [0.525, 0],
        [0.91, 0],
        [0.965, 0.032],
        [0.965, 0.435],
        [0.93, 0.47],
        [0.525, 0.47],
        [0.525, 0],
      ],
      32,
      film,
    ),
    0,
    0,
    0,
  );
  put(
    g,
    turned(
      1,
      1,
      [
        [0.443, 0],
        [0.535, 0],
        [0.535, 0.47],
        [0.443, 0.47],
        [0.443, 0],
      ],
      28,
      kraft,
    ),
    0,
    0,
    0,
    false,
  );
  for (const radius of [0.49, 0.69, 0.847]) {
    const thickness = radius === 0.49 ? 0.056 : 0.013;
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - thickness, radius + thickness, 32),
      radius === 0.49 ? paper : edge,
    );
    put(g, ring, 0, 0.476, 0, false).rotation.x = -Math.PI / 2;
  }
  // 折り返した耳を巻き終わりに立て、穴の内側は濃い厚紙が見えるようにする。
  const tab = put(g, rbox(0.365, 0.39, 0.043, edge, 0.018), 0, 0.277, 0.952, false);
  tab.rotation.x = -0.05;
  put(g, box(0.29, 0.086, 0.04, paper), 0, 0.468, 0.932, false).rotation.x = -0.72;
  g.rotation.y = -0.64;
  return g;
};

/** 消しゴム。白いゴムに紙のスリーブを巻き、二本線と星を刷る。 */
const eraser: Maker = (r, i) => {
  const g = prop(r),
    sleeve = mat(i % 2 ? '#295ABA' : '#514CA8', { rough: 0.58 });
  put(g, rbox(1.6, 0.475, 1.04, mat('#F7F0DF', { rough: 0.79 }), 0.1), 0, 0.238, 0);
  put(g, rbox(0.92, 0.515, 1.074, sleeve, 0.093), 0.19, 0.258, 0, false);
  for (const x of [-0.168, 0.547]) put(g, rbox(0.064, 0.527, 1.09, paper, 0.03), x, 0.264, 0, false);
  const star = new THREE.Shape();
  for (let j = 0; j < 10; j++) {
    const a = (j / 5 + 0.5) * Math.PI,
      rad = j % 2 ? 0.11 : 0.236;
    if (j) star.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else star.moveTo(0, rad);
  }
  star.closePath();
  put(g, new THREE.Mesh(new THREE.ShapeGeometry(star), paper), 0.19, 0.522, 0, false).rotation.x = -Math.PI / 2;
  for (const z of [-0.346, 0.346]) put(g, box(0.3, 0.01, 0.029, paper), 0.19, 0.519, z, false);
  g.rotation.y = i % 2 ? -0.47 : 0.42;
  return g;
};

/** 色鉛筆。六角の塗り軸、木の削り跡、色が読める太い芯。上の面にも軸の色を残す。 */
const pencil: Maker = (r, i) => {
  const g = prop(r),
    enamel = mat(PENCIL_COLORS[i % PENCIL_COLORS.length], { rough: 0.43 });
  put(
    g,
    turned(
      1,
      1,
      [
        [0, 0],
        [0.89, 0],
        [0.961, 0.057],
        [0.961, 0.995],
        [0.91, 1.064],
        [0.8, 1.11],
        [0, 1.11],
      ],
      6,
      enamel,
    ),
    0,
    0,
    0,
  );
  put(g, cyl(0.97, 0.97, 0.125, 6, paper), 0, 0.24, 0, false);
  put(g, cyl(0.971, 0.971, 0.044, 6, paper), 0, 0.384, 0, false);
  put(g, cyl(0.352, 0.812, 0.53, 6, mat('#F3D3A2', { rough: 0.76 })), 0, 1.375, 0);
  put(
    g,
    turned(
      1,
      1,
      [
        [0, 0],
        [0.362, 0],
        [0.11, 0.311],
        [0.061, 0.34],
        [0, 0.34],
      ],
      6,
      enamel,
    ),
    0,
    1.639,
    0,
  );
  g.rotation.y = i * 0.31;
  return g;
};

/** 図工のハサミ。丸い先と太い二つの持ち手、押し込んだ丸い留め具。 */
const scissors: Maker = (r, i) => {
  const g = prop(r),
    grip = mat(i % 2 ? '#345AB0' : '#CE464E', { rough: 0.34 }),
    steel = chrome();
  const profile = new THREE.Shape();
  profile.moveTo(-0.19, -0.095);
  profile.lineTo(0.79, -0.068);
  profile.bezierCurveTo(0.978, -0.062, 0.981, 0.087, 0.79, 0.101);
  profile.lineTo(-0.125, 0.154);
  profile.closePath();
  for (const side of [1, -1]) {
    const half = new THREE.Group();
    half.rotation.y = side * 0.53;
    g.add(half);
    const y = side > 0 ? 0.17 : 0.1;
    const blade = put(half, chamfer(profile, 0.064, steel, 0.015), 0, y, 0);
    blade.rotation.x = (-side * Math.PI) / 2;
    put(half, rbox(0.37, 0.132, 0.197, grip, 0.047), -0.28, y, 0);
    const loop = put(
      half,
      new THREE.Mesh(new THREE.TorusGeometry(0.257, 0.089, 8, 18), grip),
      -0.605,
      0.09,
      0.033 * side,
    );
    loop.scale.x = 1.1;
    loop.rotation.x = Math.PI / 2;
    const lip = put(
      half,
      new THREE.Mesh(new THREE.TorusGeometry(0.238, 0.022, 5, 16), paper),
      -0.605,
      0.17,
      0.033 * side,
      false,
    );
    lip.scale.x = 1.1;
    lip.rotation.x = Math.PI / 2;
  }
  put(g, cyl(0.144, 0.158, 0.085, 14, grip), 0, 0.231, 0);
  put(g, cyl(0.076, 0.085, 0.032, 12, steel), 0, 0.275, 0);
  g.rotation.y = 0.55 + i * 1.85;
  return g;
};

/** 絵の具のパレット。親指を通す穴を抜き、くびれのある白い板に、絵の具を丸く盛る。 */
const palette: Maker = (r) => {
  const g = prop(r);
  const board = new THREE.Shape();
  board.moveTo(-0.91, 0.05);
  board.bezierCurveTo(-0.87, 0.62, -0.55, 0.875, -0.29, 0.711);
  board.bezierCurveTo(0.02, 0.463, 0.056, 0.93, 0.49, 0.732);
  board.bezierCurveTo(1.01, 0.5, 1.15, -0.315, 0.47, -0.78);
  board.bezierCurveTo(-0.12, -1.12, -0.98, -0.75, -0.91, 0.05);
  const hole = new THREE.Path();
  hole.absellipse(-0.52, 0.387, 0.16, 0.125, 0, Math.PI * 2, false, 0.57);
  board.holes.push(hole);
  put(g, chamfer(board, 0.13, paper, 0.024), 0, 0.065, 0).rotation.x = -Math.PI / 2;
  const colors = ['#D24945', '#E7869C', '#8055B9', '#3254B6', '#458BD0', '#389058'];
  colors.forEach((color, k) => {
    const a = -0.86 + k * 0.77,
      x = Math.cos(a) * 0.688,
      z = Math.sin(a) * 0.666;
    const lip = put(g, cyl(0.186, 0.198, 0.028, 16, mat('#D6C8AC')), x, 0.143, z, false);
    lip.scale.x = 0.94;
    const dab = put(
      g,
      turned(
        1,
        1,
        [
          [0, 0],
          [0.174, 0],
          [0.16, 0.046],
          [0.087, 0.083],
          [0, 0.103],
        ],
        10,
        mat(color, { rough: 0.24 }),
      ),
      x,
      0.155,
      z,
      false,
    );
    dab.rotation.y = k;
    dab.scale.x = 0.86;
  });
  for (const side of [-1, 1]) {
    const stroke = put(
      g,
      cyl(0.19, 0.2, 0.012, 14, mat(side === 1 ? '#C78CB9' : '#919FE2')),
      side * 0.095,
      0.141 + side * 0.004,
      0.02,
      false,
    );
    stroke.scale.x = 1.46;
    stroke.rotation.y = 0.62;
  }
  const brush = new THREE.Group();
  const lay = (m: THREE.Mesh, x: number) => {
    put(brush, m, x, 0, 0).rotation.z = -Math.PI / 2;
  };
  lay(cyl(0.068, 0.043, 1.077, 9, mat('#AC4736')), -0.298);
  lay(cyl(0.079, 0.079, 0.24, 10, chrome()), 0.357);
  for (const x of [0.265, 0.399]) lay(cyl(0.085, 0.085, 0.025, 10, chrome()), x);
  lay(
    turned(
      1,
      1,
      [
        [0, 0],
        [0.068, 0],
        [0.088, 0.105],
        [0.069, 0.19],
        [0, 0.33],
      ],
      10,
      mat('#294F9C'),
    ),
    0.464,
  );
  brush.position.set(0, 0.305, 0.1);
  brush.rotation.y = 0.32;
  g.add(brush);
  return g;
};

/** 絵の具のチューブ。ゆるい扇形に並べる。色帯、細い縁、銀のかしめと黒い蓋。 */
const paints: Maker = (r, i) => {
  const g = prop(r);
  for (const side of [-1, 1]) {
    const t = new THREE.Group(),
      band = mat(PENCIL_COLORS[(i * 2 + (side > 0 ? 1 : 0)) % 6]);
    const lay = (m: THREE.Mesh, x: number, flat = 0.72) => {
      put(t, m, x, 0.187, 0).rotation.z = -Math.PI / 2;
      m.scale.x = flat;
    };
    lay(cyl(0.24, 0.255, 0.936, 12, paper), 0);
    lay(cyl(0.253, 0.259, 0.414, 12, band), -0.014);
    for (const x of [-0.314, 0.301]) lay(cyl(0.255, 0.258, 0.049, 12, band), x);
    lay(cyl(0.098, 0.24, 0.15, 12, paper), 0.543);
    lay(cyl(0.112, 0.119, 0.172, 10, mat(INK)), 0.678, 1);
    lay(cyl(0.121, 0.121, 0.044, 10, mat('#505168')), 0.735, 1);
    lay(cyl(0.255, 0.26, 0.168, 12, paper), -0.55, 0.45);
    put(t, rbox(0.129, 0.066, 0.54, mat('#CED0DC'), 0.024), -0.659, 0.187, 0);
    t.rotation.y = side * 0.2;
    t.position.z = side * 0.352;
    g.add(t);
  }
  g.rotation.y = i * 1.16;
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
