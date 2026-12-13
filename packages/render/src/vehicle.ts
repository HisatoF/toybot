/**
 * マシン1台のローポリの形（ADR-055〜057、ADR-090）。
 * 形は大きさとパーツで決まり全員共通、塗り（色・模様・エンブレム）だけが自由。
 * 前が +x、上が +y。大きさは体の半径 R を単位にする。
 *
 * 見た目の作り（ぜんまいで動くブリキとプラスチックのおもちゃ）:
 * - 塗りはつやのあるプラスチック、砲身や金具は銀の金属、タイヤはつや消しのゴム
 * - 後ろにぜんまいの鍵、上面にねじ、前後にバンパーとライト（vehicle-trim・vehicle-legs・vehicle-arms）
 * - 動かない部品は1つにまとめて描く（look.ts の bake）。動かす部品だけを VehicleRig で返す
 */
import * as THREE from 'three';
import type { Build, FrameSize } from '@toybot/types';
import { buggyDetails, heavyDetails } from './details';
import {
  DEFAULT_PAINT,
  GLASS,
  INK,
  GLOW,
  LAMP,
  METAL,
  bake,
  chamfer,
  chrome,
  contactShadow,
  cyl,
  mat,
  ownMat,
  rbox,
} from './look';
import { DEFENSE_LOOKS, armParts, barrelFor, guardPlate, muzzlesOf } from './vehicle-arms';
import { backPack } from './vehicle-packs';
import { buildHover } from './vehicle-hover';
import { buildLegs, legLook, trackEdge, type Tread } from './vehicle-legs';
import { PATTERNS, emblem, printLivery } from './livery';
import { windKey } from './vehicle-trim';

/** 動かす部品への手がかり */
export interface VehicleRig {
  root: THREE.Group;
  /** 跳ねる・傾く部分（足元の輪は含まない） */
  body: THREE.Group;
  /** 相手を向く砲塔 */
  turret: THREE.Group;
  /** 砲身（撃つと後ろへ下がる） */
  barrel: THREE.Group;
  /** 砲身の中で回る部品（ドリルの刃。rotation.x で回す）。なければ null */
  spin: THREE.Object3D | null;
  /** 砲身の中で動かす部品（振る腕 swing・伸びる柄 slide と slide2・杭 stake。melee-move.ts が動かす）。ない武器は空 */
  arm: ReturnType<typeof armParts>;
  /** 回る車輪（向きは z 軸） */
  wheels: THREE.Object3D[];
  /** 履帯の上を流れる爪 */
  treads: Tread[];
  /** ぜんまいの鍵（rotation.x で回す） */
  key: THREE.Group;
  /** アンテナ（根元を中心に揺らす）。ない車体は null */
  antenna: THREE.Group | null;
  /** ホバーの送風機の羽根（rotation.x で回す）。ホバーでなければ空 */
  fans: THREE.Object3D[];
  /** ホバーか（浮いて揺れる動きにする） */
  hover: boolean;
  /** 主武器の砲口（砲身から見た位置）。発射の光と、弾が見え始める位置 */
  muzzles: THREE.Vector3[];
  /** サブ武器の発射口（車体から見た位置。背負い物の上）。なければ null */
  port: THREE.Vector3 | null;
  /** サブ武器の背負い物（回転台に載っていて、記録の sface の向きへ回る。ADR-229）。なければ null */
  subPack: THREE.Group | null;
  /** 被弾・溜めで光らせる塗りの材質（砲塔など単色の所と、模様を刷った車体） */
  paints: THREE.MeshStandardMaterial[];
  /** 構えで前に出す盾・反射板 */
  guardPart: THREE.Group | null;
  /** 足元の陣営の輪 */
  ring: THREE.Mesh;
  /** 体の半径 */
  R: number;
}

/**
 * 車体の大きさの表（data の frames と同じ名前）。長さ・幅・高さ・床からの高さ（R に対する割合）。
 * 形そのものは hullOf、大きさごとの飾りは details.ts
 */
export const BODY: Record<FrameSize, { len: number; wid: number; hgt: number; lift: number }> = {
  S: { len: 2.5, wid: 1.24, hgt: 0.45, lift: 0.35 },
  M: { len: 2.4, wid: 1.7, hgt: 0.7, lift: 0.32 },
  L: { len: 1.85, wid: 1.64, hgt: 0.8, lift: 0.3 },
};

/**
 * 背負い物（サブ・装置）の大きさと置き場所（ADR-195）。大きさは背負い物の元の寸法（vehicle-packs.ts）に対する倍率。
 * 置き場所は [前後, 左右]（R に対する割合）。前後はバギーと装甲車が車体の後ろの端から、重機が車体のまん中から
 */
