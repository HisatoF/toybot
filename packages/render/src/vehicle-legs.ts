/**
 * 足回りの形（車輪・履帯・ホバー・ブースター）。おもちゃの足回りらしく、ゴムの溝と金属の輪を付ける。
 *
 * 決まりごと:
 * - 回る物（車輪・履帯の輪）と流れる物（履帯の爪）だけを動かせる部品として返し、ほかは車体に焼き込む
 * - 同じ軸で回る左右の車輪はまとめて1回で描く（溝やボルトを足しても描画は増えない、ADR-095）
 */
import * as THREE from 'three';
import type { FrameSize } from '@toybot/types';
import { INK, METAL, bake, box, chamfer, chrome, cyl, mat, rbox, turned } from './look';

/** 車輪の中心の色（明るい灰色で、黒いタイヤとの差で回転と形を読みやすく） */
const HUB = '#DBE2E9';
const RUBBER = '#252C3C';

/** 履帯の爪（上の面を流れる）。view.ts が走った距離に合わせて前へ送る */
export interface Tread {
  cleats: THREE.Group;
  /** 爪の間隔（送りはこの幅でくり返す） */
  pitch: number;
  /** 送る前の位置（x） */
  x: number;
}

export type Axle = THREE.Group & { radius: number };

export interface Legs {
  /** 回る輪（向きは z 軸。rotation.y で回す） */
  wheels: Axle[];
  treads: Tread[];
  /** 後ろ向きのブースター左右の噴射口（車体から見た位置）。 */
  jets: THREE.Vector3[];
  /** ダッシュレッグの赤いウィング（左右ひと組）。ほかの足回りは undefined */
  tail?: THREE.Group;
}

/** 車輪1つ。タイヤは肩を落とし、銀のリムの奥に3本のスポークを渡す。履帯の両端は溝なし。 */
function wheel(rad: number, wid: number, tread: boolean) {
  const outer = new THREE.Group();
  const n = tread ? 12 : 10;
  const tire = tread ? 0.94 : 1;
  const band = (color: string, ...section: [number, number][]) => outer.add(turned(rad, wid, section, n, mat(color)));
  const disc = (r: number, y: number, color: string) => {
    // 断面と同じく z 軸から円を描き始め、10角形のときも縁とふたの角を揃える。
    const face = new THREE.Mesh(new THREE.CircleGeometry(rad * r, n, Math.PI / 2), mat(color));
    face.rotation.x = (-Math.sign(y) * Math.PI) / 2;
    face.position.y = y * wid;
    outer.add(face);
  };
  band(RUBBER, [0.82, -0.48], [tire, -0.31], [tire, 0.31], [0.82, 0.49]);
  disc(0.82, -0.48, INK);
  band(INK, [0.82, 0.49], [0.64, 0.49]);
  if (tread)
    for (let k = 0; k < 8; k++) {
      const a = (k / 8) * Math.PI * 2;
      const t = box(rad * 0.14, wid * 0.88, rad * 0.38, mat('#394052'));
      t.position.set(Math.cos(a) * rad * 0.93, 0, Math.sin(a) * rad * 0.93);
      t.rotation.y = -a;
      t.rotateX(k % 2 === 0 ? 0.19 : -0.19);
      outer.add(t);
    }
  band(HUB, [0.64, 0.49], [0.61, 0.6], [0.48, 0.6], [0.46, 0.51]);
  disc(0.46, 0.51, '#394052');
  for (let k = 0; k < 3; k++) {
    const a = (k / 3) * Math.PI * 2;
    const spoke = box(rad * 0.42, wid * 0.08, rad * 0.16, mat('#9DAAC0'));
    spoke.position.set(Math.cos(a) * rad * 0.3, wid * 0.55, Math.sin(a) * rad * 0.3);
    spoke.rotation.y = -a;
    outer.add(spoke);
  }
  const cap = cyl(rad * 0.2, rad * 0.26, wid * 0.17, 6, mat(HUB));
  cap.position.y = wid * 0.6;
  outer.add(cap);
  return outer;
}

