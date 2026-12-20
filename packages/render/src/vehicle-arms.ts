/**
 * 武装の形（主武器の砲身・盾と反射板）。サブと装置の背負い物は vehicle-packs.ts。
 * 種類の見分けは今までどおり形で付け、金属の輪や口金を足して「おもちゃの部品」に見せる。
 */
import * as THREE from 'three';
import { INK, METAL, box, chrome, cyl, mat, rbox } from './look';
import { band, plinth, turned } from './vehicle-enamel';
import { buildHammerHead, HEAD_RADIUS } from './hammer-head';
import { buildLance } from './vehicle-lance';
import { buildTwin, TWIN_GAP } from './vehicle-twin';

export { guardPlate } from './vehicle-enamel';

/** 成形色の境目。光の演出と区別できるよう、飾りには発光を使わない。 */
const IVORY = '#F1EDE2';
const POP = '#DE5149';

/** ドリルの溝（刃の銀と見分ける明るい橙。回ると流れて見える） */
const GLOW_DRILL = '#F2A65A';

/** 砲身を組むときの道具（R を掛けた寸法で置く） */
interface Kit {
  R: number;
  /** 黒い砲身・銀の金具 */
  ink: THREE.Material;
  steel: THREE.Material;
  /** 部品を置く（x は前、y は上、z は左右） */
  add: <T extends THREE.Object3D>(m: T, x: number, y?: number, z?: number) => T;
  /** x 向きの筒（半径 r1→r2、長さ len。どれも R に対する割合） */
  tube: (r1: number, r2: number, len: number, seg: number, m: THREE.Material) => THREE.Mesh;
  /** そのほかの形を足す入れ物 */
  g: THREE.Group;
  /** 先の位置（中心から、R に対する割合）。look に reach があるときだけ大きさごとの値が入る */
  tip?: number;
}

/**
 * 主武器1つの見た目の型。形（build）と砲口の位置（muzzle）を同じ所に書く。
 * 砲口は発射の光と、弾が見え始める位置に使う（shots.ts）。形だけ直して砲口を直し忘れると
 * 光と弾がずれるので、必ず並べて書く。x は先端、z は左右に並ぶ口（R に対する割合）
 */
export interface MainLook {
  /** paired は左右の砲口から一度に撃つ。ほかの複数砲口は交互に光る。 */
  muzzle: { x: number; z?: number[]; paired?: boolean };
  /** 近接の武器の、振った・打ち込んだ瞬間の演出の形（fx-melee.ts）。弾の出ない武器だけ */
  strike?: 'pile' | 'hammer' | 'drill' | 'upper' | 'lance';
  /**
   * 近接の武器で、見た目の先を当たりの届く所に合わせる物だけ: 大きさごとの「中心から先までの長さ ÷ 車体の半径」。
   * エンジンの届く距離（射程 × 大きさの倍率）÷ 車体の半径と同じ値（app の looks.test.ts が突き合わせる）。
   * move がない武器（ドリル）は、ふだんからこの長さで、砲口もこの位置になる
   */
  reach?: Record<'S' | 'M' | 'L', number>;
  /**
   * 振る瞬間だけ reach まで伸びる近接の武器の、動きの型（melee-track.ts・melee-pose.ts）。ふだんの先は muzzle の位置のまま。
   * 動かす部品は名前つきの入れ物に入れる（ARM_PARTS）
   */
  move?: 'hammer' | 'pile' | 'upper';
  build: (k: Kit) => void;
}

/**
 * 砲身の中で動かす部品の名前（入れ物の name）。view が毎フレーム動かすので、砲身とは別にまとめる（vehicle.ts）。
 * spin = 回る刃（ドリル）、swing = 付け根を軸に上下へ振る腕、slide・slide2 = 伸び縮みする柄の 2 段、stake = 前後に走る杭
 */
