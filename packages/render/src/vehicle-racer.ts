/**
 * ワンオフ機体「スピードレーサー」の形（ADR-282）。ブリキのロケットカーが、そのままぜんまいのおもちゃになった姿:
 * - 葉巻形の胴の先に 2 色目の鼻先、後ろに大きなロケットの噴射口（ほうきぼしロケット。噴射の炎はここから出る）
 * - 車輪は胴の外へ張り出した 4 つ（前が小さく、後ろが大きい）。上から見て、胴・車輪・V 字の尾びれで読める
 * - 操縦席から顔を出した操縦士が砲塔として相手を向く。主武器は操縦席の前から出る
 * - 背負い物は、前後の車輪の間の左右に張り出した板に載せる
 * 量産の車体（vehicle.ts）と同じく、塗りは 1 色目が胴と操縦席、2 色目が鼻先と尾びれ。模様は胴に刷り、エンブレムは鼻先の丸い番号札に貼る
 */
import * as THREE from 'three';
import { bakeBody, bakeTurret, shadeShell } from './vehicle-assembly';
import type { Build } from '@toybot/types';
import { DEFAULT_PAINT, INK, box, chamfer, chrome, cyl, mat, ownMat, rbox, turned, turnedSurface } from './look';
import { PATTERNS, emblem, printLivery } from './livery';
import { barrelFor, muzzlesOf } from './vehicle-arms';
import { wheelAxle, type Axle } from './vehicle-legs';
import { backPack } from './vehicle-packs';
import { driver } from './vehicle-pilot';
import { windKey } from './vehicle-trim';

const IVORY = '#F1EDE2';
/** 胴の軸の高さ・胴の前後の端・砲塔（操縦席）の位置と高さ（R に対する割合） */
const AXIS = 0.5;
const TAIL = -1.15;
const NOSE = 1.0;
const SEAT: [number, number] = [0, 0.85];
/** 背負い物の板（前後, 高さ, 左右） */
const PAD: [number, number, number] = [0.065, 0.325, 0.835];
/** 車輪（前後, 半径, 幅, 左右）: 前と後ろ */
const WHEELS: [number, number, number, number][] = [
  [0.864, 0.273, 0.219, 0.809],
  [-0.784, 0.351, 0.298, 0.855],
];
/** 胴の輪郭 [半径, 前後]（後ろ → 前） */
const BODY: [number, number][] = [
  [0, TAIL],
  [0.25, TAIL],
  [0.33, -0.9],
  [0.426, -0.4],
  [0.44, 0.1],
  [0.389, 0.55],
  [0.3, NOSE],
];

/** 前後（x）を軸にした回転体。輪郭は [半径, 前後]。上下を少しつぶして、低く構えた胴にする */
function spindle(R: number, profile: [number, number][], sides: number, m: THREE.Material, shift = 0): THREE.Mesh {
  const g = turnedSurface(
    profile.map(([r, x]) => new THREE.Vector2(r * R, (x - shift) * R)),
    sides,
  );
  g.rotateZ(-Math.PI / 2);
  g.scale(1, 0.92, 1);
  g.computeVertexNormals();
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  return mesh;
}

/** 操縦士の砲塔（主武器つき）。返すのは砲塔・砲身と、被弾や溜めで光らせる塗り */
function pilot(b: Pick<Build, 'frame' | 'main'>, R: number, c1: string, c2: string) {
  const turret = new THREE.Group();
  turret.position.set(SEAT[0] * R, SEAT[1] * R, 0);
  const paint = ownMat(c1);
  turret.add(driver(R, paint, mat(c2, { rough: 0.35 })));
  const barrel = barrelFor(b.main, R, b.frame);
  barrel.position.y = 0.24 * R;
  turret.add(barrel);
  const arm = bakeTurret(turret, barrel);
  return { turret, barrel, arm, paint };
}

/**
 * スピードレーサーを body に組み立てて、動かす部品を返す（vehicle.ts の buildVehicle が、足回りの見た目の表の hull から呼ぶ）。
 * packScale は背負い物の倍率（量産の車体と同じ値）
 */
