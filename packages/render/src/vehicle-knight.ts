/**
 * ワンオフ機体「ホップナイト」の形（ADR-281）。チェスのナイトの駒が、そのままぜんまいのおもちゃになった姿:
 * - 丸い台座（駒の足）の裾に 4 つの車輪（ギャロップホイール）を隠し、後ろにぜんまいの鍵
 * - 馬の胸像が砲塔として相手を向く。主武器は胸から前へ出る
 * - 背負い物は、台座の後ろの左右に張り出した丸い台に載せる（胸像が回っても当たらない所）
 * - もんしょうシールドは、ふだんは横に畳み、踏み込み（溜めと突進）の間だけ台座の前へ出す（view.ts）
 * 量産の車体（vehicle.ts）と同じく、塗りは 1 色目が台座と胸像、2 色目が帯とたてがみ。模様は台座に刷り、エンブレムは盾の紋章になる
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { DEFAULT_PAINT, INK, LAMP, bake, box, chamfer, chrome, cyl, mat, ownMat, rbox, turned } from './look';
import { PATTERNS, emblem, printLivery } from './livery';
import { armParts, barrelFor, muzzlesOf } from './vehicle-arms';
import { poseGuard, type GuardSpot } from './vehicle-enamel';
import { crestShield } from './vehicle-lance';
import { wheel } from './vehicle-legs';
import { backPack } from './vehicle-packs';
import { windKey } from './vehicle-trim';

type Pts = [number, number][];

/** 横から見た輪郭（R に対する割合）を厚み depth で押し出す */
function slab(R: number, pts: Pts, depth: number, m: THREE.Material, bevel: number): THREE.Mesh {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x * R, y * R) : s.moveTo(x * R, y * R)));
  s.closePath();
  return chamfer(s, depth * R, m, bevel * R);
}

const smooth = THREE.MathUtils.smoothstep;
/** 胸像の横顔（首の後ろ → 頭 → 鼻先 → あご → 胸） */
const BUST: Pts = [
  [-0.5, 0.1],
  [-0.57, 0.42],
  [-0.47, 0.78],
  [-0.27, 1.06],
  [-0.07, 1.22],
  [0.12, 1.26],
  [0.3, 1.19],
  [0.62, 0.98],
  [0.84, 0.8],
  [0.9, 0.68],
  [0.84, 0.56],
  [0.66, 0.56],
  [0.46, 0.66],
  [0.34, 0.6],
  [0.38, 0.4],
  [0.46, 0.1],
];
/** たてがみ（首の後ろのぎざぎざ） */
const MANE: Pts = [
  [-0.5, 0.3],
  [-0.74, 0.34],
  [-0.6, 0.52],
  [-0.8, 0.66],
  [-0.6, 0.8],
  [-0.7, 0.98],
  [-0.44, 1.02],
  [-0.48, 1.24],
  [-0.24, 1.18],
  [-0.18, 1.4],
  [0.0, 1.22],
  [-0.05, 1.15],
  [-0.22, 1.0],
  [-0.42, 0.74],
  [-0.5, 0.42],
];
/** 砲塔の高さ・背負い物の台（前後, 高さ, 左右）・盾を畳む所と前に出す所（R に対する割合） */
const TURRET_Y = 0.8;
const PAD: [number, number, number] = [-1.02, 0.56, 0.66];
const SHIELD: readonly [GuardSpot, GuardSpot] = [
  { at: [0.02, 0.84, 1.2], turn: -Math.PI / 2, lean: 0.2, size: 1 },
  { at: [1.2, 0.5, 0], turn: 0, lean: 0.6, size: 0.9 },
];

