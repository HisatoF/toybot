/**
 * ワンオフ機体「ホップナイト」の形（ADR-281）。チェスのナイトの駒が、そのままぜんまいのおもちゃになった姿:
 * - 丸い台座（駒の足）の下に 4 つの車輪（ギャロップホイール）、後ろにぜんまいの鍵
 * - 馬の胸像が砲塔として相手を向く。主武器は胸から前へ出る
 * - 背負い物は、台座の後ろの左右に張り出した丸い台に載せる（胸像が回っても当たらない所）
 * - もんしょうシールドは、ふだんは横に畳み、踏み込み（溜めと突進）の間だけ台座の前へ出す（view.ts）
 * 量産の車体（vehicle.ts）と同じく、塗りは 1 色目が台座と胸像、2 色目が帯とたてがみ。模様は台座に刷り、エンブレムは盾の紋章になる
 */
import * as THREE from 'three';
import { bakeBody, bakeTurret, shadeShell } from './vehicle-assembly';
import type { Build } from '@toybot/types';
import { DEFAULT_PAINT, INK, LAMP, box, chrome, cyl, mat, ownMat, rbox, turned } from './look';
import { PATTERNS, emblem, printLivery } from './livery';
import { barrelFor, muzzlesOf } from './vehicle-arms';
import { poseGuard, type GuardSpot } from './vehicle-enamel';
import { horse } from './vehicle-horse';
import { crestShield } from './vehicle-lance';
import { wheelAxle, type Axle } from './vehicle-legs';
import { backPack } from './vehicle-packs';
import { windKey } from './vehicle-trim';

/** 砲塔の高さ・背負い物の台（前後, 高さ, 左右）・盾を畳む所と前に出す所（R に対する割合） */
const TURRET_Y = 0.95;
const PAD: [number, number, number] = [-1.04, 0.76, 0.72];
const SHIELD: readonly [GuardSpot, GuardSpot] = [
  { at: [0, 0.99, 1.22], turn: -Math.PI / 2, lean: 0.12, size: 1 },
  { at: [1.34, 0.56, 0], turn: 0, lean: 0.16, size: 0.82 },
];

/** 馬の胸像の砲塔（主武器つき）。返すのは砲塔・砲身と、被弾や溜めで光らせる塗り */
function bust(b: Pick<Build, 'frame' | 'main'>, R: number, c1: string, c2: string) {
  const turret = new THREE.Group();
  turret.position.y = TURRET_Y * R;
  const paint = ownMat(c1),
    steel = chrome(),
    ink = mat(INK, { rough: 0.6 }),
    accent = mat(c2, { rough: 0.35 });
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
  turret.add(horse(R, paint, accent));
  const barrel = barrelFor(b.main, R, b.frame);
  barrel.position.y = 0.19 * R;
  turret.add(barrel);
  const arm = bakeTurret(turret, barrel);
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

  // 突起を含め、回転中もタイヤの上端は 0.49R 未満。台座の下面は 0.52R。
  // 下へ伸ばすのは左右のタイヤの内側に収まる軸受けと歯車箱だけにする。
  const wheels: Axle[] = [];
  for (const x of [-0.55, 0.55]) {
    wheels.push(put(wheelAxle(0.235 * R, 0.245 * R, 0.86 * R), x, 0.235));
    put(cyl(0.067 * R, 0.067 * R, 1.56 * R, 8, steel), x, 0.235).rotation.x = Math.PI / 2;
    put(box(0.22 * R, 0.325 * R, 1.28 * R, ink), x, 0.38);
  }
  put(cyl(0.7 * R, 0.6 * R, 0.26 * R, 16, ink), 0, 0.4);
  put(cyl(0.31 * R, 0.27 * R, 0.056 * R, 10, steel), 0, 0.254);
  put(box(0.32 * R, 0.016 * R, 0.048 * R, ink), 0, 0.222).rotation.y = 0.65;
  body.add(
    turned(
      R,
      R,
      [
        [0, 0.52],
        [1.03, 0.52],
        [1.12, 0.55],
        [1.12, 0.58],
      ],
      20,
      ink,
    ),
  );

  // 台座: 駒の足（太い輪・2 色目の帯・くびれ）。模様は台座に刷る
  const plain = p.pat === 'none' || !PATTERNS[p.pat];
  const hullPaint = ownMat(plain ? p.c1 : '#FFFFFF', p.c1);
  const base = turned(
    R,
    R,
    [
      [1.12, 0.58],
      [1.17, 0.61],
      [1.17, 0.71],
      [1.12, 0.74],
      [1.04, 0.77],
      [1.03, 0.81],
      [0.96, 0.84],
      [0.84, 0.87],
      [0.7, 0.92],
      [0.64, TURRET_Y],
      [0, TURRET_Y],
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
  shadeShell(base, (TURRET_Y - 0.58) * R, hullPaint, 0.58 * R);
  body.add(
    turned(
      R,
      R,
      [
        [1.12, 0.74],
        [1.08, 0.76],
        [1.08, 0.8],
        [0.99, 0.836],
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
        0.66,
        Math.sin(a) * 1.18,
      );
    lamp.rotation.set(0, -a, Math.PI / 2);
    const rim = put(cyl(0.091 * R, 0.105 * R, 0.065 * R, 10, ink), Math.cos(a) * 1.16, 0.66, Math.sin(a) * 1.16);
    rim.rotation.copy(lamp.rotation);
  }
  const key = put(windKey(R), -1.155, 0.66);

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
    put(box(0.12 * R, 0.1 * R, 0.3 * R, steel), x, 0.81, z - 0.14);
  }

  const moving: THREE.Object3D[] = [turret, key, ...wheels];
  if (guardPart) moving.push(guardPart);
  if (subPack) moving.push(subPack);
  bakeBody(body, moving, key, subPack, guardPart);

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
