/**
 * 足回りの形（車輪・履帯・ホバー・ブースター）。おもちゃの足回りらしく、ゴムの溝と金属の輪を付ける。
 *
 * 決まりごと:
 * - 回る物（車輪・履帯の輪）と流れる物（履帯の爪）だけを動かせる部品として返し、ほかは車体に焼き込む
 * - 車輪1つは形をまとめて1回で描く（溝やボルトを足しても描画は増えない、ADR-095）
 */
import * as THREE from 'three';
import type { FrameSize } from '@toybot/types';
import { INK, METAL, bake, box, chamfer, chrome, cyl, mat, rbox } from './look';

/** 車輪の中心の色（明るい灰色で、黒いタイヤとの差で回転と形を読みやすく） */
const HUB = '#D5D8E2';
const RUBBER = '#23273A';

/** 履帯の爪（上の面を流れる）。view.ts が走った距離に合わせて前へ送る */
export interface Tread {
  cleats: THREE.Group;
  /** 爪の間隔（送りはこの幅でくり返す） */
  pitch: number;
  /** 送る前の位置（x） */
  x: number;
}

export interface Legs {
  /** 回る輪（向きは z 軸。rotation.y で回す） */
  wheels: THREE.Object3D[];
  treads: Tread[];
}

/**
 * 車輪1つ（軸は z。外側の面は s の側）。溝のあるタイヤ・輪・ボルト。
 * tread=false は溝なし（履帯の両端の輪）
 */
function wheel(rad: number, wid: number, s: number, tread = true): THREE.Group {
  const g = new THREE.Group();
  const rubber = mat(RUBBER, { rough: 0.85 });
  g.add(cyl(rad, rad, wid, 12, rubber));
  if (tread)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const t = box(rad * 0.2, wid * 1.04, rad * 0.36, mat(INK, { rough: 0.9 }));
      t.position.set(Math.cos(a) * rad * 0.97, 0, Math.sin(a) * rad * 0.97);
      t.rotation.y = -a;
      g.add(t);
    }
  // 外側の輪（明るい色）と、まん中の軸、5つのボルト（回すと一緒に回る）
  const rim = cyl(rad * 0.62, rad * 0.66, wid * 0.16, 10, mat(HUB, { rough: 0.3 }));
  rim.castShadow = false;
  rim.position.y = s * wid * 0.5;
  g.add(rim);
  const cap = cyl(rad * 0.2, rad * 0.26, wid * 0.14, 6, mat(METAL, { rough: 0.3 }));
  cap.castShadow = false;
  cap.position.y = s * wid * 0.62;
  g.add(cap);
  for (let k = 0; k < 5; k++) {
    const a = (k / 5) * Math.PI * 2;
    const b = cyl(rad * 0.075, rad * 0.075, wid * 0.08, 5, mat(METAL, { rough: 0.3 }));
    b.castShadow = false;
    b.position.set(Math.cos(a) * rad * 0.43, s * wid * 0.6, Math.sin(a) * rad * 0.43);
    g.add(b);
  }
  g.rotation.x = Math.PI / 2;
  return bake(g, [], 0.6);
}

function wheelSet(g: THREE.Group, frame: FrameSize, R: number, out: THREE.Object3D[]): void {
  const xs = frame === 'S' ? [-0.8, 0.85] : [-0.75, 0, 0.75];
  const zr = frame === 'S' ? 0.78 : 0.95;
  for (const x of xs)
    for (const s of [-1, 1]) {
      // バギーは後ろの車輪を大きく（おもちゃのバギーらしい前傾の姿）
      const rad = frame === 'S' ? (x < 0 ? 0.38 : 0.3) * R : 0.27 * R;
      const w = wheel(rad, 0.3 * R, s);
      w.position.set(x * R, rad, s * zr * R);
      g.add(w);
      out.push(w);
    }
  // 泥よけ（車輪の上の小さな板）。車体と足回りをつないで、ばらばらに見えないように
  if (frame !== 'S')
    for (const s of [-1, 1]) {
      const f = rbox(2.1 * R, 0.06 * R, 0.34 * R, mat(INK, { rough: 0.6 }), 0.02 * R);
      f.position.set(0, 0.6 * R, s * zr * R);
      g.add(f);
    }
}

/** 履帯の帯の外の面（R に対する割合）。wide は「履帯」の足回りの幅広の帯。重機の転輪（details.ts）を置く所に使う */
export const trackEdge = (frame: FrameSize, wide: boolean): number =>
  (frame === 'L' ? 0.98 : frame === 'M' ? 0.95 : 0.78) + (wide ? 0.33 : 0.17);