export const ARM_PARTS = ['spin', 'swing', 'slide', 'slide2', 'hammerHead', 'stake'] as const;
const HAMMER_CENTER = 1.32;
/** 振る腕の軸（付け根の箱の真ん中。R に対する割合） */
export const ARM_PIVOT = 0.3;
/** 名前つきの入れ物を parent の下に作る（x は R を掛けた位置） */
function part(name: (typeof ARM_PARTS)[number], parent: THREE.Object3D, x = 0): THREE.Group {
  const o = new THREE.Group();
  o.name = name;
  o.position.x = x;
  parent.add(o);
  return o;
}
/** 入れ物に部品を置く */
function put<T extends THREE.Object3D>(into: THREE.Object3D, m: T, x: number, y = 0, z = 0): T {
  m.position.set(x, y, z);
  into.add(m);
  return m;
}
/**
 * 振る腕の骨組み（ハンマー・うちあげアーム）: 付け根の軸 swing の下に、外の筒（動かない）と、伸び縮みする 2 段（slide・slide2）。
 * 位置は軸からの長さ。2 段は、ふだんは外の筒の中に重なっていて、振る瞬間に同じ量ずつ前へ出る。返すのは先の段（頭・爪を付ける所）
 */
function telescope({ R, ink }: Kit, g: THREE.Group, sleeve: number): THREE.Group {
  const swing = part('swing', g, ARM_PIVOT * R),
    s1 = part('slide', swing),
    s2 = part('slide2', s1);
  put(swing, rbox(sleeve * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), (sleeve / 2 + 0.02) * R);
  for (const x of [0.32, 0.49]) {
    const stripe = box(0.075 * R, 0.02 * R, 0.13 * R, mat(IVORY, { rough: 0.6 }));
    put(swing, stripe, x * R, 0.1 * R);
  }
  put(s1, rbox(1.2 * R, 0.15 * R, 0.15 * R, mat(METAL, { rough: 0.45 }), 0.03 * R), 0.3 * R);
  put(s2, rbox(1.25 * R, 0.11 * R, 0.11 * R, ink, 0.02 * R), 0.275 * R);
  return s2;
}