export const PACK_SCALE = 1.5;
const PACK_AT: Record<FrameSize, [number, number]> = { S: [0.45, 0.43], M: [0.42, 0.47], L: [0.62, 0.72] };

/** 車体（塗りの面）。バギーはくさび形、装甲車は前が斜めの箱、重機は角の丸い箱 */
function hullOf(frame: FrameSize, L: number, W: number, H: number, R: number, paint: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  if (frame === 'S') {
    shape.moveTo(-L / 2, 0);
    shape.lineTo(L / 2, 0);
    shape.lineTo(L / 2, H * 0.45);
    shape.lineTo(L * 0.1, H);
    shape.lineTo(-L / 2, H);
    shape.closePath();
    return chamfer(shape, W, paint, 0.06 * R);
  }
  if (frame === 'M') {
    // 前が斜めに落ちる箱。後ろも少し落として、おもちゃらしい丸みを出す
    shape.moveTo(-L / 2, 0);
    shape.lineTo(L / 2, 0);
    shape.lineTo(L / 2, H * 0.5);
    shape.lineTo(L / 2 - 0.38 * R, H);
    shape.lineTo(-L / 2 + 0.12 * R, H);
    shape.lineTo(-L / 2, H * 0.78);
    shape.closePath();
    return chamfer(shape, W, paint, 0.07 * R);
  }
  const hull = rbox(L, H, W, paint, 0.12 * R);
  hull.geometry.translate(0, H / 2, 0);
  return hull;
}