/** 馬の胸像の砲塔（主武器つき）。返すのは砲塔・砲身と、被弾や溜めで光らせる塗り */
function bust(b: Pick<Build, 'frame' | 'main'>, R: number, c1: string, c2: string) {
  const turret = new THREE.Group();
  turret.position.y = TURRET_Y * R;
  const paint = ownMat(c1),
    steel = chrome(),
    ink = mat(INK, { rough: 0.6 }),
    accent = mat(c2, { rough: 0.35 });
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z = 0): T => (
    o.position.set(x * R, y * R, z * R),
    turret.add(o),
    o
  );
  turret.add(
    turned(
      R,
      R,
      [
        [0.62, 0],
        [0.6, 0.07],
      ],
      16,
      ink,
    ),
    turned(
      R,
      R,
      [
        [0.6, 0.07],
        [0.55, 0.11],
        [0.3, 0.11],
      ],
      16,
      steel,
    ),
  );
  // 胸は厚く、鼻先と頭の上は薄く、ほおは少しふくらませる
  const head = slab(R, BUST, 0.6, paint, 0.07);
  const pos = head.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / R,
      y = pos.getY(i) / R;
    const k =
      (1 - 0.5 * smooth(x, 0.25, 0.9)) *
      (1 - 0.3 * smooth(y, 0.9, 1.3)) *
      (1 + 0.3 * (1 - smooth(y, 0.1, 0.55))) *
      (1 + 0.22 * Math.exp(-((x - 0.4) ** 2 + (y - 0.86) ** 2) / 0.04));
    pos.setZ(i, pos.getZ(i) * k);
  }
  head.geometry.computeVertexNormals();
  turret.add(head, slab(R, MANE, 0.16, accent, 0.03));
  const disc = (r: number, d: number, n: number, m: THREE.Material) => {
    const c = cyl(r * R, r * R, d * R, n, m);
    c.rotation.x = Math.PI / 2;
    return c;
  };
  for (const s of [-1, 1]) {
    const ear = put(cyl(0, 0.07 * R, 0.24 * R, 4, paint), 0.06, 1.34, s * 0.13);
    ear.rotation.z = -0.25;
    put(disc(0.055, 0.05, 8, mat('#FFFFFF', { rough: 0.2 })), 0.32, 1.02, s * 0.265);
    put(disc(0.03, 0.06, 6, ink), 0.335, 1.02, s * 0.27);
    put(disc(0.035, 0.04, 6, ink), 0.82, 0.7, s * 0.165);
    // くつわの留め金
    put(disc(0.07, 0.05, 8, steel), 0.5, 0.86, s * 0.33);
  }
  put(box(0.07 * R, 0.34 * R, 0.4 * R, accent), 0.7, 0.75).rotation.z = -0.68;
  const barrel = barrelFor(b.main, R, b.frame);
  barrel.position.y = 0.19 * R;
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
 * ホップナイトを body に組み立てて、動かす部品を返す（vehicle.ts の buildVehicle が、足回りの見た目の表の hull から呼ぶ）。
 * packScale は背負い物の倍率（量産の車体と同じ値）
 */
