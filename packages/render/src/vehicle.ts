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
import { bodyDetails } from './details';
import {
  DEFAULT_PAINT,
  INK,
  GLOW,
  SIDE,
  bake,
  chamfer,
  chrome,
  contactShadow,
  cyl,
  mat,
  ownMat,
  rbox,
  turned,
} from './look';
import { DEFENSE_LOOKS, armParts, barrelFor, guardPlate, muzzlesOf } from './vehicle-arms';
import { poseGuard, type GuardSpot } from './vehicle-enamel';
import { knightHull } from './vehicle-knight';
import { racerHull } from './vehicle-racer';
import { crestShield } from './vehicle-lance';
import { backPack } from './vehicle-packs';
import { buildHover } from './vehicle-hover';
import { buildLegs, legLook, type Legs, type Tread } from './vehicle-legs';
import { PATTERNS, emblem, emblemInitial, printLivery } from './livery';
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
  /** ブースターの噴射口。ほかの足回りは空 */
  jets: Legs['jets'];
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
  /** 盾を畳んだ姿と、前に出した姿（view.ts が poseGuard で切り替える）。盾がなければ null */
  guardSpots: readonly [GuardSpot, GuardSpot] | null;
  /** true なら、構えではなく踏み込み（溜めと突進）の間に盾を前へ出す（もんしょうシールド） */
  guardOnLunge?: boolean;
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
/** 専用の形を持つ車体（ワンオフ機体、ADR-281・282）。足回りの見た目の表（LEG_LOOKS）の hull と同じ名前 */
const HULLS = { knight: knightHull, racer: racerHull };
const PACK_AT: Record<FrameSize, [number, number]> = { S: [0.45, 0.43], M: [0.42, 0.47], L: [0.62, 0.72] };

/**
 * 札と展示台で同じ絵を使う条件。どちらも陣営の輪は隠す。作戦など絵に出ない値は含めず、
 * 頭文字のシールを貼ったときだけ、シールと同じ1文字を取る（livery.ts の emblem）。
 * 形だけの鍵は、塗りの変更とパーツの付け替えで展示台の弾み方を変えるために使う。
 */
export function vehicleKeys(b: Build, R: number): { shape: string; appearance: string } {
  const { c1, c2, pat, em } = b.paint ?? DEFAULT_PAINT;
  const initial = emblemInitial(em, b.name);
  const shape = JSON.stringify([b.frame, b.legs, b.defense, b.main, b.sub, b.device]);
  return { shape, appearance: JSON.stringify([shape, R, c1, c2, pat, em, initial]) };
}

/** 鼻先を絞って左右のフェンダーを張り出させる。上面とエンブレムを貼る斜面の傾きは保つ。 */
function taper(mesh: THREE.Mesh, length: number, narrowing: number): THREE.Mesh {
  const pos = mesh.geometry.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i) / length;
    const factor = 1 - narrowing * THREE.MathUtils.smoothstep(x, 0.09, 0.5);
    pos.setZ(i, pos.getZ(i) * factor);
  }
  mesh.geometry.computeVertexNormals();
  return mesh;
}

/** 車体の塗り面。バギーはくさび形、装甲車は肩を落とした六輪車、重機は角の丸い箱。 */
function hullOf(frame: FrameSize, L: number, W: number, H: number, R: number, paint: THREE.Material): THREE.Mesh {
  const shape = new THREE.Shape();
  if (frame === 'S') {
    shape.moveTo(-L / 2, 0);
    shape.lineTo(L / 2, 0);
    shape.lineTo(L / 2, H * 0.45);
    shape.lineTo(L * 0.1, H);
    shape.lineTo(-L / 2, H);
    shape.closePath();
    return taper(chamfer(shape, W, paint, 0.06 * R), L, 0.28);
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
    return taper(chamfer(shape, W, paint, 0.07 * R), L, 0.09);
  }
  const hull = rbox(L, H, W, paint, 0.12 * R);
  hull.geometry.translate(0, H / 2, 0);
  return hull;
}

/** 車体の裾を少し暗くして塗りに深みを付ける。模様と無地の両方で、同じ材質のまま陰影を乗せる。 */
function shadeShell(hull: THREE.Mesh, height: number, paint: THREE.MeshStandardMaterial): void {
  const pos = hull.geometry.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  for (let i = 0; i < pos.count; i++) {
    const t = THREE.MathUtils.clamp(pos.getY(i) / height, 0, 1);
    // 金属の塗りは映り込みで明暗が付くので、下の暗さを弱める（深く沈めると金が黄土色に見える）
    const v = paint.metalness === 1 ? 0.82 + 0.18 * t : 0.54 + 0.46 * t;
    colors.fill(v, i * 3, i * 3 + 3);
  }
  hull.geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  paint.vertexColors = true;
  // 車体は1台専用の材質。結合すると頂点の陰影が失われる。
  hull.userData.keep = true;
}

export const RING_OPACITY = 0.82;