/** wide = 足回りが「履帯」のときの幅広の帯（重機がほかの足回りを履帯で描くときは細い帯。帯の幅で見分ける） */
function trackSet(g: THREE.Group, frame: FrameSize, R: number, legs: Legs, wide: boolean): void {
  const len = frame === 'L' ? 2.15 : 2.35;
  // 帯の幅の半分と、帯のまん中（幅広は外へ広げる。内側は車体に当たるので動かさない）
  const hw = wide ? 0.25 : 0.17;
  const zr = trackEdge(frame, wide) - hw;
  const x0 = frame === 'L' ? -0.05 * R : 0;
  const pitch = 0.2 * R;
  for (const s of [-1, 1]) {
    // ゴムの帯（両端を丸く）
    const belt = rbox(len * R, 0.44 * R, hw * 2 * R, mat(RUBBER, { rough: 0.85 }), 0.16 * R);
    belt.position.set(x0, 0.22 * R, s * zr * R);
    g.add(belt);
    // 外側の面: 金属の枠と、小さな転輪
    const rail = rbox(len * R * 0.72, 0.07 * R, 0.05 * R, mat(METAL, { rough: 0.4 }), 0.02 * R);
    rail.castShadow = false;
    rail.position.set(x0, 0.36 * R, s * (zr + hw) * R);
    g.add(rail);
    for (const x of [-0.45, 0, 0.45]) {
      const w = cyl(0.085 * R, 0.085 * R, 0.05 * R, 7, mat('#8A91AD', { rough: 0.4 }));
      w.rotation.x = Math.PI / 2;
      w.castShadow = false;
      w.position.set(x0 + x * R, 0.15 * R, s * (zr + hw + 0.01) * R);
      g.add(w);
    }
    // 両端の輪（回る）。帯より少し外に出して、回転が見えるように
    for (const e of [-1, 1]) {
      const w = wheel(0.2 * R, 0.1 * R, s, false);
      w.position.set(x0 + e * (len / 2 - 0.22) * R, 0.22 * R, s * (zr + hw - 0.03) * R);
      g.add(w);
      legs.wheels.push(w);
    }
    // 上の面を流れる爪
    const cleats = new THREE.Group();
    const span = (len - 0.62) * R;
    const n = Math.floor(span / pitch);
    for (let k = 0; k < n; k++) {
      const c = box(0.08 * R, 0.035 * R, (hw * 2 + 0.02) * R, mat(INK, { rough: 0.9 }));
      c.castShadow = false;
      c.position.x = -span / 2 + (k + 0.5) * pitch;
      cleats.add(c);
    }
    bake(cleats, [], 0.85);
    for (const c of cleats.children) c.castShadow = false;
    cleats.position.set(x0 - pitch / 2, 0.45 * R, s * zr * R);
    g.add(cleats);
    legs.treads.push({ cleats, pitch, x: cleats.position.x });
  }
}

/** 足回りの土台: 車輪・履帯・ホバー */
export type LegBase = 'wheels' | 'tracks' | 'hover';

/**
 * 足回りの見た目の表（data の parts.json の legs と同じ名前）。足すときはここに1行足す。
 * base が土台、trim は飾り（噴射口・尾びれ・瞬間移動の輪・ロケット）。重機（L）は車輪の足回りでも履帯で描く（vehicle.ts）ので、
 * 土台が同じになる足回りは trim と帯の幅で見分ける（異なるパーツは同じ見た目を使わない、ADR-182）。
 * 飾りは試合の大きさでも輪郭で読めるよう大きく作り、背負い物の載る所（バギーと装甲車の後ろの上）を避けて付ける（ADR-195）
 */
export const LEG_LOOKS: Record<string, LegLook> = {
  dash: { base: 'wheels', trim: 'spoiler' },
  treads: { base: 'tracks' },
  hover: { base: 'hover' },
  booster: { base: 'wheels', trim: 'booster' },
  blink: { base: 'wheels', trim: 'blink' },
  roller: { base: 'wheels', trim: 'rocket' },
  anchor: { base: 'tracks', trim: 'anchor' },
};
/** 足回りの飾り: 大きな噴射口（ブースター）・赤い尾びれ（ダッシュ）・柱の上の輪（テレポ）・横のロケット（ローラー） */
export type LegTrim = 'booster' | 'spoiler' | 'blink' | 'rocket' | 'anchor';
export interface LegLook {
  base: LegBase;
  trim?: LegTrim;
}
/** 表にない足回り（データだけ先に足したとき）の仮の形: 車輪 */
export const legLook = (kind: string): LegLook => LEG_LOOKS[kind] ?? { base: 'wheels' };

/**
 * 足回りを body に付ける。base は土台（重機の履帯への読み替えは呼ぶ側で済ませる）。wide は幅広の帯（足回りが「履帯」）。
 * rearX は車体の後ろの端、lift は車体の下の面の高さ、hull は車体の上の面の高さと幅の半分（R に対する割合）
 */