export function knightHull(b: Build, R: number, body: THREE.Group, packScale: number) {
  const p = b.paint ?? DEFAULT_PAINT;
  const steel = chrome(),
    ink = mat(INK, { rough: 0.6 }),
    accent = mat(p.c2, { rough: 0.35 });
  const put = <T extends THREE.Object3D>(o: T, x: number, y: number, z = 0): T => (
    o.position.set(x * R, y * R, z * R),
    body.add(o),
    o
  );

  // 足回り: 台座の裾から下半分だけ見える 4 つの車輪と、車輪の間をふさぐ黒い底
  const wheels: THREE.Object3D[] = [];
  for (const x of [-0.6, 0.6])
    for (const s of [-1, 1]) wheels.push(put(wheel(0.27 * R, 0.24 * R, s), x, 0.27, s * 0.76));
  put(cyl(1.06 * R, 1.06 * R, 0.12 * R, 20, ink), 0, 0.3);

  // 台座: 駒の足（太い輪・2 色目の帯・くびれ）。模様は台座に刷る
  const plain = p.pat === 'none' || !PATTERNS[p.pat];
  const hullPaint = ownMat(plain ? p.c1 : '#FFFFFF', p.c1);
  const base = turned(
    R,
    R,
    [
      [1.1, 0.3],
      [1.17, 0.36],
      [1.17, 0.46],
      [1.08, 0.52],
      [1.03, 0.55],
      [1.03, 0.6],
      [0.98, 0.63],
      [0.84, 0.68],
      [0.7, 0.76],
      [0.64, 0.8],
      [0, 0.8],
    ],
    20,
    hullPaint,
  );
  body.add(base);
  if (!plain)
    printLivery(
      base as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>,
      p.pat,
      p.c1,
      p.c2,
      2.34 * R,
      2.34 * R,
    );
  // 絵を刷った台座は bake でまとめない（材質が 1 台専用）
  base.userData.keep = true;
  body.add(
    turned(
      R,
      R,
      [
        [1.09, 0.515],
        [1.045, 0.545],
        [1.045, 0.605],
        [0.99, 0.635],
      ],
      20,
      accent,
    ),
  );
  // 前のライト（前後が分かるように）
  for (const s of [-1, 1]) {
    const a = s * 0.36,
      lamp = put(
        cyl(0.07 * R, 0.07 * R, 0.05 * R, 8, mat(LAMP, { emissive: '#B8A040' })),
        Math.cos(a) * 1.18,
        0.41,
        Math.sin(a) * 1.18,
      );
    lamp.rotation.set(0, -a, Math.PI / 2);
  }
  const key = put(windKey(R), -1.16, 0.42);

  const { turret, barrel, arm, paint } = bust(b, R, p.c1, p.c2);
  body.add(turret);

  // 背負い物: 左がサブ、右が装置（量産の車体と同じ並び）。サブの背負い物の上が発射口
  let back = 0,
    port: THREE.Vector3 | null = null,
    subPack: THREE.Group | null = null;
  for (const name of [b.sub, b.device]) {
    const k = backPack(name, R);
    if (!k) continue;
    const z = (back++ ? 1 : -1) * PAD[2];
    k.scale.setScalar(packScale);
    put(k, PAD[0], PAD[1], z);
    put(cyl(0.44 * R, 0.44 * R, 0.08 * R, 12, ink), PAD[0], PAD[1] - 0.04, z);
    put(rbox(0.5 * R, 0.12 * R, 0.4 * R, ink, 0.03 * R), PAD[0] + 0.3, PAD[1] - 0.1, z * 0.86);
    if (name === b.sub) {
      port = k.position.clone().setY((PAD[1] + 0.4 * packScale) * R);
      subPack = k;
    }
  }

  // もんしょうシールド: エンブレムが紋章になる。台座の横の金具に掛けておく
  let guardPart: THREE.Group | null = null;
  if (b.defense === 'crest') {
    guardPart = crestShield(R, p.c1, p.c2, emblem(p.em, p.c2, 0.3 * R, b.name));
    const [x, , z] = SHIELD[0].at;
    poseGuard(guardPart, SHIELD[0], R);
    body.add(guardPart);
    put(box(0.12 * R, 0.1 * R, 0.3 * R, steel), x, 0.6, z - 0.14);
  }

  const moving: THREE.Object3D[] = [turret, key, ...wheels];
  if (guardPart) moving.push(guardPart);
  if (subPack) moving.push(subPack);
  bake(body, { keep: moving });
  bake(key);
  if (guardPart) bake(guardPart);
  if (subPack) bake(subPack);

  return {
    turret,
    barrel,
    spin: arm.spin ?? null,
    arm,
    wheels,
    treads: [],
    jets: [],
    key,
    antenna: null,
    fans: [],
    hover: false,
    muzzles: muzzlesOf(b.main, R, b.frame),
    port,
    subPack,
    paints: [paint, hullPaint],
    guardPart,
    guardSpots: guardPart ? SHIELD : null,
    guardOnLunge: true,
  };
}