/** 接地影の縁に陣営色を残す。B は四方に切れ目を入れ、色以外でも A と見分けられるようにする。 */
export function sideRing(R: number, sideColor: string) {
  const segments = 48;
  // 一枚の輪の中で両縁をぼかす。中心の色帯だけを濃くし、外側のチップの印と離す。
  const alpha = [0, 0.45, 1, 1, 0.48, 0];
  const geo = new THREE.RingGeometry(R * 1.25, R * 1.7, segments, alpha.length - 1);
  const ink = new THREE.Color(INK),
    side = new THREE.Color(sideColor);
  const colors = new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 4), 4);
  for (let band = 0; band < alpha.length; band++) {
    const color = alpha[band] === 1 ? side : ink;
    for (let j = 0; j <= segments; j++) {
      const gap = sideColor === SIDE[1] && j % (segments / 4) === 0;
      colors.setXYZW(band * (segments + 1) + j, color.r, color.g, color.b, gap ? 0 : alpha[band]);
    }
  }
  geo.setAttribute('color', colors);
  const ring = new THREE.Mesh(
    geo,
    new THREE.MeshBasicMaterial({
      vertexColors: true,
      transparent: true,
      opacity: RING_OPACITY,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  ring.rotation.x = -Math.PI / 2;
  ring.position.y = 0.6;
  return ring;
}

export function buildVehicle(b: Build, R: number, sideColor: string): VehicleRig {
  const p = b.paint ?? DEFAULT_PAINT;
  const spec = BODY[b.frame];
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);
  const steel = chrome();
  const add = <T extends THREE.Object3D>(o: T, x: number, y: number, z: number): T => (
    o.position.set(x, y, z),
    body.add(o),
    o
  );

  // 足元の陣営の輪（ADR-055: 陣営は塗りではなく輪で示す）
  const ring = sideRing(R, sideColor);
  root.add(ring);
  // 接地の影
  const shadow = contactShadow(R * 1.7);
  shadow.position.y = 0.3;
  root.add(shadow);
  // 専用の形を持つ車体は、車体・足回り・砲塔をまとめて専用の作りに任せる
  const leg = legLook(b.legs);
  if (leg.hull) return { root, body, ring, R, ...HULLS[leg.hull](b, R, body, PACK_SCALE) };

  const L = spec.len * R,
    W = spec.wid * R,
    H = spec.hgt * R,
    y0 = spec.lift * R,
    x0 = b.frame === 'L' ? -0.12 * R : 0,
    top = y0 + H,
    // 車体の縁の面取りの分（押し出しの形は面取りの分だけ外へ太る）。lid が本当の上の面
    edge = b.frame === 'S' ? 0.06 * R : b.frame === 'M' ? 0.07 * R : 0,
    lid = top + edge,
    rear = x0 - L / 2;

  // 足回り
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
  const hullPaint = ownMat(plain ? p.c1 : '#FFFFFF', p.c1);
  const hull = add(hullOf(b.frame, L, W, H, R, hullPaint), x0, y0, 0);
  if (!plain)
    printLivery(hull as THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>, p.pat, p.c1, p.c2, L, W);
  shadeShell(hull, H, hullPaint);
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
  bodyDetails(body, b.frame, R, { rear, top, base, defense, paint: p });

  // 上面の四隅のねじ（成形品を留めるねじ）
  const sx = b.frame === 'S' ? [-0.44, -0.08] : b.frame === 'M' ? [-0.4, 0.28] : [-0.4, 0.4];
  for (const fx of sx)
    for (const s of [-1, 1])
      add(cyl(0.05 * R, 0.05 * R, 0.03 * R, 6, steel), x0 + fx * L, lid + 0.015 * R, s * (W / 2 - 0.14 * R));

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
    if (b.frame === 'L') add(e, -0.66 * R, top + 0.816 * R, 0);
    else {
      // 斜面の真ん中から、面の向きへ少し浮かせて貼る（run・rise は斜面の横と縦の長さ）
      const [run, rise, cx] = b.frame === 'S' ? [L * 0.4, H * 0.55, 0.84 * R] : [0.38 * R, H * 0.5, L / 2 - 0.19 * R];
      const slope = Math.atan2(rise, run);
      const cy = H - (cx - (L / 2 - run)) * Math.tan(slope);
      const off = edge + 0.006 * R;
      add(e, x0 + cx + Math.sin(slope) * off, y0 + cy + Math.cos(slope) * off, 0).rotation.z = -slope;
    }
  }

  // アンテナは装甲車では砲塔の後ろ、重機では運転台の屋根に付く
  const { turret, barrel, arm, paint, antenna: mast } = buildTurret(b, R);
  body.add(turret);
  const antenna = b.frame === 'L' ? add(antennaFor(R, p.c2), -0.9 * R, top + 0.8 * R, -0.46 * R) : mast;

  // ぜんまいの鍵（後ろの真ん中）
  const key = add(windKey(R), rear, y0 + H * 0.5, 0);

  // 構えの盾・反射板（構えると前に出る）
  let guardPart: THREE.Group | null = null,
    guardSpots: VehicleRig['guardSpots'] = null;
  if (defense === 'guard' || defense === 'crest') {
    // もんしょうシールドは、量産の車体では十字の盾（エンブレムは鼻先に貼ってある）。踏み込みの間に前へ出る
    guardPart = defense === 'crest' ? crestShield(R, p.c1, p.c2, null) : guardPlate(b.defense, R);
    // 構えていない間は横に畳んでおく（面を外へ向ける。構えると前に出る。view.ts）
    const gy = (y0 + H * 0.6) / R;
    guardSpots = [
      { at: [0.1, gy, 0.85], turn: -Math.PI / 2, size: 0.75 },
      { at: [1.2, gy, 0], turn: 0, size: 1 },
    ];
    poseGuard(guardPart, guardSpots[0], R);
    body.add(guardPart);
  }

  // 動かない部品をまとめる（動かす部品はそれぞれの中でまとめる）
  const moving: THREE.Object3D[] = [turret, key, ...legs.wheels, ...legs.treads.map((t) => t.cleats), ...fans];
  if (guardPart) moving.push(guardPart);
  if (antenna) moving.push(antenna);
  if (subPack) moving.push(subPack);
  bake(body, { keep: moving });
  bake(key);
  if (guardPart) bake(guardPart);
  if (subPack) bake(subPack);

  const muzzles = muzzlesOf(b.main, R, b.frame);
  return {
    root,
    body,
    turret,
    barrel,
    spin: arm.spin ?? null,
    arm,
    wheels: legs.wheels,
    treads: legs.treads,
    jets: legs.jets,
    key,
    antenna,
    fans,
    hover,
    muzzles,
    port,
    subPack,
    paints: [paint, hullPaint],
    guardPart,
    guardSpots,
    guardOnLunge: defense === 'crest',
    ring,
    R,
  };
}