export function buildLegs(
  body: THREE.Group,
  base: LegBase,
  trim: LegTrim | undefined,
  frame: FrameSize,
  R: number,
  rearX: number,
  lift: number,
  hull: { top: number; halfW: number },
  wide = false,
): Legs {
  const legs: Legs = { wheels: [], treads: [] };
  // ホバーは vehicle-hover.ts（車体の寸法が要るので、vehicle.ts から付ける）
  if (base === 'tracks') trackSet(body, frame, R, legs, wide);
  else if (base === 'wheels') wheelSet(body, frame, R, legs.wheels);
  if (trim) legTrim(body, trim, frame, R, rearX, lift, hull);
  return legs;
}

/**
 * 足回りの飾り。バギーと装甲車は後ろの上に背負い物が載るので、後ろの面より後ろ・車体の横・背負い物より高い所に付ける。
 * 重機は運転台が後ろをふさぐので、正面寄りの絵（ガレージの札）でも見えるように横か高い所に付ける。寸法は R の割合
 */
function legTrim(
  body: THREE.Group,
  trim: LegTrim,
  frame: FrameSize,
  R: number,
  rearX: number,
  lift: number,
  hull: { top: number; halfW: number },
): void {
  const put = <T extends THREE.Object3D>(m: T, x: number, y: number, z = 0): T => (
    m.position.set(x, y * R, z * R),
    body.add(m),
    m
  );
  const heavy = frame === 'L';
  const fire = mat('#FF9A3C', { emissive: '#B04A10' });
  if (trim === 'spoiler') {
    // ダッシュ: 後ろへ流れる赤い尾びれ2枚（外へ大きく開く）。バギーと装甲車は後ろの面から、重機は運転台の左右。
    // 前から見ても左右に赤い耳として見える高さと開きにする（ブースターの噴射口と、前からの絵でも分ける、ADR-200）
    const fin = new THREE.Shape();
    fin.moveTo(0, 0);
    fin.lineTo(0, 0.55 * R);
    fin.lineTo(-0.38 * R, 0.95 * R);
    fin.lineTo(-0.66 * R, 0.95 * R);
    fin.lineTo(-0.2 * R, 0);
    fin.closePath();
    for (const s of [-1, 1]) {
      const f = chamfer(fin, 0.1 * R, mat('#E05A4F', { rough: 0.35 }), 0.02 * R);
      f.rotation.x = s * 0.55;
      // 車体の低いバギーほど小さく（車体の高さとのつり合い）
      f.scale.setScalar(frame === 'S' ? 0.96 : heavy ? 1.1 : 0.98);
      put(f, rearX + (heavy ? 0.5 : 0) * R, hull.top - (heavy ? 0.02 : 0.3), s * (hull.halfW - (heavy ? 0.1 : 0.02)));
    }
  } else if (trim === 'blink') {
    // テレポ: 高い柱の上の、横向きの光る輪（2重）と玉。背負い物と運転台より高く、どの向きからも見える
    const x = rearX + (heavy ? 0.35 : 0.2) * R;
    const y = hull.top + 1.02;
    const mast = cyl(0.04 * R, 0.05 * R, (y - hull.top) * R, 6, chrome(METAL, 0.35));
    put(mast, x, (y + hull.top) / 2);
    for (const [r, dy] of [
      [0.42, 0],
      [0.27, 0.13],
    ]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r * R, 0.055 * R, 5, 16),
        mat('#FF8FE0', { emissive: '#8A2A70' }),
      );
      ring.rotation.x = Math.PI / 2;
      put(ring, x, y + dy);
    }
    put(
      new THREE.Mesh(new THREE.IcosahedronGeometry(0.11 * R, 1), mat('#FFE4F7', { emissive: '#A0508A' })),
      x,
      y + 0.27,
    );
  } else if (trim === 'anchor') {
    // どっしりアンカー: 車体の左右に下ろした太い杭（銀の柱・地面に刺さる黒い爪・赤い頭）。止まって踏ん張る足
    for (const s of [-1, 1]) {
      const x = rearX + (heavy ? 0.45 : 0.3) * R;
      const z = s * (hull.halfW + (heavy ? 0.5 : 0.42));
      put(cyl(0.11 * R, 0.11 * R, (hull.top + 0.2) * R, 8, chrome(METAL, 0.35)), x, (hull.top + 0.2) / 2, z);
      const claw = new THREE.Mesh(new THREE.ConeGeometry(0.28 * R, 0.4 * R, 4), mat(INK, { rough: 0.6 }));
      claw.rotation.x = Math.PI;
      claw.castShadow = true;
      put(claw, x, 0.2, z);
      put(rbox(0.36 * R, 0.14 * R, 0.36 * R, mat('#E05A4F', { rough: 0.4 }), 0.03 * R), x, hull.top + 0.27, z);
    }
  } else if (trim === 'rocket') {
    // ロケットローラー: 車体の左右に抱えた大きなロケット（白い胴・赤い先・後ろの大きな炎）。横からも前からも見える。
    // バギーは背負い物が車体の幅からはみ出すので、後ろの車輪の上へ外に出す
    const out = frame === 'S' ? 0.35 : 0.2;
    for (const s of [-1, 1]) {
      const x = rearX + 0.75 * R;
      const y = hull.top + (frame === 'S' ? 0.12 : -0.05);
      const z = s * (hull.halfW + out);
      const can = cyl(0.16 * R, 0.16 * R, 0.9 * R, 10, mat('#F1EDE2', { rough: 0.35 }));
      can.rotation.z = Math.PI / 2;
      put(can, x, y, z);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16 * R, 0.3 * R, 10), mat('#E04F4F', { rough: 0.35 }));
      nose.rotation.z = -Math.PI / 2;
      nose.castShadow = true;
      put(nose, x + 0.6 * R, y, z);
      const flame = new THREE.Mesh(new THREE.ConeGeometry(0.14 * R, 0.36 * R, 10), fire);
      flame.rotation.z = Math.PI / 2;
      put(flame, x - 0.63 * R, y, z);
    }
  } else {
    // ブースター: 後ろへ開いた大きな噴射口2つ（暗い金属のラッパ・銀の縁・奥の赤い光）。
    // バギーと装甲車は後ろの面の左右の角（まん中のぜんまいの鍵に当たらず、横へ少しはみ出して前からも見える所）、重機は車体の横に抱える
    const rb = frame === 'S' ? 0.27 : heavy ? 0.32 : 0.29;
    const neck = heavy ? 0.5 : 0.14;
    for (const s of [-1, 1]) {
      const z = s * (heavy ? hull.halfW + 0.2 : hull.halfW - (frame === 'S' ? 0 : 0.07));
      const y = heavy ? hull.top - 0.25 : lift + (hull.top - lift) * 0.55;
      const x = heavy ? rearX + 0.8 * R : rearX;
      const pipe = cyl(rb * 0.62 * R, rb * 0.62 * R, neck * R, 8, chrome(METAL, 0.35));
      pipe.rotation.z = Math.PI / 2;
      put(pipe, x - (neck / 2) * R, y, z);
      const bell = cyl(rb * 0.55 * R, rb * R, 0.45 * R, 10, chrome(METAL, 0.35));
      bell.rotation.z = Math.PI / 2;
      put(bell, x - (neck + 0.225) * R, y, z);
      const lip = new THREE.Mesh(new THREE.TorusGeometry(rb * R, 0.04 * R, 5, 12), chrome());
      lip.rotation.y = Math.PI / 2;
      lip.castShadow = true;
      put(lip, x - (neck + 0.45) * R, y, z);
      const glow = cyl(rb * 0.86 * R, rb * 0.86 * R, 0.03 * R, 10, fire);
      glow.rotation.z = Math.PI / 2;
      glow.castShadow = false;
      put(glow, x - (neck + 0.44) * R, y, z);
      // 前を向いた空気の取り入れ口（橙の縁）: 車体の横に張り出し、前からの絵でも「噴射で走る」と読める
      const sx = heavy ? x + 0.36 * R : x + 0.62 * R;
      const sz = s * (hull.halfW + (heavy ? 0.2 : 0.1));
      const sy = heavy ? y : hull.top - 0.14;
      const duct = rbox(0.5 * R, 0.24 * R, 0.2 * R, chrome(METAL, 0.35), 0.05 * R);
      put(duct, sx, sy, sz);
      const mouth = rbox(0.05 * R, 0.3 * R, 0.26 * R, mat('#F08A3C', { rough: 0.4 }), 0.02 * R);
      put(mouth, sx + 0.26 * R, sy, sz);
      const dark = rbox(0.02 * R, 0.2 * R, 0.16 * R, mat(INK), 0.01 * R);
      dark.castShadow = false;
      put(dark, sx + 0.29 * R, sy, sz);
      // 横向きの小さな噴射口（回避ダッシュはこれで車体の真横へ出る。ADR-229）: 取り入れ口の後ろ、横の面から外へ開く
      const side = cyl(0.09 * R, 0.15 * R, 0.2 * R, 10, chrome(METAL, 0.35));
      side.rotation.x = (s * Math.PI) / 2;
      put(side, sx - 0.42 * R, sy, sz + s * 0.12 * R);
      const sideGlow = cyl(0.12 * R, 0.12 * R, 0.02 * R, 10, fire);
      sideGlow.rotation.x = Math.PI / 2;
      sideGlow.castShadow = false;
      put(sideGlow, sx - 0.42 * R, sy, sz + s * 0.21 * R);
    }
  }
}