/** 主武器の見た目の表（data の parts.json の main と同じ名前）。足すときはここに1つ足す */
export const MAIN_LOOKS: Record<string, MainLook> = {
  // ポップブラスター: 短く太い1本（空気でっぽう）。上に空気だまりの玉、口は銀の口金
  blaster: {
    muzzle: { x: 1.14 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.15, 0.17, 0.55, 10, ink), 0.72 * R);
      add(
        turned(R, steel, [
          [0.955, 0.14],
          [0.99, 0.2],
          [1.09, 0.235],
          [1.14, 0.21],
          [1.14, 0.145],
          [1.1, 0.12],
        ]),
        0,
      );
      add(tube(0.14, 0.14, 0.12, 10, ink), 1.04 * R);
      add(band(R, mat(POP), 0.19, 0.19), 0.81 * R);
      add(band(R, steel, 0.189, 0.12), 0.59 * R);
      const tank = new THREE.Mesh(new THREE.IcosahedronGeometry(0.15 * R, 1), mat(IVORY));
      tank.castShadow = true;
      add(tank, 0.56 * R, 0.21 * R);
    },
  },
  // ロングライフル: 細い1本の筒。先に横向きの口金（上から見ると T の字）、上に大きな照準器。
  // 同じ長物の照準レーザー（2枚の板と赤い芯）と、輪郭で分ける（ADR-200）
  rifle: {
    muzzle: { x: 2.07 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.08, 0.09, 1.75, 8, ink), 1.07 * R);
      add(tube(0.12, 0.095, 0.24, 8, steel), 1.8 * R);
      add(band(R, mat(POP), 0.097, 0.13, 8), 1.39 * R);
      add(rbox(0.16 * R, 0.16 * R, 0.56 * R, steel, 0.04 * R), 1.98 * R);
      // 照準器（上の太い筒。前が広い）
      add(tube(0.1, 0.1, 0.55, 8, mat(METAL)), 0.72 * R, 0.22 * R);
      add(band(R, steel, 0.115, 0.105, 8), 0.525 * R, 0.22 * R);
      add(tube(0.15, 0.1, 0.12, 8, steel), 1.05 * R, 0.22 * R);
      add(tube(0.12, 0.12, 0.02, 8, mat('#8FD3E8', { emissive: '#2A6A80' })), 1.115 * R, 0.22 * R);
    },
  },
  // ばらまきショット: 横に平たく開いたラッパ口（弾が横へ広がる）。上から見ても扇の形で分かる
  scatter: {
    muzzle: { x: 1.27 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.12, 0.13, 0.5, 8, ink), 0.66 * R);
      add(band(R, mat('#DB7143'), 0.14, 0.19, 8), 0.65 * R);
      const bell = add(tube(0.42, 0.12, 0.4, 12, steel), 1.07 * R);
      bell.scale.x = 0.5;
      const lip = new THREE.Mesh(new THREE.TorusGeometry(0.42 * R, 0.045 * R, 5, 12), mat('#AB453C'));
      lip.rotation.y = Math.PI / 2;
      lip.scale.y = 0.5;
      lip.castShadow = true;
      add(lip, 1.27 * R);
      const hole = add(tube(0.36, 0.36, 0.02, 12, mat(INK)), 1.265 * R);
      hole.scale.x = 0.5;
    },
  },
  cannon: {
    muzzle: { x: 1.56 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.26, 0.24, 1.25, 10, ink), 0.78 * R);
      add(
        turned(R, steel, [
          [1.19, 0.25],
          [1.27, 0.33],
          [1.48, 0.33],
          [1.56, 0.27],
          [1.56, 0.18],
        ]),
        0,
      );
      add(band(R, mat('#D7773E'), 0.28, 0.19), 1.025 * R);
      add(tube(0.28, 0.28, 0.14, 10, steel), 0.5 * R);
      add(tube(0.2, 0.2, 0.02, 10, mat(INK)), 1.555 * R);
    },
  },
  // ぽんぽん迫撃砲: 斜め上を向いた短く太い筒と、左右に開いた二脚、足元に丸い台。
  // 上から見ると「短い筒と V の字」（ドカンキャノンは長い 1 本の筒）
  mortar: {
    muzzle: { x: 1.08 },
    build: ({ R, ink, steel, add, tube }) => {
      const up = 0.62;
      add(tube(0.25, 0.22, 0.8, 10, ink), 0.72 * R, 0.2 * R).rotation.z += up;
      add(band(R, mat(IVORY), 0.27, 0.19), 0.81 * R, 0.265 * R).rotation.z += up;
      add(tube(0.3, 0.3, 0.12, 10, steel), 1.02 * R, 0.41 * R).rotation.z += up;
      add(tube(0.2, 0.2, 0.02, 10, mat(INK)), 1.07 * R, 0.45 * R).rotation.z += up;
      add(cyl(0.3 * R, 0.34 * R, 0.07 * R, 10, steel), 0.42 * R, -0.12 * R);
      for (const s of [-1, 1]) {
        const leg = add(rbox(0.07 * R, 0.62 * R, 0.07 * R, steel, 0.02 * R), 0.98 * R, 0.1 * R, s * 0.27 * R);
        leg.rotation.x = s * 0.75;
      }
    },
  },
  // ひのたまランチャー: 赤い燃料の玉と、先の開いた丸い火口。口の中が橙に光る。
  // 上から見ると「玉と、先の太い筒」（ばらまきショットの口は横に平たい）
  fireball: {
    muzzle: { x: 1.42 },
    build: ({ R, ink, steel, add, tube }) => {
      const tank = new THREE.Mesh(new THREE.IcosahedronGeometry(0.24 * R, 1), mat('#D9473B', { rough: 0.35 }));
      tank.castShadow = true;
      add(tank, 0.6 * R, 0.14 * R);
      add(band(R, mat('#AD3534'), 0.252, 0.12), 0.6 * R, 0.14 * R);
      add(tube(0.1, 0.1, 0.5, 8, ink), 0.95 * R);
      add(tube(0.3, 0.12, 0.3, 12, steel), 1.27 * R);
      add(tube(0.24, 0.24, 0.02, 12, mat('#FF8A3D', { emissive: '#C8501A' })), 1.415 * R);
    },
  },
  // もくもくスプレー: 水色の霧吹きのボトル。銀の首と、白い吹き口（短い）
  mist: {
    muzzle: { x: 1.22 },
    build: ({ R, ink, steel, add, tube }) => {
      add(tube(0.245, 0.245, 0.5, 10, mat('#7FC8E8', { rough: 0.3 })), 0.6 * R);
      add(band(R, mat(IVORY), 0.26, 0.16), 0.61 * R);
      add(tube(0.12, 0.2, 0.14, 10, steel), 0.92 * R);
      add(rbox(0.2 * R, 0.26 * R, 0.2 * R, ink, 0.04 * R), 1.08 * R);
      add(tube(0.07, 0.12, 0.06, 10, mat('#F1EDE2')), 1.2 * R);
    },
  },
  // あなうめランチャー: 短く太い紺の筒に、上を向いた赤い矢印の羽（逆転の印）。口は金の輪
  underdog: {
    muzzle: { x: 1.36 },
    build: ({ R, ink, add, tube }) => {
      add(tube(0.22, 0.2, 0.94, 10, ink), 0.88 * R);
      add(band(R, mat(POP), 0.233, 0.16), 0.8 * R);
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.22 * R, 0.05 * R, 5, 12), mat('#E0B13C', { rough: 0.35 }));
      ring.rotation.y = Math.PI / 2;
      ring.castShadow = true;
      add(ring, 1.35 * R);
      const fin = new THREE.Mesh(new THREE.ConeGeometry(0.16 * R, 0.3 * R, 3), mat('#E05A4F', { rough: 0.4 }));
      fin.castShadow = true;
      add(fin, 0.8 * R, 0.33 * R);
    },
  },
  bounce: {
    muzzle: { x: 1.72 },
    build: ({ R, ink, steel, add, tube }) => {
      add(rbox(1.2 * R, 0.28 * R, 0.28 * R, ink, 0.05 * R), 0.8 * R);
      // 上から見ても読める二本の山形。
      for (const x of [0.63, 0.94])
        for (const s of [-1, 1]) {
          const mark = box(0.095 * R, 0.025 * R, 0.14 * R, mat('#7FE0B0'));
          mark.rotation.y = -s * 0.55;
          add(mark, x * R, 0.142 * R, s * 0.061 * R);
        }
      add(tube(0.2, 0.2, 0.1, 8, steel), 1.34 * R);
      const ball = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22 * R, 1), mat('#7FE0B0', { rough: 0.25 }));
      ball.castShadow = true;
      add(ball, 1.5 * R);
    },
  },
  // 照準レーザー: 2枚の細い板のあいだに、赤く光る芯。根元に発振器の箱、先に大きな赤いレンズ（ひし形）。
  // 上から見ると 2 本の線とそのあいだの赤（ライフルは 1 本の線と T の字の口金）
  laser: {
    muzzle: { x: 2.27 },
    build: ({ R, ink, steel, add, tube }) => {
      const red = mat('#FF5A5A', { emissive: '#B01818' });
      add(rbox(0.42 * R, 0.3 * R, 0.5 * R, ink, 0.05 * R), 0.56 * R);
      add(box(0.21 * R, 0.045 * R, 0.2 * R, mat(POP)), 0.59 * R, 0.146 * R);
      for (const z of [-0.18, 0.18]) add(rbox(1.36 * R, 0.2 * R, 0.07 * R, ink, 0.02 * R), 1.4 * R, 0, z * R);
      add(tube(0.05, 0.05, 1.3, 6, red), 1.4 * R).castShadow = false;
      for (const x of [1.05, 1.6]) add(rbox(0.07 * R, 0.25 * R, 0.46 * R, steel, 0.02 * R), x * R);
      const lens = new THREE.Mesh(new THREE.OctahedronGeometry(0.21 * R), red);
      lens.castShadow = true;
      add(lens, 2.1 * R);
    },
  },
  // ここから近接（弾は撃たない。砲口は先端の位置）
  // うちあげアーム: 伸びる腕の先に、すくい上げる四角すいの爪。振りかぶりで腕を下げて伸ばし、下から振り上げる（melee-pose.ts）
  upper: {
    strike: 'upper',
    muzzle: { x: 1.5 },
    reach: { S: 3.125, M: 2.94, L: 2.6 },
    move: 'upper',
    build: (k) => {
      const { R, steel, tube, g } = k,
        end = telescope(k, g, 0.78),
        tip = new THREE.Mesh(new THREE.ConeGeometry(0.35 * R, 0.5 * R, 4), steel);
      tip.rotation.z = -Math.PI / 2;
      tip.castShadow = true;
      put(end, tip, (1.25 - ARM_PIVOT) * R);
      put(g.getObjectByName('swing')!, tube(0.2, 0.2, 0.1, 8, steel), (0.98 - ARM_PIVOT) * R);
    },
  },
  // ぶんぶんハンマー: 柄の先の軸で頭を回し、振り下ろしたときに打面をそろえる。
  hammer: {
    strike: 'hammer',
    muzzle: { x: HAMMER_CENTER + HEAD_RADIUS },
    reach: { S: 3.44, M: 3.24, L: 2.86 },
    move: 'hammer',
    build: (k) => {
      const end = telescope(k, k.g, 0.8);
      const head = part('hammerHead', end, (HAMMER_CENTER - ARM_PIVOT) * k.R);
      buildHammerHead(head, k.R, k.ink, k.steel);
    },
  },
  // ガトリング: 輪に束ねた6本の砲身と、横の弾の箱
  gatling: {
    muzzle: { x: 1.45 },
    build: ({ R, ink, steel, add, tube }) => {
      for (let k = 0; k < 6; k++) {
        const a = (k / 6) * Math.PI * 2;
        add(tube(0.055, 0.055, 1.0, 6, ink), 0.95 * R, Math.sin(a) * 0.17 * R, Math.cos(a) * 0.17 * R);
      }
      add(tube(0.26, 0.26, 0.1, 12, steel), 1.3 * R);
      add(tube(0.26, 0.26, 0.1, 12, mat('#BC5541')), 0.9 * R);
      add(tube(0.31, 0.31, 0.26, 12, steel), 0.5 * R);
      add(rbox(0.36 * R, 0.26 * R, 0.22 * R, mat('#8A91AD', { rough: 0.45 }), 0.04 * R), 0.5 * R, -0.02 * R, 0.38 * R);
    },
  },
  // ぐりぐりドリル: 先が届く所まで伸びた長い円すいの刃（当たり＝見た目の先、hisato 2026-12-12）。
  // 刃（らせんの溝ごと）は spin の入れ物に入れ、打ち込むたびに回す（view.ts）
  drill: {
    strike: 'drill',
    muzzle: { x: 2.82 },
    reach: { S: 3, M: 2.82, L: 2.49 },
    build: ({ R, ink, steel, add, g, tip }) => {
      const T = tip ?? 2.82,
        base = 0.85,
        L = T - base;
      add(rbox(0.6 * R, 0.22 * R, 0.22 * R, ink, 0.04 * R), 0.55 * R);
      add(
        turned(R, mat(METAL), [
          [0.69, 0.1],
          [0.76, 0.26],
          [0.8, 0.28],
          [0.88, 0.28],
        ]),
        0,
      );
      const spin = new THREE.Group();
      spin.name = 'spin';
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.3 * R, L * R, 6), steel);
      cone.rotation.z = -Math.PI / 2;
      cone.position.x = (L / 2) * R;
      cone.castShadow = true;
      spin.add(cone);
      // らせんの溝（斜めの輪を刃の長さに合わせて並べる。回ると溝が流れて見える）
      const n = Math.max(3, Math.round(L / 0.3));
      for (let k = 0; k < n; k++) {
        const u = (k + 0.5) / n,
          r = 0.3 * (1 - u) + 0.02;
        const ring = new THREE.Mesh(new THREE.TorusGeometry(r * R, 0.03 * R, 4, 8), mat(GLOW_DRILL, { rough: 0.4 }));
        ring.rotation.set(0, Math.PI / 2 + 0.45, 0);
        ring.position.x = u * L * R;
        spin.add(ring);
      }
      spin.position.x = base * R;
      g.add(spin);
    },
  },
  curve: {
    muzzle: { x: 1.57 },
    build: ({ R, ink, steel, add, tube }) => {
      add(rbox(1.1 * R, 0.2 * R, 0.2 * R, ink, 0.04 * R), 0.75 * R);
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.22 * R, 0.07 * R, 5, 10),
        mat('#C9A8FF', { emissive: '#4A2A80' }),
      );
      ring.rotation.y = Math.PI / 2;
      add(ring, 1.35 * R);
      for (const s of [-1, 1]) {
        const arc = new THREE.Mesh(new THREE.TorusGeometry(0.19 * R, 0.043 * R, 4, 6, Math.PI), steel);
        arc.rotation.x = (s * Math.PI) / 2;
        arc.castShadow = true;
        add(arc, 0.91 * R, 0, s * 0.054 * R);
      }
      add(tube(0.14, 0.14, 0.08, 8, steel), 1.2 * R);
    },
  },
  bow: {
    muzzle: { x: 1.5 },
    build: ({ R, ink, steel, add }) => {
      add(rbox(1.3 * R, 0.12 * R, 0.12 * R, ink, 0.03 * R), 0.85 * R);
      // 弓の腕（左右に反った2枚の板）と弦
      for (const s of [-1, 1]) {
        const limb = rbox(0.12 * R, 0.12 * R, 0.5 * R, mat('#E8E4DA', { rough: 0.4 }), 0.03 * R);
        limb.rotation.y = s * 0.35;
        add(limb, 0.9 * R, 0, s * 0.24 * R);
        const bead = new THREE.Mesh(new THREE.IcosahedronGeometry(0.077 * R, 0), mat(POP));
        bead.castShadow = true;
        add(bead, 0.967 * R, 0, s * 0.422 * R);
      }
      add(box(0.02 * R, 0.02 * R, 0.88 * R, steel), 0.76 * R);
    },
  },
  peagun: {
    muzzle: { x: 1.45 },
    build: ({ R, ink, steel, add, tube }) => {
      // 細い1本の砲身と、下に抱えた緑の丸い弾倉（豆粒の入れ物）
      add(tube(0.06, 0.06, 1.2, 8, ink), 0.85 * R);
      add(band(R, mat('#7BC86C'), 0.068, 0.19, 8), 1.1 * R);
      add(tube(0.09, 0.09, 0.1, 8, steel), 1.4 * R);
      const drum = cyl(0.24 * R, 0.24 * R, 0.16 * R, 12, mat('#7BC86C', { rough: 0.35 }));
      drum.rotation.x = Math.PI / 2;
      add(drum, 0.6 * R, -0.18 * R);
      for (const z of [-0.09, 0.09]) {
        const cap = cyl(0.1 * R, 0.1 * R, 0.02 * R, 8, steel);
        cap.rotation.x = Math.PI / 2;
        add(cap, 0.6 * R, -0.18 * R, z * R);
      }
    },
  },
  // 近接（くいうちバンカー）: 四角い筒から長い杭が突き出る。筒の輪は打ち込む仕掛け。
  // 杭（stake）は筒を貫く 1 本の棒で、溜めで後ろへ引かれ（赤い尻が砲塔の後ろに出る）、打つと前へ飛び出す（melee-pose.ts）
  pile: {
    strike: 'pile',
    muzzle: { x: 1.75 },
    reach: { S: 3.125, M: 2.94, L: 2.6 },
    move: 'pile',
    build: ({ R, ink, steel, add, tube, g }) => {
      add(rbox(0.95 * R, 0.34 * R, 0.34 * R, ink, 0.05 * R), 0.75 * R);
      for (const x of [0.45, 0.75, 1.05]) add(tube(0.22, 0.22, 0.082, 4, mat(POP)), x * R);
      const stake = part('stake', g);
      put(stake, tube(0.07, 0.07, 1.85, 8, steel), 0.675 * R);
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.07 * R, 0.16 * R, 8), steel);
      tip.rotation.z = -Math.PI / 2;
      tip.castShadow = true;
      put(stake, tip, 1.67 * R);
      put(stake, tube(0.11, 0.11, 0.1, 8, mat(POP)), -0.25 * R);
    },
  },
  // いっきうちランス（ホップナイトのそろいの武器）: 先が届く所まで伸びた馬上試合の槍。ふだんからこの長さで構える（形は vehicle-lance.ts）
  lance: {
    strike: 'lance',
    muzzle: { x: 3.647 },
    reach: { S: 3.875, M: 3.647, L: 3.219 },
    build: ({ R, ink, steel, g, tip }) => buildLance(R, g, ink, steel, tip ?? 3.647),
  },
  // ふたごニードル（スピードレーサーのそろいの武器）: 左右に離れた 2 本の細い筒。砲口は 2 つ（エンジンの sh.pair と同じ割合。形は vehicle-twin.ts）
  twin: {
    muzzle: { x: 1.62, z: [-TWIN_GAP, TWIN_GAP], paired: true },
    build: ({ R, ink, steel, g }) => buildTwin(R, g, ink, steel),
  },
};
/** 表にない主武器（データだけ先に足したとき）の仮の形: 短い筒 */
const PLAIN_MAIN: MainLook = {
  muzzle: { x: 1.22 },
  build: ({ R, ink, steel, add, tube }) => {
    add(tube(0.09, 0.09, 1.0, 8, ink), 0.7 * R);
    add(tube(0.12, 0.12, 0.12, 8, steel), 1.16 * R);
  },
};