/** 同じ軸の左右は一緒に回す。裏側だけ反転し、どちらもリムが外を向くようにする。 */
export function wheelAxle(radius: number, width: number, halfSpan: number, tread = true): Axle {
  const g = Object.assign(new THREE.Group(), { radius });
  const right = wheel(radius, width, tread);
  const left = right.clone();
  right.position.y = halfSpan;
  left.position.y = -halfSpan;
  left.rotation.x = Math.PI;
  g.add(left, right);
  bake(g, { oneRough: 0.6, lean: true });
  g.rotation.x = Math.PI / 2;
  return g;
}

function wheelSet(g: THREE.Group, frame: FrameSize, R: number, out: Axle[]): void {
  const xs = frame === 'S' ? [-0.8, 0.85] : [-0.75, 0, 0.75];
  const zr = frame === 'S' ? 0.78 : 0.95;
  for (const x of xs) {
    // バギーは後ろの車輪を大きく（おもちゃのバギーらしい前傾の姿）
    const rad = frame === 'S' ? (x < 0 ? 0.38 : 0.3) * R : 0.27 * R;
    // 横から見ても輪だけが浮かないように、台から左右のハブの裏まで軸を通す。
    const axle = box(0.16 * R, 0.15 * R, 2 * (zr - 0.11) * R, mat(INK));
    axle.position.set(x * R, rad, 0);
    g.add(axle);
    const w = wheelAxle(rad, 0.3 * R, zr * R);
    w.position.set(x * R, rad, 0);
    g.add(w);
    out.push(w);
  }
  // 装甲車の泥よけは前後の端を折り下げて、左右それぞれの3輪を覆う。
  if (frame !== 'S') {
    const guard = new THREE.Shape();
    guard.moveTo(-1.07 * R, -0.06 * R);
    guard.lineTo(-0.97 * R, 0.03 * R);
    guard.lineTo(0.97 * R, 0.03 * R);
    guard.lineTo(1.07 * R, -0.06 * R);
    guard.lineTo(0.96 * R, -0.016 * R);
    guard.lineTo(-0.96 * R, -0.016 * R);
    guard.closePath();
    for (const s of [-1, 1]) {
      const f = chamfer(guard, 0.34 * R, mat(INK, { rough: 0.6 }), 0.012 * R);
      f.position.set(0, 0.6 * R, s * zr * R);
      g.add(f);
    }
  }
}