export function racerHull(b: Build, R: number, body: THREE.Group, packScale: number) {
  const p = b.paint ?? DEFAULT_PAINT;
  const steel = chrome(),
    ink = mat(INK, { rough: 0.6 }),
    accent = mat(p.c2, { rough: 0.35 });
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z = 0): T => (
    o.position.set(x * R, y * R, z * R),
    body.add(o),
    o
  );

  // 足回り: 胴の外へ張り出した 4 つの車輪と、銀の車軸
  const wheels: Axle[] = [];
  for (const [x, rad, wid, z] of WHEELS) {
    wheels.push(put(wheelAxle(rad * R, wid * R, z * R, rad > 0.3), x, rad));
    put(cyl(0.058 * R, 0.058 * R, (z * 2 - wid * 0.7) * R, 8, steel), x, rad).rotation.x = Math.PI / 2;
    // 車輪の根元に二本のアームを渡す。車輪が前後で違う大きさでも内側に届く。
    for (const s of [-1, 1]) {
      const arm = put(box(0.095 * R, 0.066 * R, 0.54 * R, ink), x - Math.sign(x) * 0.132, rad + 0.054, s * 0.476);
      arm.rotation.set(s * 0.27, s * Math.sign(x) * 0.54, 0);
      put(cyl(0.1 * R, 0.1 * R, 0.14 * R, 8, ink), x, rad, s * 0.66).rotation.x = Math.PI / 2;
    }
  }

  // 胴: 葉巻形。模様は胴に刷る
  const plain = p.pat === 'none' || !PATTERNS[p.pat];
  const hullPaint = ownMat(plain ? p.c1 : '#FFFFFF', p.c1);
  const mid = (TAIL + NOSE) / 2;
  const hull = put(spindle(R, BODY, 12, hullPaint, mid), mid, AXIS);
  if (!plain)
    printLivery(
      hull as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>,
      p.pat,
      p.c1,
      p.c2,
      (NOSE - TAIL) * R,
      0.88 * R,
    );
  shadeShell(hull, 0.81 * R, hullPaint, -0.405 * R);
  // 鼻先（2 色目のとんがり）と、境目の銀の輪、先の銀の玉
  put(
    spindle(
      R,
      [
        [0.3, NOSE],
        [0.22, 1.2],
        [0.1, 1.36],
        [0, 1.4],
      ],
      12,
      accent,
    ),
    0,
    AXIS,
  );
  put(
    spindle(
      R,
      [
        [0.3, NOSE - 0.03],
        [0.325, NOSE - 0.03],
        [0.325, NOSE + 0.03],
        [0.3, NOSE + 0.03],
      ],
      12,
      steel,
    ),
    0,
    AXIS,
  );
  const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.07 * R, 1), steel);
  tip.castShadow = true;
  put(tip, 1.41, AXIS);
  // 前翼と左右の小さな翼端板。タイヤの内側にすきまを空ける。
  put(box(0.3 * R, 0.072 * R, 1.17 * R, ink), 1.127, 0.232).rotation.z = -0.138;
  put(box(0.063 * R, 0.074 * R, 1.18 * R, accent), 1.254, 0.222).rotation.z = -0.138;
  for (const s of [-1, 1]) {
    const plate = new THREE.Shape();
    plate.moveTo(0.927 * R, 0.333 * R);
    plate.lineTo(1.118 * R, 0.324 * R);
    plate.lineTo(1.331 * R, 0.213 * R);
    plate.lineTo(1.311 * R, 0.154 * R);
    plate.lineTo(1.018 * R, 0.154 * R);
    plate.closePath();
    put(chamfer(plate, 0.05 * R, mat(p.c1), 0.012 * R), 0, 0, s * 0.562);
    put(cyl(0.035 * R, 0.035 * R, 0.064 * R, 6, steel), 1.099, 0.245, s * 0.562).rotation.x = Math.PI / 2;
  }
  // ロケットの噴射口: 銀のらっぱと、黒い奥
  put(
    spindle(
      R,
      [
        [0.304, TAIL - 0.34],
        [0.351, TAIL - 0.34],
        [0.351, TAIL - 0.283],
        [0.268, TAIL - 0.17],
        [0.224, TAIL - 0.08],
        [0.27, TAIL + 0.035],
      ],
      12,
      steel,
    ),
    0,
    AXIS,
  );
  put(
    spindle(
      R,
      [
        [0, TAIL - 0.15],
        [0.175, TAIL - 0.15],
        [0.304, TAIL - 0.34],
      ],
      12,
      ink,
    ),
    0,
    AXIS,
  );
  put(
    spindle(
      R,
      [
        [0.118, TAIL - 0.17],
        [0.168, TAIL - 0.18],
        [0.19, TAIL - 0.17],
      ],
      12,
      mat('#E4623B'),
    ),
    0,
    AXIS,
  );
  put(
    spindle(
      R,
      [
        [0.242, TAIL - 0.103],
        [0.269, TAIL - 0.075],
        [0.295, TAIL + 0.06],
        [0.264, TAIL + 0.08],
      ],
      12,
      ink,
    ),
    0,
    AXIS,
  );
  // 銀の排気管と、胴の側面にある細い吸気口。
  for (const s of [-1, 1]) {
    put(
      spindle(
        R,
        [
          [0.04, -1.092],
          [0.079, -1.092],
          [0.079, -0.998],
          [0.048, -0.935],
          [0.048, 0.12],
        ],
        8,
        steel,
      ),
      0,
      0.373,
      s * 0.39,
    );
    put(cyl(0.046 * R, 0.046 * R, 0.02 * R, 8, ink), -1.09, 0.373, s * 0.39).rotation.z = Math.PI / 2;
    for (let i = 0; i < 3; i++) {
      const vent = put(box(0.044 * R, 0.168 * R, 0.035 * R, ink), 0.483 + i * 0.088, 0.514, s * (0.385 - i * 0.013));
      vent.rotation.z = -0.346;
    }
  }
  // V 字の尾びれ（2 色目。後ろへ流れた板を左右へ開く）
  for (const s of [-1, 1]) {
    const shape = new THREE.Shape();
    (
      [
        [-0.48, -0.03],
        [-1.082, -0.03],
        [-1.446, 0.622],
        [-1.38, 0.67],
        [-1.199, 0.647],
      ] as [number, number][]
    ).forEach(([x, y], i) => (i ? shape.lineTo(x * R, y * R) : shape.moveTo(x * R, y * R)));
    shape.closePath();
    const fin = put(chamfer(shape, 0.074 * R, accent, 0.016 * R), 0, 0.693, s * 0.186);
    fin.rotation.x = s * 0.69;
    const stripe = box(0.097 * R, 0.484 * R, 0.086 * R, mat(p.c1));
    stripe.position.set(-1.099 * R, 0.355 * R, 0);
    stripe.rotation.z = 0.66;
    fin.add(stripe);
  }
  // 鼻先の上の丸い番号札（エンブレムを貼る）
  const plate = new THREE.Group();
  plate.add(
    turned(
      R,
      R,
      [
        [0.25, -0.059],
        [0.268, 0.009],
        [0.242, 0.041],
        [0, 0.041],
      ],
      14,
      ink,
    ),
  );
  put(plate, 0.757, AXIS + 0.328).rotation.z = -0.214;
  const disc = cyl(0.22 * R, 0.227 * R, 0.026 * R, 14, mat(IVORY));
  plate.add(disc);
  disc.position.y = 0.049 * R;
  const e = emblem(p.em, p.c2, 0.197 * R, b.name);
  if (e) {
    plate.add(e);
    e.position.y = 0.064 * R;
  }
  // ぜんまいの鍵（尾びれの間から後ろへ）
  const key = put(windKey(R), TAIL + 0.14, AXIS + 0.42);
  key.scale.setScalar(0.8);

  const { turret, barrel, arm, paint } = pilot(b, R, p.c1, p.c2);
  body.add(turret);

  // 背負い物: 左がサブ、右が装置（量産の車体と同じ並び）。前後の車輪の間に張り出した板に載せる。サブの背負い物の上が発射口
  let back = 0,
    port: THREE.Vector3 | null = null,
    subPack: THREE.Group | null = null;
  for (const name of [b.sub, b.device]) {
    const k = backPack(name, R);
    if (!k) continue;
    const z = (back++ ? 1 : -1) * PAD[2];
    k.scale.setScalar(packScale * 0.73);
    put(k, PAD[0], PAD[1], z);
    put(rbox(0.7 * R, 0.08 * R, 0.62 * R, ink, 0.03 * R), PAD[0], PAD[1] - 0.04, z * 0.86);
    if (name === b.sub) {
      port = k.position.clone().setY((PAD[1] + 0.4 * packScale * 0.73) * R);
      subPack = k;
    }
  }

  const moving: THREE.Object3D[] = [turret, key, ...wheels];
  if (subPack) moving.push(subPack);
  bakeBody(body, moving, key, subPack);

  return {
    turret,
    barrel,
    spin: arm.spin ?? null,
    arm,
    wheels,
    treads: [],
    // ほうきぼしロケットの噴射口（噴射の炎が出る所）
    jets: [new THREE.Vector3((TAIL - 0.34) * R, AXIS * R, 0)],
    key,
    antenna: null,
    fans: [],
    hover: false,
    muzzles: muzzlesOf(b.main, R, b.frame),
    port,
    subPack,
    paints: [paint, hullPaint],
    guardPart: null,
    guardSpots: null,
  };
}