/** 主武器の砲口（砲身から見た位置）。口が2つある武器は2つ返す */
export function muzzlesOf(main: string, R: number, frame: 'S' | 'M' | 'L' = 'M'): THREE.Vector3[] {
  const look = MAIN_LOOKS[main] ?? PLAIN_MAIN,
    m = look.muzzle,
    x = (look.move ? undefined : look.reach?.[frame]) ?? m.x;
  return (m.z ?? [0]).map((z) => new THREE.Vector3(x * R, 0, z * R));
}

/** 主武器の砲身（+x が砲口）。形は MAIN_LOOKS の表から */
export function barrelFor(main: string, R: number, frame: 'S' | 'M' | 'L' = 'M'): THREE.Group {
  const g = new THREE.Group();
  const add = <T extends THREE.Object3D>(m: T, x: number, y = 0, z = 0): T => (m.position.set(x, y, z), g.add(m), m);
  const tube = (r1: number, r2: number, len: number, seg: number, m: THREE.Material) => {
    const c = cyl(r1 * R, r2 * R, len * R, seg, m);
    c.rotation.z = -Math.PI / 2;
    return c;
  };
  add(plinth(R), 0);
  const look = MAIN_LOOKS[main] ?? PLAIN_MAIN;
  look.build({ R, ink: mat(INK, { rough: 0.6 }), steel: chrome(), add, tube, g, tip: look.reach?.[frame] });
  return g;
}

/** 砲身の中の、動かす部品（ARM_PARTS の名前の入れ物）。無い名前は入らない */
export function armParts(barrel: THREE.Object3D): Partial<Record<(typeof ARM_PARTS)[number], THREE.Object3D>> {
  const out: Partial<Record<(typeof ARM_PARTS)[number], THREE.Object3D>> = {};
  for (const n of ARM_PARTS) {
    const o = barrel.getObjectByName(n);
    if (o) out[n] = o;
  }
  return out;
}

/** 防御の見た目の仲間: なし・構えで前に出す板（盾・反射板）・車体の左右に張る追加装甲 */
export type DefenseFamily = 'none' | 'guard' | 'armor' | 'plate' | 'sponge' | 'crest';

/**
 * 防御の見た目の表（data の parts.json の defense と同じ名前）。足すときはここに1行足す。
 * guard の板の形は guardPlate、armor と plate（ぶあつい鉄板）の板は vehicle.ts
 */
export const DEFENSE_LOOKS: Record<string, DefenseFamily> = {
  none: 'none',
  shield: 'guard',
  reflector: 'guard',
  armor: 'armor',
  plate: 'plate',
  sponge: 'sponge',
  crest: 'crest',
};
