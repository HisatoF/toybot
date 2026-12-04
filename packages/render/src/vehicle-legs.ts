/**
 * 足回りの形（車輪・履帯・ホバー・ブースター）。おもちゃの足回りらしく、ゴムの溝と金属の輪を付ける。
 *
 * 決まりごと:
 * - 回る物（車輪・履帯の輪）と流れる物（履帯の爪）だけを動かせる部品として返し、ほかは車体に焼き込む
 * - 車輪1つは形をまとめて1回で描く（溝やボルトを足しても描画は増えない、ADR-095）
 */
import * as THREE from 'three';
import type { FrameSize } from '@toybot/types';
import { INK, METAL, bake, box, chrome, cyl, mat, rbox } from './look';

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

function trackSet(g: THREE.Group, frame: FrameSize, R: number, legs: Legs): void {
  const len = frame === 'L' ? 2.15 : 2.35;
  const zr = frame === 'L' ? 0.98 : frame === 'M' ? 0.95 : 0.78;
  const x0 = frame === 'L' ? -0.05 * R : 0;
  const pitch = 0.2 * R;
  for (const s of [-1, 1]) {
    // ゴムの帯（両端を丸く）
    const belt = rbox(len * R, 0.44 * R, 0.34 * R, mat(RUBBER, { rough: 0.85 }), 0.16 * R);
    belt.position.set(x0, 0.22 * R, s * zr * R);
    g.add(belt);
    // 外側の面: 金属の枠と、小さな転輪
    const rail = rbox(len * R * 0.72, 0.07 * R, 0.05 * R, mat(METAL, { rough: 0.4 }), 0.02 * R);
    rail.castShadow = false;
    rail.position.set(x0, 0.36 * R, s * (zr + 0.17) * R);
    g.add(rail);
    for (const x of [-0.45, 0, 0.45]) {
      const w = cyl(0.085 * R, 0.085 * R, 0.05 * R, 7, mat('#8A91AD', { rough: 0.4 }));
      w.rotation.x = Math.PI / 2;
      w.castShadow = false;
      w.position.set(x0 + x * R, 0.15 * R, s * (zr + 0.18) * R);
      g.add(w);
    }
    // 両端の輪（回る）。帯より少し外に出して、回転が見えるように
    for (const e of [-1, 1]) {
      const w = wheel(0.2 * R, 0.1 * R, s, false);
      w.position.set(x0 + e * (len / 2 - 0.22) * R, 0.22 * R, s * (zr + 0.14) * R);
      g.add(w);
      legs.wheels.push(w);
    }
    // 上の面を流れる爪
    const cleats = new THREE.Group();
    const span = (len - 0.62) * R;
    const n = Math.floor(span / pitch);
    for (let k = 0; k < n; k++) {
      const c = box(0.08 * R, 0.035 * R, 0.36 * R, mat(INK, { rough: 0.9 }));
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
 * base が土台、trim は後ろの飾り（噴射口・羽・瞬間移動の輪）。重機（L）は車輪の足回りでも履帯で描く（vehicle.ts）ので、
 * 土台が同じになる足回りは trim で見分ける（異なるパーツは同じ見た目を使わない、ADR-182）
 */
export const LEG_LOOKS: Record<string, LegLook> = {
  dash: { base: 'wheels', trim: 'spoiler' },
  treads: { base: 'tracks' },
  hover: { base: 'hover' },
  booster: { base: 'wheels', trim: 'booster' },
  blink: { base: 'wheels', trim: 'blink' },
  roller: { base: 'wheels', trim: 'rocket' },
};
/** 足回りの後ろの飾り: 噴射口（ブースター）・羽（ダッシュ）・瞬間移動の輪（テレポ） */
export type LegTrim = 'booster' | 'spoiler' | 'blink' | 'rocket';
export interface LegLook {
  base: LegBase;
  trim?: LegTrim;
}
/** 表にない足回り（データだけ先に足したとき）の仮の形: 車輪 */
export const legLook = (kind: string): LegLook => LEG_LOOKS[kind] ?? { base: 'wheels' };

/**
 * 足回りを body に付ける。base は土台（重機の履帯への読み替えは呼ぶ側で済ませる）。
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
): Legs {
  const legs: Legs = { wheels: [], treads: [] };
  // ホバーは vehicle-hover.ts（車体の寸法が要るので、vehicle.ts から付ける）
  if (base === 'tracks') trackSet(body, frame, R, legs);
  else if (base === 'wheels') wheelSet(body, frame, R, legs.wheels);
  if (trim) legTrim(body, trim, frame, R, rearX, lift, hull);
  return legs;
}

/**
 * 足回りの後ろの飾り。重機は運転台が後ろをふさぐので、正面寄りの絵（ガレージの札）でも見えるように
 * 横か高い所に付ける。寸法は R の割合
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
  if (trim === 'spoiler') {
    // ダッシュ: 車体の後ろの左右に立てた赤い尾びれ（速さの印）
    for (const s of [-1, 1]) {
      const fin = new THREE.Mesh(
        new THREE.CylinderGeometry(0.02 * R, 0.24 * R, 0.42 * R, 3),
        mat('#E05A4F', { rough: 0.35 }),
      );
      fin.castShadow = true;
      fin.scale.set(1.6, 1, 0.25);
      fin.rotation.z = 0.5;
      put(fin, rearX + 0.22 * R, hull.top + 0.12, s * (hull.halfW - 0.08));
    }
  } else if (trim === 'blink') {
    // テレポ: 柱に載った、横向きの光る輪（2重）と玉。重機は運転台より高く
    const x = rearX + 0.2 * R;
    const y = hull.top + (frame === 'L' ? 0.8 : 0.45);
    const mast = cyl(0.05 * R, 0.07 * R, (y - hull.top) * R, 6, chrome(METAL, 0.35));
    put(mast, x, (y + hull.top) / 2);
    for (const [r, dy] of [
      [0.32, 0],
      [0.22, 0.1],
    ]) {
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(r * R, 0.045 * R, 5, 14),
        mat('#FF8FE0', { emissive: '#8A2A70' }),
      );
      ring.rotation.x = Math.PI / 2;
      put(ring, x, y + dy);
    }
    put(
      new THREE.Mesh(new THREE.IcosahedronGeometry(0.09 * R, 1), mat('#FFE4F7', { emissive: '#A0508A' })),
      x,
      y + 0.2,
    );
  } else if (trim === 'rocket') {
    // ロケットローラー: 車体の左右に抱えた大きなロケット（白い胴・赤い先・後ろの大きな炎）。横からも前からも見える
    for (const s of [-1, 1]) {
      const x = rearX + 0.75 * R;
      const y = hull.top - 0.05;
      const z = s * (hull.halfW + 0.2);
      const can = cyl(0.16 * R, 0.16 * R, 0.9 * R, 10, mat('#F1EDE2', { rough: 0.35 }));
      can.rotation.z = Math.PI / 2;
      put(can, x, y, z);
      const nose = new THREE.Mesh(new THREE.ConeGeometry(0.16 * R, 0.3 * R, 10), mat('#E04F4F', { rough: 0.35 }));
      nose.rotation.z = -Math.PI / 2;
      nose.castShadow = true;
      put(nose, x + 0.6 * R, y, z);
      const fire = new THREE.Mesh(
        new THREE.ConeGeometry(0.14 * R, 0.36 * R, 10),
        mat('#FF9A3C', { emissive: '#B04A10' }),
      );
      fire.rotation.z = Math.PI / 2;
      put(fire, x - 0.63 * R, y, z);
    }
  } else {
    // ブースター: 後ろの噴射口（金属の筒と、奥の赤い光）。重機は車体の横に抱える
    const side = frame === 'L';
    for (const s of [-1, 1]) {
      const z = side ? s * (hull.halfW + 0.12) : s * 0.35;
      const y = side ? hull.top - 0.2 : lift + 0.25;
      const x = side ? rearX + 0.35 * R : rearX - 0.1 * R;
      const t = cyl(0.19 * R, 0.13 * R, 0.42 * R, 8, chrome(METAL, 0.35));
      t.rotation.z = Math.PI / 2;
      put(t, x, y, z);
      const fire = cyl(0.13 * R, 0.13 * R, 0.04 * R, 8, mat('#FF9A3C', { emissive: '#B04A10' }));
      fire.rotation.z = Math.PI / 2;
      fire.castShadow = false;
      put(fire, x - 0.22 * R, y, z);
    }
  }
}