export function buildVehicle(b: Build, R: number, sideColor: string): VehicleRig {
  const p = b.paint ?? DEFAULT_PAINT;
  const spec = BODY[b.frame];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const paint = ownMat(p.c1);
  const steel = chrome();
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T => (
    o.position.set(x, y, z),
    body.add(o),
    o
  );

  // 足元の陣営の輪（ADR-055: 陣営は塗りではなく輪で示す）
  const ring = new THREE.Mesh(
    new THREE.RingGeometry(R * 1.55, R * 1.8, 32),
    new THREE.MeshBasicMaterial({ color: sideColor, transparent: true, opacity: 0.9 }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.6;
  root.add(ring);
  // 接地の影
  const shadow = contactShadow(R * 1.7);
  shadow.position.y = 0.3;
  root.add(shadow);

  const L = spec.len * R,
    W = spec.wid * R,
    H = spec.hgt * R,
    y0 = spec.lift * R,
    x0 = b.frame === 'L' ? -0.12 * R : 0,
    top = y0 + H,
    // 車体の縁の面取りの分（押し出しの形は面取りの分だけ外へ太る）。lid が本当の上の面
    edge = b.frame === 'S' ? 0.06 * R : b.frame === 'M' ? 0.07 * R : 0,
    lid = top + edge,
    rear = x0 - L / 2,
    nose = x0 + L / 2;

  // 足回り
  const leg = legLook(b.legs);
  const hover = leg.base === 'hover';
  // 重機は重いので、車輪の足回りでも履帯で描く
  const tracked = leg.base === 'tracks' || (b.frame === 'L' && !hover);
  // 足回りが「履帯」のときだけ帯を幅広にする（重機がほかの足回りを履帯で描くときと、帯の幅で見分ける）
  const wide = leg.base === 'tracks';
  const hullBox = { top: spec.lift + spec.hgt, halfW: spec.wid / 2 };
  const base = hover ? 'hover' : tracked ? 'tracks' : 'wheels';
  const legs = buildLegs(body, base, leg.trim, b.frame, R, rear, spec.lift, hullBox, wide);
  const defense = DEFENSE_LOOKS[b.defense] ?? 'none';
  const fans = hover ? buildHover(body, R, L, W, x0, top, rear, p.c2) : [];

  // 車体（塗り）と、下の台（車体と足回りの間を埋める黒い板）。模様は車体の塗りに刷る（livery.ts）
  const plain = p.pat === 'none' || !PATTERNS[p.pat];
  const hullPaint = ownMat(plain ? p.c1 : '#FFFFFF');
  const hull = add(hullOf(b.frame, L, W, H, R, hullPaint), x0, y0, 0);
  if (!plain)
    printLivery(hull as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>, p.pat, p.c1, p.c2, L, W);
  if (!hover) add(rbox(L * 0.9, y0 * 0.7, W * 0.8, mat(INK, { rough: 0.7 }), 0.04 * R), x0, y0 * 0.68, 0);
  if (defense === 'plate') {
    // ぶあつい鉄板: 車体の前と左右をふさぐ、厚い暗い板（鋲なし・縁が太い）
    const plate = mat('#5D6470', { rough: 0.55 });
    for (const s of [-1, 1])
      add(rbox(L * 0.95, H * 0.85, 0.3 * R, plate, 0.08 * R), x0, y0 + H * 0.45, s * (W / 2 + 0.13 * R));
    add(rbox(0.3 * R, H * 0.8, W * 1.05, plate, 0.08 * R), x0 + L / 2 + 0.1 * R, y0 + H * 0.42, 0);
  } else if (defense === 'sponge') {
    // スポンジ装甲: 車体の左右と前に貼った、やわらかい黄緑のスポンジ（角の丸い厚い板に、黒い穴）
    const foam = mat('#B5D67A', { rough: 0.9 });
    for (const s of [-1, 1]) {
      add(rbox(L * 0.8, H * 0.9, 0.34 * R, foam, 0.14 * R), x0, y0 + H * 0.5, s * (W / 2 + 0.15 * R));
      for (const [fx, fy] of [
        [-0.25, 0.35],
        [0.05, 0.7],
        [0.28, 0.4],
      ])
        add(
          cyl(0.07 * R, 0.07 * R, 0.04 * R, 6, mat(INK)),
          x0 + fx * L,
          y0 + H * fy,
          s * (W / 2 + 0.33 * R),
        ).rotation.x = Math.PI / 2;
    }
    add(rbox(0.3 * R, H * 0.7, W * 0.9, foam, 0.12 * R), x0 + L / 2 + 0.12 * R, y0 + H * 0.4, 0);
  } else if (defense === 'armor')
    for (const s of [-1, 1]) {
      // 追加装甲: 大きな鋲を2段に打った明るい板。上の縁を車体より高くして、上から見ても左右の壁として読める
      add(
        rbox(L * 0.84, H * 0.8 + 0.14 * R, 0.2 * R, mat('#8A91AD'), 0.05 * R),
        x0 + 0.06 * R,
        y0 + H * 0.6,
        s * (W / 2 + 0.07 * R),
      );
      for (const fx of [-0.32, 0, 0.32])
        for (const fy of [0.34, 0.86]) {
          const rivet = cyl(0.085 * R, 0.085 * R, 0.06 * R, 6, steel);
          rivet.rotation.x = Math.PI / 2;
          add(rivet, x0 + 0.06 * R + fx * L, y0 + H * fy, s * (W / 2 + 0.18 * R));
        }
    }
  else if (b.frame !== 'S')
    // 側面の帯（2色目）。横から見ても塗りの組み合わせが分かる
    for (const s of [-1, 1])
      add(rbox(L * 0.82, H * 0.22, 0.08 * R, mat(p.c2), 0.03 * R), x0 - 0.04 * R, y0 + H * 0.3, s * (W / 2 + 0.02 * R));

  // 運転席・ライト・バンパー
  const glass = mat(GLASS, { rough: 0.08, metal: 0.35 });
  if (b.frame === 'S') {
    add(rbox(0.3 * R, 0.4 * R, 0.76 * R, glass, 0.05 * R), 0.3 * R, top + 0.1 * R, 0);
  } else if (b.frame === 'M') {
    // 斜めの前面にのぞき窓
    const g = add(rbox(0.08 * R, 0.3 * R, 1.0 * R, glass, 0.03 * R), L / 2 - 0.19 * R, y0 + H * 0.76, 0);
    g.rotation.z = Math.atan2(0.38 * R, H * 0.5);
    // 横の排気管
    const pipe = cyl(0.06 * R, 0.06 * R, 0.7 * R, 6, steel);
    pipe.rotation.z = Math.PI / 2;
    add(pipe, -0.55 * R, y0 + H * 0.72, -(W / 2 + 0.08 * R));
  } else {
    add(rbox(0.7 * R, 0.7 * R, 1.1 * R, mat(METAL), 0.08 * R), -0.65 * R, top + 0.35 * R, 0);
    add(rbox(0.72 * R, 0.3 * R, 0.8 * R, glass, 0.04 * R), -0.65 * R, top + 0.45 * R, 0);
    // 排土板（金属の刃と、後ろの腕）
    const blade = add(rbox(0.22 * R, 0.8 * R, 2.4 * R, mat(METAL), 0.06 * R), 1.1 * R, 0.45 * R, 0);
    blade.rotation.z = -0.15;
    const edge = add(rbox(0.1 * R, 0.14 * R, 2.42 * R, steel, 0.03 * R), 1.22 * R, 0.1 * R, 0);
    edge.rotation.z = -0.15;
  }
  const lampX = b.frame === 'L' ? 0.72 * R : b.frame === 'M' ? L / 2 + 0.02 * R : L / 2 - 0.05 * R;
  for (const s of [-1, 1]) {
    const bezel = cyl(0.14 * R, 0.14 * R, 0.08 * R, 8, steel);
    bezel.rotation.z = Math.PI / 2;
    add(bezel, lampX - 0.02 * R, y0 + H * 0.4, s * 0.42 * R);
    const l = cyl(0.1 * R, 0.1 * R, 0.1 * R, 8, mat(LAMP, { emissive: '#B8A040' }));
    l.rotation.z = Math.PI / 2;
    l.castShadow = false;
    add(l, lampX + 0.01 * R, y0 + H * 0.4, s * 0.42 * R);
    // 後ろの赤い灯
    const tail = rbox(0.06 * R, 0.1 * R, 0.16 * R, mat('#E05A4F', { emissive: '#7A1A14' }), 0.02 * R);
    tail.castShadow = false;
    add(tail, rear - 0.01 * R, y0 + H * 0.55, s * (W / 2 - 0.2 * R));
  }
  if (b.frame !== 'L') add(rbox(0.1 * R, 0.13 * R, W * 0.92, steel, 0.04 * R), nose + 0.03 * R, y0 + 0.07 * R, 0);
  add(rbox(0.1 * R, 0.13 * R, W * 0.92, steel, 0.04 * R), rear - 0.03 * R, y0 + 0.07 * R, 0);
  // 上面の四隅のねじ（成形品を留めるねじ）
  const sx = b.frame === 'S' ? [-0.44, -0.08] : b.frame === 'M' ? [-0.4, 0.28] : [-0.4, 0.4];
  for (const fx of sx)
    for (const s of [-1, 1])
      add(cyl(0.05 * R, 0.05 * R, 0.03 * R, 6, steel), x0 + fx * L, lid + 0.015 * R, s * (W / 2 - 0.14 * R));

  // 大きさごとの飾り
  const size = { L, W, H, y0, R, x0, c2: p.c2 };
  if (b.frame === 'S') buggyDetails(body, size, !hover);
  else if (b.frame === 'L') heavyDetails(body, size, tracked ? trackEdge('L', wide) : 0);

  // サブ・装置（背負い物）。試合の大きさでも何を積んでいるか読めるよう PACK_SCALE 倍で、決まった場所に載せる:
  // バギーと装甲車は後ろの上、重機は運転台があるので前の左右。左がサブ、右が装置。サブの背負い物の上が発射口
  let back = 0;
  let port: THREE.Vector3 | null = null,
    subPack: THREE.Group | null = null;
  const [px, pz] = PACK_AT[b.frame];
  for (const key of [b.sub, b.device]) {
    const k = backPack(key, R);
    if (!k) continue;
    k.scale.setScalar(PACK_SCALE);
    add(k, (b.frame === 'L' ? 0 : rear) + px * R, top, (back ? 1 : -1) * pz * R);
    // バギーは車体が細く、背負い物が幅からはみ出すので、下に荷台の板を敷く（後ろの車輪の上では泥よけに見える、ADR-200）
    if (b.frame === 'S')
      add(
        rbox(0.84 * R, 0.1 * R, 0.84 * R, mat(INK, { rough: 0.6 }), 0.03 * R),
        k.position.x,
        top + 0.04 * R,
        k.position.z,
      );
    if (key === b.sub) {
      port = k.position.clone().setY(top + 0.4 * PACK_SCALE * R);
      subPack = k;
    }
    back++;
  }

  // エンブレム（切り抜きシール）: バギーと装甲車は鼻先の斜面、重機は運転台の屋根
  const e = emblem(p.em, p.c2, (b.frame === 'S' ? 0.3 : b.frame === 'M' ? 0.23 : 0.26) * R, b.name);
  if (e) {
    if (b.frame === 'L') add(e, -0.62 * R, top + 0.71 * R, 0);
    else {
      // 斜面の真ん中から、面の向きへ少し浮かせて貼る（run・rise は斜面の横と縦の長さ）
      const [run, rise, cx] = b.frame === 'S' ? [L * 0.4, H * 0.55, 0.84 * R] : [0.38 * R, H * 0.5, L / 2 - 0.19 * R];
      const slope = Math.atan2(rise, run);
      const cy = H - (cx - (L / 2 - run)) * Math.tan(slope);
      const off = edge + 0.006 * R;
      add(e, x0 + cx + Math.sin(slope) * off, y0 + cy + Math.cos(slope) * off, 0).rotation.z = -slope;
    }
  }

  // アンテナ（先に2色目の玉）。おもちゃらしさと、小さくても向きが分かる目印。根元から揺れる
  let antenna: THREE.Group | null = null;
  if (b.frame !== 'S') {
    antenna = new THREE.Group();
    const rod = cyl(0.025 * R, 0.035 * R, 0.8 * R, 5, mat(INK));
    rod.position.y = 0.4 * R;
    const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.09 * R, 1), mat(p.c2));
    tip.position.y = 0.84 * R;
    tip.castShadow = true;
    antenna.add(rod, tip);
    bake(antenna, [], 0.4);
  }

  // 砲塔と主武器（相手を向く）
  const turret = add(new THREE.Group(), b.frame === 'S' ? -0.05 * R : b.frame === 'L' ? 0.05 * R : 0, top, 0);
  const collar = cyl(0.5 * R, 0.52 * R, 0.05 * R, 12, steel);
  collar.position.y = 0.025 * R;
  const dome = cyl(0.4 * R, 0.47 * R, 0.3 * R, 12, paint);
  dome.position.y = 0.17 * R;
  const cap = cyl(0.17 * R, 0.2 * R, 0.07 * R, 8, mat(p.c2));
  cap.position.y = 0.35 * R;
  const hatch = cyl(0.06 * R, 0.06 * R, 0.04 * R, 6, steel);
  hatch.position.y = 0.4 * R;
  const barrel = barrelFor(b.main, R, b.frame);
  barrel.position.y = 0.19 * R;
  turret.add(collar, dome, cap, hatch, barrel);
  if (antenna) {
    // 装甲車は砲塔の後ろ、重機は運転台の屋根
    if (b.frame === 'M') {
      antenna.position.set(-0.3 * R, 0.3 * R, -0.22 * R);
      turret.add(antenna);
    } else add(antenna, -0.88 * R, top + 0.7 * R, -0.42 * R);
  }

  // ぜんまいの鍵（後ろの真ん中）
  const key = add(windKey(R), rear, y0 + H * 0.5, 0);

  // 構えの盾・反射板（構えると前に出る）
  let guardPart: THREE.Group | null = null;
  if (defense === 'guard') {
    guardPart = guardPlate(b.defense, R);
    // 構えていない間は横に畳んでおく（面を外へ向ける。構えると前に出る。view.ts）
    guardPart.position.set(0.1 * R, y0 + H * 0.6, 0.85 * R);
    guardPart.rotation.y = -Math.PI / 2;
    guardPart.scale.setScalar(0.75);
    body.add(guardPart);
  }

  // 動かない部品をまとめる（動かす部品はそれぞれの中でまとめる）
  const moving: THREE.Object3D[] = [turret, key, ...legs.wheels, ...legs.treads.map((t) => t.cleats), ...fans];
  if (guardPart) moving.push(guardPart);
  if (antenna) moving.push(antenna);
  if (subPack) moving.push(subPack);
  bake(body, moving);
  bake(turret, antenna ? [barrel, antenna] : [barrel]);
  // ドリルの刃・振る腕・伸びる柄・杭のように動かす部品（名前つきの入れ物）は、砲身とは別に、入れ物ごとにまとめる
  const arm = armParts(barrel),
    armList = Object.values(arm),
    spin = arm.spin ?? null;
  bake(barrel, armList);
  for (const o of armList)
    bake(
      o as THREE.Group,
      armList.filter((c) => c !== o),
    );
  bake(key);
  if (guardPart) bake(guardPart);
  if (subPack) bake(subPack);

  const muzzles = muzzlesOf(b.main, R, b.frame);
  return {
    root,
    body,
    turret,
    barrel,
    spin,
    arm,
    wheels: legs.wheels,
    treads: legs.treads,
    key,
    antenna,
    fans,
    hover,
    muzzles,
    port,
    subPack,
    paints: [paint, hullPaint],
    guardPart,
    ring,
    R,
  };
}

/** 被弾の白・溜めの黄を塗りに重ねる。0 なら元の色 */
const white = new THREE.Color('#FFFFFF'),
  glow = new THREE.Color(GLOW);
export function lightUp(rig: VehicleRig, flash: number, wind: number): void {
  for (const m of rig.paints) {
    m.emissive.setRGB(0, 0, 0);
    if (wind > 0) m.emissive.lerp(glow, wind * 0.75);
    if (flash > 0) m.emissive.lerp(white, flash * 0.8);
  }
}
