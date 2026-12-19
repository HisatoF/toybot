/**
 * ワンオフ機体「スピードレーサー」の形（ADR-282）。ブリキのロケットカーが、そのままぜんまいのおもちゃになった姿:
 * - 葉巻形の胴の先に 2 色目の鼻先、後ろに大きなロケットの噴射口（ほうきぼしロケット。噴射の炎はここから出る）
 * - 車輪は胴の外へ張り出した 4 つ（前が小さく、後ろが大きい）。上から見て、胴・車輪・V 字の尾びれで読める
 * - 操縦席から顔を出した操縦士が砲塔として相手を向く。主武器は操縦席の前から出る
 * - 背負い物は、前後の車輪の間の左右に張り出した板に載せる
 * 量産の車体（vehicle.ts）と同じく、塗りは 1 色目が胴と操縦席、2 色目が鼻先と尾びれ。模様は胴に刷り、エンブレムは鼻先の丸い番号札に貼る
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { DEFAULT_PAINT, INK, bake, chamfer, chrome, cyl, mat, ownMat, rbox, turned, turnedSurface } from './look';
import { PATTERNS, emblem, printLivery } from './livery';
import { armParts, barrelFor, muzzlesOf } from './vehicle-arms';
import { wheel } from './vehicle-legs';
import { backPack } from './vehicle-packs';
import { windKey } from './vehicle-trim';

const IVORY = '#F1EDE2';
/** 胴の軸の高さ・胴の前後の端・砲塔（操縦席）の位置と高さ（R に対する割合） */
const AXIS = 0.5;
const TAIL = -1.15;
const NOSE = 1.0;
const SEAT: [number, number] = [-0.1, 0.84];
/** 操縦士の頭の高さ（砲塔の底から） */
const HEAD = 0.44;
/** 背負い物の板（前後, 高さ, 左右） */
const PAD: [number, number, number] = [0.1, 0.34, 0.74];
/** 車輪（前後, 半径, 幅, 左右）: 前と後ろ */
const WHEELS: [number, number, number, number][] = [
  [0.84, 0.26, 0.2, 0.8],
  [-0.72, 0.34, 0.28, 0.84],
];
/** 胴の輪郭 [半径, 前後]（後ろ → 前） */
const BODY: [number, number][] = [
  [0, TAIL],
  [0.25, TAIL],
  [0.33, -0.9],
  [0.39, -0.4],
  [0.4, 0.1],
  [0.37, 0.55],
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
  const paint = ownMat(c1),
    ink = mat(INK, { rough: 0.6 }),
    accent = mat(c2, { rough: 0.35 });
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z = 0): T => (
    o.position.set(x * R, y * R, z * R),
    turret.add(o),
    o
  );
  // 操縦席（塗りの丸い胴）。主武器は、この前から出る
  turret.add(
    turned(
      R,
      R,
      [
        [0.42, 0],
        [0.4, 0.22],
        [0.3, 0.3],
        [0, 0.3],
      ],
      12,
      paint,
    ),
  );
  // 操縦士: 操縦席から出たヘルメットの頭。黒いゴーグル、2 色目のとさかと、後ろへなびくマフラー
  const ball = (r: number, m: THREE.Material) => {
    const o = new THREE.Mesh(new THREE.IcosahedronGeometry(r * R, 1), m);
    o.castShadow = true;
    return o;
  };
  put(ball(0.2, mat(IVORY, { rough: 0.3 })), -0.1, HEAD);
  put(rbox(0.1 * R, 0.1 * R, 0.3 * R, ink, 0.03 * R), 0.06, HEAD + 0.02);
  for (const s of [-1, 1]) put(ball(0.055, chrome()), 0.1, HEAD + 0.02, s * 0.075);
  put(rbox(0.28 * R, 0.12 * R, 0.07 * R, accent, 0.02 * R), -0.13, HEAD + 0.14);
  put(rbox(0.36 * R, 0.05 * R, 0.16 * R, accent, 0.015 * R), -0.36, HEAD - 0.02).rotation.z = -0.2;
  put(rbox(0.28 * R, 0.05 * R, 0.14 * R, accent, 0.015 * R), -0.63, HEAD + 0.07).rotation.z = -0.5;
  const barrel = barrelFor(b.main, R, b.frame);
  barrel.position.y = 0.12 * R;
  turret.add(barrel);
  bake(turret, { keep: [barrel] });
  // 動かす部品（名前つきの入れ物）は、砲身とは別に入れ物ごとにまとめる（vehicle.ts の buildTurret と同じ）
  const arm = armParts(barrel),
    armList = Object.values(arm);
  bake(barrel, { keep: armList });
  for (const o of armList) bake(o as THREE.Group, { keep: armList.filter((c) => c !== o) });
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
  const wheels: THREE.Object3D[] = [];
  for (const [x, rad, wid, z] of WHEELS) {
    for (const s of [-1, 1]) wheels.push(put(wheel(rad * R, wid * R, s, rad > 0.3), x, rad, s * z));
    put(cyl(0.05 * R, 0.05 * R, z * 2 * R, 6, steel), x, rad).rotation.x = Math.PI / 2;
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
      0.8 * R,
    );
  // 絵を刷った胴は bake でまとめない（材質が 1 台専用）
  hull.userData.keep = true;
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
  // ロケットの噴射口: 銀のらっぱと、黒い奥
  put(
    spindle(
      R,
      [
        [0, TAIL - 0.12],
        [0.17, TAIL - 0.12],
        [0.3, TAIL - 0.34],
        [0.33, TAIL - 0.34],
        [0.24, TAIL - 0.2],
        [0.19, TAIL - 0.1],
        [0.25, TAIL + 0.02],
      ],
      12,
      steel,
    ),
    0,
    AXIS,
  );
  put(cyl(0.18 * R, 0.18 * R, 0.02 * R, 12, ink), TAIL - 0.13, AXIS).rotation.z = Math.PI / 2;
  // 胴の横を通る銀の排気管
  for (const s of [-1, 1])
    put(cyl(0.05 * R, 0.05 * R, 1.1 * R, 6, steel), -0.4, 0.34, s * 0.36).rotation.z = Math.PI / 2;
  // V 字の尾びれ（2 色目。後ろへ流れた板を左右へ開く）
  for (const s of [-1, 1]) {
    const shape = new THREE.Shape();
    (
      [
        [-0.5, 0],
        [-1.12, 0],
        [-1.4, 0.6],
        [-1.1, 0.6],
      ] as [number, number][]
    ).forEach(([x, y], i) => (i ? shape.lineTo(x * R, y * R) : shape.moveTo(x * R, y * R)));
    shape.closePath();
    const fin = put(chamfer(shape, 0.08 * R, accent, 0.02 * R), 0, 0.72, s * 0.16);
    fin.rotation.x = s * 0.62;
  }
  // 鼻先の上の丸い番号札（エンブレムを貼る）
  const plate = put(cyl(0.25 * R, 0.25 * R, 0.14 * R, 12, mat(IVORY, { rough: 0.5 })), 0.62, AXIS + 0.28);
  plate.rotation.z = -0.1;
  const e = emblem(p.em, p.c2, 0.19 * R, b.name);
  if (e) put(e, 0.627, AXIS + 0.357).rotation.z = -0.1;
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
    k.scale.setScalar(packScale * 0.82);
    put(k, PAD[0], PAD[1], z);
    put(rbox(0.7 * R, 0.08 * R, 0.62 * R, ink, 0.03 * R), PAD[0], PAD[1] - 0.04, z * 0.86);
    if (name === b.sub) {
      port = k.position.clone().setY((PAD[1] + 0.4 * packScale * 0.82) * R);
      subPack = k;
    }
  }

  const moving: THREE.Object3D[] = [turret, key, ...wheels];
  if (subPack) moving.push(subPack);
  bake(body, { keep: moving });
  bake(key);
  if (subPack) bake(subPack);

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