/** アンテナ（先に2色目の玉）。小さくても向きが分かる目印。根元から揺れる */
function antennaFor(R: number, c2: string): THREE.Group {
  const socket = cyl(0.061 * R, 0.088 * R, 0.125 * R, 8, mat(INK));
  socket.position.y = 0.045 * R;
  const rod = cyl(0.021 * R, 0.031 * R, 0.59 * R, 6, mat(INK));
  rod.position.y = 0.352 * R;
  const tip = new THREE.Mesh(new THREE.IcosahedronGeometry(0.099 * R, 1), mat(c2));
  tip.position.y = 0.676 * R;
  tip.castShadow = true;
  return bake(new THREE.Group().add(socket, rod, tip), { oneRough: 0.4 });
}

/** 主武器の札は、車体を組み立てずにこの部分だけを描く。取り付け位置も車体と共通。 */
export function buildTurret(b: Pick<Build, 'frame' | 'main' | 'paint'>, R: number) {
  const { c1, c2 } = b.paint ?? DEFAULT_PAINT;
  const paint = ownMat(c1),
    steel = chrome();
  const spec = BODY[b.frame];
  const turret = new THREE.Group();
  turret.position.set(b.frame === 'S' ? -0.05 * R : b.frame === 'L' ? 0.05 * R : 0, spec.lift * R + spec.hgt * R, 0);
  // 段付きの台座と、押しボタンのような上蓋。背の低い車体でも本体と回転部分の境目が読める。
  const dial = (material: THREE.Material, ...profile: [number, number][]) =>
    turret.add(turned(R, R, profile, 12, material));
  dial(mat(INK), [0.53, 0], [0.506, 0.108]);
  dial(steel, [0.506, 0.108], [0.479, 0.143]);
  dial(paint, [0.479, 0.143], [0.424, 0.305], [0.354, 0.36], [0.255, 0.36]);
  dial(mat(INK), [0.255, 0.36], [0.238, 0.381], [0.225, 0.381]);
  dial(mat(c2), [0.225, 0.381], [0.193, 0.412], [0.104, 0.412]);
  dial(steel, [0.104, 0.412], [0.089, 0.438], [0, 0.438]);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.137 * R, 0.012 * R, 0.036 * R), mat(INK));
  slot.position.y = 0.438 * R;
  slot.rotation.y = 0.57;
  slot.castShadow = true;
  turret.add(slot);
  const barrel = barrelFor(b.main, R, b.frame);
  barrel.position.y = 0.19 * R;
  turret.add(barrel);
  const antenna = b.frame === 'M' ? antennaFor(R, c2) : null;
  if (antenna) {
    antenna.position.set(-0.3 * R, 0.3 * R, -0.22 * R);
    turret.add(antenna);
  }
  bake(turret, { keep: antenna ? [barrel, antenna] : [barrel] });
  // ドリルの刃・振る腕・伸びる柄・杭のように動かす部品（名前つきの入れ物）は、砲身とは別に、入れ物ごとにまとめる
  const arm = armParts(barrel),
    armList = Object.values(arm);
  bake(barrel, { keep: armList });
  for (const o of armList) bake(o as THREE.Group, { keep: armList.filter((c) => c !== o) });
  return { turret, barrel, arm, paint, antenna };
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