/** 履帯の帯の外の面（R に対する割合）。wide は「履帯」の足回りの幅広の帯。 */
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
  // 両端の輪は帯より少し外に出して、回転が見えるようにする。
  for (const e of [-1, 1]) {
    const w = wheelAxle(0.2 * R, 0.1 * R, (zr + hw - 0.03) * R, false);
    w.position.set(x0 + e * (len / 2 - 0.22) * R, 0.22 * R, 0);
    g.add(w);
    legs.wheels.push(w);
  }
  for (const s of [-1, 1]) {
    // 両端の輪の外周に沿わせた帯。横の面を平らに残し、転輪や枠の根元を埋め込む。
    const shape = new THREE.Shape();
    const end = (len / 2 - 0.22) * R;
    shape.absarc(end, 0, 0.2 * R, -Math.PI / 2, Math.PI / 2, false);
    shape.absarc(-end, 0, 0.2 * R, Math.PI / 2, 1.5 * Math.PI, false);
    shape.closePath();
    const belt = chamfer(shape, hw * 2 * R, mat(RUBBER, { rough: 0.85 }), 0.02 * R);
    belt.position.set(x0, 0.22 * R, s * zr * R);
    g.add(belt);
    // 外側の面: 金属の枠と、小さな転輪
    const rail = box((len - 0.94) * R, 0.055 * R, 0.05 * R, mat('#AAB4C4'));
    rail.castShadow = false;
    rail.position.set(x0, 0.36 * R, s * (zr + hw) * R);
    g.add(rail);
    // 中央の転輪は重機でも1列。濃い枠から銀の軸受けだけを少し出す。
    for (const x of [-0.43, 0, 0.43]) {
      const w = cyl(0.125 * R, 0.14 * R, 0.04 * R, 8, mat(METAL));
      const axle = cyl(0.058 * R, 0.068 * R, 0.03 * R, 6, mat(HUB));
      for (const part of [w, axle]) {
        part.rotation.x = (s * Math.PI) / 2;
        part.castShadow = false;
        part.position.set(x0 + x * R, 0.18 * R, s * (zr + hw + (part === w ? 0.01 : 0.04)) * R);
        g.add(part);
      }
    }
    // 上の面を流れる爪
    const cleats = new THREE.Group();
    const span = (len - 0.62) * R;
    const n = Math.floor(span / pitch);
    for (let k = 0; k < n; k++) {
      const c = box(0.115 * R, 0.045 * R, (hw * 2 - 0.025) * R, mat('#49546B', { rough: 0.9 }));
      c.castShadow = false;
      c.position.x = (k - (n - 1) / 2) * pitch;
      cleats.add(c);
    }
    bake(cleats, { oneRough: 0.85, lean: true });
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
  gallop: { base: 'wheels', hull: 'knight' },
  comet: { base: 'wheels', hull: 'racer' },
};
/** 足回りの飾り: 大きな噴射口（ブースター）・赤い尾びれ（ダッシュ）・柱の上の輪（テレポ）・横のロケット（ローラー） */
export type LegTrim = 'booster' | 'spoiler' | 'blink' | 'rocket' | 'anchor';
export interface LegLook {
  base: LegBase;
  trim?: LegTrim;
  /** 専用の形を持つ車体（ワンオフ機体）の足回り。車体・足回り・砲塔をまとめて、その形の作りに任せる（vehicle.ts の HULLS） */
  hull?: 'knight' | 'racer';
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
  const legs: Legs = { wheels: [], treads: [], jets: [] };
  // ホバーは vehicle-hover.ts（車体の寸法が要るので、vehicle.ts から付ける）
  if (base === 'tracks') trackSet(body, frame, R, legs, wide);
  else if (base === 'wheels') wheelSet(body, frame, R, legs.wheels);
  if (trim) legs.tail = legTrim(body, trim, frame, R, rearX, lift, hull, legs.jets);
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
  jets: Legs['jets'],
): THREE.Group | undefined {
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
    const pair = put(new THREE.Group(), rearX + (heavy ? 0.5 : 0) * R, hull.top - (heavy ? 0.02 : 0.3));
    for (const s of [-1, 1]) {
      const f = chamfer(fin, 0.1 * R, mat('#E05A4F', { rough: 0.35 }), 0.02 * R);
      // 成形色の白い差し込みを尾びれの両面に見せる。
      const inset = box(0.29 * R, 0.08 * R, 0.108 * R, mat('#FFF3DC'));
      inset.position.set(-0.37 * R, 0.72 * R, 0);
      f.add(inset);
      f.rotation.x = s * 0.55;
      // 車体の低いバギーほど小さく（車体の高さとのつり合い）
      f.scale.setScalar(frame === 'S' ? 0.96 : heavy ? 1.1 : 0.98);
      f.position.z = s * (hull.halfW - (heavy ? 0.1 : 0.02)) * R;
      pair.add(f);
    }
    return pair;
  } else if (trim === 'blink') {
    // テレポ: 高い柱の上の、横向きの光る輪（2重）と玉。背負い物と運転台より高く、どの向きからも見える
    const x = rearX + (heavy ? 0.35 : 0.2) * R;
    const y = hull.top + 1.02;
    const mast = cyl(0.04 * R, 0.05 * R, (y - hull.top) * R, 6, chrome(METAL, 0.35));
    put(mast, x, (y + hull.top) / 2);
    put(cyl(0.11 * R, 0.17 * R, 0.16 * R, 8, mat(METAL)), x, y - 0.08);
    put(cyl(0.055 * R, 0.09 * R, 0.2 * R, 8, mat(HUB)), x, y + 0.09);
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
      const brace = box(2 * r * R, 0.045 * R, 0.045 * R, mat(METAL));
      if (dy) brace.rotation.y = Math.PI / 2;
      put(brace, x, y + dy);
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
      put(cyl(0.08 * R, 0.09 * R, 0.04 * R, 6, mat(HUB)), x, hull.top + 0.35, z);
      put(cyl(0.16 * R, 0.18 * R, 0.08 * R, 8, mat(METAL)), x, 0.42, z);
    }
  } else if (trim === 'rocket') {
    // ロケットローラー: 車体の左右に抱えた大きなロケット（白い胴・赤い先・後ろの大きな炎）。横からも前からも見える。
    // バギーは背負い物が車体の幅からはみ出すので、後ろの車輪の上へ外に出す
    const out = frame === 'S' ? 0.35 : 0.2;
    for (const s of [-1, 1]) {
      const x = rearX + 0.75 * R;
      const y = hull.top + (frame === 'S' ? 0.12 : -0.05);
      const z = s * (hull.halfW + out);
      const mount = box(0.44 * R, 0.16 * R, (out + 0.16) * R, mat(METAL));
      put(mount, x, hull.top - 0.06, z - s * out * 0.5);
      const can = cyl(0.16 * R, 0.16 * R, 0.9 * R, 10, mat('#F1EDE2', { rough: 0.35 }));
      can.rotation.z = Math.PI / 2;
      put(can, x, y, z);
      for (const end of [-1, 1]) {
        const collar = cyl(0.18 * R, 0.18 * R, 0.075 * R, 10, mat(end < 0 ? METAL : '#E04F4F'));
        collar.rotation.z = Math.PI / 2;
        put(collar, x + (end < 0 ? -0.43 : 0.3) * R, y, z);
      }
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
      // 銀の縁と奥まった光を分け、後ろからラッパの内側が見えるようにする。
      const nozzle = (m: THREE.Material, ...section: [number, number][]) => {
        const piece = turned(rb * R, R, section, 12, m);
        piece.rotation.z = Math.PI / 2;
        put(piece, x - neck * R, y, z);
      };
      nozzle(chrome(METAL, 0.35), [0.62, -0.01], [0.62, 0.12], [1, 0.4]);
      const lip = 0.49;
      nozzle(chrome(), [1, 0.4], [1.04, 0.46], [0.97, lip], [0.79, lip]);
      nozzle(mat(INK), [0.79, lip], [0.56, 0.24]);
      const glow = cyl(rb * 0.6 * R, rb * 0.6 * R, 0.03 * R, 12, fire);
      glow.rotation.z = Math.PI / 2;
      glow.castShadow = false;
      put(glow, x - (neck + 0.24) * R, y, z);
      jets.push(new THREE.Vector3(x - (neck + lip) * R, y * R, z * R));
      // 前を向いた空気の取り入れ口（橙の縁）: 車体の横に張り出し、前からの絵でも「噴射で走る」と読める
      const sx = heavy ? x + 0.36 * R : x + 0.62 * R;
      const sz = s * (hull.halfW + (heavy ? 0.2 : 0.1));
      const sy = heavy ? y : hull.top - 0.14;
      // 取り入れ口を車体の側面から伸びる台で支える。
      put(box(0.75 * R, 0.125 * R, 0.28 * R, mat(METAL)), sx - 0.24 * R, sy, sz - s * 0.1);
      const duct = rbox(0.5 * R, 0.24 * R, 0.2 * R, chrome(METAL, 0.35), 0.05 * R);
      put(duct, sx, sy, sz);
      const mouth = rbox(0.05 * R, 0.3 * R, 0.26 * R, mat('#F08A3C', { rough: 0.4 }), 0.02 * R);
      put(mouth, sx + 0.26 * R, sy, sz);
      const dark = box(0.02 * R, 0.2 * R, 0.16 * R, mat(INK));
      dark.castShadow = false;
      put(dark, sx + 0.29 * R, sy, sz);
      put(box(0.03 * R, 0.035 * R, 0.16 * R, mat(METAL)), sx + 0.3 * R, sy, sz);
    }
  }
}
