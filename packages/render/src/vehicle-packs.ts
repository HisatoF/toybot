/**
 * サブ武器・装置（車体の後ろに載せる背負い物）の形。
 *
 * 決まり（ADR-182）: 異なるパーツは同じ見た目を使わない。1つの名前に1つの形を書き、色だけ変えた使い回しもしない。
 * 見下ろしのカメラで見分けが付くよう、上から見た輪郭（数・向き・丸か角か）で違いを出し、色は補いに使う。
 * どれも同じ台（金属の小さな盆）に載せる。盆は載せ方の部品で、見分けには数えない。
 * 同じ見た目がないかは vehicle-packs.test.ts が形と色の指紋で見る。
 */
import * as THREE from 'three';
import { INK, METAL, chrome, cyl, mat, rbox } from './look';

/** 背負い物を組む道具。寸法はどれも R に対する割合（x は前、y は上、z は左右） */
export interface PackKit {
  R: number;
  /** 部品を置く */
  put: <T extends THREE.Object3D>(m: T, x: number, y: number, z?: number) => T;
  /** 玉（半径 r、細かさ d） */
  ball: (r: number, m: THREE.Material, d?: number) => THREE.Mesh;
  /** 筒（y 向き。上の半径 rt・下の半径 rb・長さ h） */
  tube: (rt: number, rb: number, h: number, seg: number, m: THREE.Material) => THREE.Mesh;
  /** 角を丸めた箱 */
  blk: (w: number, h: number, d: number, m: THREE.Material, r?: number) => THREE.Mesh;
  /** 円すい（y 向き） */
  cone: (r: number, h: number, seg: number, m: THREE.Material) => THREE.Mesh;
  /** 輪（xy 面。半径 r、太さ t、arc は弧の角度） */
  ring: (r: number, t: number, m: THREE.Material, arc?: number) => THREE.Mesh;
  ink: THREE.Material;
  steel: THREE.Material;
}

export interface PackLook {
  /** 形の一言（見本ページの札に出す） */
  shape: string;
  build: (k: PackKit) => void;
}

const c = (color: string, emissive?: string) => mat(color, { rough: 0.4, emissive });
/** 前（+x）へ倒す（rad）。y 向きの部品を砲口の向きへ寝かせるのに使う */
const tilt = <T extends THREE.Object3D>(m: T, a: number): T => ((m.rotation.z = -a), m);

/** ロケットの弾1発（白い胴・色の先・羽4枚）。y 向き、長さ len */
function rocket(k: PackKit, body: string, nose: string, len: number, r: number): THREE.Group {
  const g = new THREE.Group();
  const b = k.tube(r, r, len * 0.7, 8, c(body));
  b.position.y = len * 0.35 * k.R;
  const n = k.cone(r, len * 0.3, 8, c(nose));
  n.position.y = len * 0.85 * k.R;
  g.add(b, n);
  for (let i = 0; i < 4; i++) {
    const f = k.blk(0.02, len * 0.22, r * 1.4, c(nose), 0.004);
    const a = (i / 4) * Math.PI * 2;
    f.position.set(Math.cos(a) * r * 0.9 * k.R, len * 0.12 * k.R, Math.sin(a) * r * 0.9 * k.R);
    f.rotation.y = -a;
    g.add(f);
  }
  return g;
}

/** サブ武器・装置の見た目の表（data の parts.json の sub・device と同じ名前）。足すときはここに1つ足す */
export const PACK_LOOKS: Record<string, PackLook> = {
  // ---- 置く・投げる爆弾 ----
  bomb: {
    shape: '導火線の付いた丸い爆弾',
    build: (k) => {
      k.put(k.ball(0.2, c('#3A3F55')), 0, 0.29);
      k.put(k.tube(0.06, 0.07, 0.07, 8, k.steel), 0.05, 0.48);
      const fuse = k.put(k.ring(0.07, 0.018, c('#E8E4DA'), Math.PI), 0.12, 0.52);
      fuse.rotation.y = Math.PI / 2;
    },
  },
  firebomb: {
    shape: '橙の炎が立つ、赤い丸びん',
    build: (k) => {
      k.put(k.ball(0.19, c('#D9473B')), 0, 0.27).scale.y = 0.85;
      k.put(k.tube(0.07, 0.09, 0.1, 8, c('#F3F1EA')), 0, 0.46);
      k.put(k.cone(0.07, 0.2, 6, c('#FF8A3D', '#C8501A')), 0, 0.6);
    },
  },
  clusterbomb: {
    shape: '黄の子爆弾を5つのせた、黄の帯の紺の樽',
    build: (k) => {
      k.put(k.tube(0.17, 0.19, 0.22, 10, c('#3A3F55')), 0, 0.27);
      k.put(k.tube(0.2, 0.2, 0.05, 10, c('#FFD23F')), 0, 0.25);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        k.put(k.ball(0.06, c('#FFD23F'), 0), Math.cos(a) * 0.1, 0.41, Math.sin(a) * 0.1);
      }
      k.put(k.tube(0.035, 0.035, 0.1, 6, k.steel), 0, 0.45);
    },
  },
  bigmine: {
    shape: '赤い踏み板の大きな円盤',
    build: (k) => {
      k.put(k.tube(0.25, 0.27, 0.12, 12, c(METAL)), 0, 0.16);
      k.put(k.tube(0.13, 0.15, 0.06, 12, c('#C8423A')), 0, 0.25);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.put(k.tube(0.03, 0.03, 0.04, 6, k.steel), Math.cos(a) * 0.2, 0.23, Math.sin(a) * 0.2);
      }
    },
  },
  mine: {
    shape: '針の付いた小さな丸屋根2つ',
    build: (k) => {
      for (const z of [-0.12, 0.12]) {
        const d = k.put(k.ball(0.11, c('#6B7A3A')), 0, 0.14, z);
        d.scale.y = 0.6;
        k.put(k.tube(0.015, 0.015, 0.1, 5, k.steel), 0, 0.24, z);
      }
    },
  },
  sticky: {
    shape: 'つぶれた緑のねばねばと、垂れたしずく',
    build: (k) => {
      const b = k.put(k.ball(0.21, c('#7FE0B0'), 2), 0, 0.24);
      b.scale.y = 0.72;
      for (const [x, z] of [
        [0.17, 0.08],
        [-0.06, 0.18],
        [0.02, -0.19],
      ])
        k.put(k.ball(0.05, c('#7FE0B0')), x, 0.13, z);
    },
  },
  cluster: {
    shape: '子弾を6つ抱いた黄色の親弾',
    build: (k) => {
      k.put(k.ball(0.16, c('#FFE08A')), 0, 0.29);
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        k.put(k.ball(0.055, c('#E08A3C'), 0), Math.cos(a) * 0.17, 0.29, Math.sin(a) * 0.17);
      }
      k.put(k.tube(0.05, 0.05, 0.06, 6, k.steel), 0, 0.47);
    },
  },
  // ---- 撃つ物 ----
  missile: {
    shape: '斜めの台に1発の大きなミサイル',
    build: (k) => {
      const rail = k.put(k.blk(0.08, 0.36, 0.1, k.ink), -0.04, 0.24);
      tilt(rail, 0.9);
      const m = rocket(k, '#F3F1EA', '#E8604C', 0.5, 0.08);
      tilt(m, 0.9);
      k.put(m, -0.17, 0.17);
    },
  },
  lowmissile: {
    shape: '寝かせた細いミサイル2本',
    build: (k) => {
      for (const z of [-0.11, 0.11]) {
        const m = rocket(k, '#5C6B8A', '#F25F7A', 0.5, 0.055);
        tilt(m, Math.PI / 2);
        k.put(m, -0.25, 0.17, z);
      }
      k.put(k.blk(0.08, 0.05, 0.36, k.ink), -0.05, 0.12);
    },
  },
  rockets: {
    shape: '5つの口が扇に並ぶ箱',
    build: (k) => {
      k.put(k.blk(0.3, 0.24, 0.46, c(METAL)), -0.04, 0.24);
      for (let i = 0; i < 5; i++) {
        const n = k.put(k.cone(0.045, 0.12, 6, c('#FF9A5C')), 0.15, 0.26, (i - 2) * 0.09);
        tilt(n, Math.PI / 2);
        n.rotation.y = -(i - 2) * 0.3;
      }
    },
  },
  rocketpod: {
    shape: '三脚に載った四つ口の砲台',
    build: (k) => {
      for (let i = 0; i < 3; i++) {
        const a = (i / 3) * Math.PI * 2;
        const leg = k.put(k.tube(0.02, 0.02, 0.22, 5, k.steel), Math.cos(a) * 0.1, 0.17, Math.sin(a) * 0.1);
        leg.rotation.set(Math.sin(a) * 0.4, 0, -Math.cos(a) * 0.4);
      }
      const box = k.put(k.blk(0.26, 0.22, 0.26, c('#4A5270')), 0, 0.36);
      tilt(box, 0.3);
      for (const y of [-0.05, 0.05])
        for (const z of [-0.06, 0.06]) {
          const n = k.put(k.tube(0.035, 0.035, 0.04, 8, c('#FFB36B')), 0.13, 0.38 + y, z);
          tilt(n, Math.PI / 2 - 0.3);
        }
    },
  },
  aa: {
    shape: '真上を向いた2本の銃身と丸い回り台',
    build: (k) => {
      k.put(k.tube(0.18, 0.2, 0.1, 10, c('#B8F0FF')), 0, 0.15);
      k.put(k.blk(0.16, 0.12, 0.24, c('#7FA8C8')), 0, 0.25);
      for (const z of [-0.06, 0.06]) {
        k.put(k.tube(0.03, 0.03, 0.34, 6, k.ink), 0.02, 0.45, z);
        k.put(k.tube(0.04, 0.04, 0.04, 6, k.steel), 0.02, 0.62, z);
      }
    },
  },
  superball: {
    shape: '受け皿に載った帯つきの大きなゴム玉',
    build: (k) => {
      k.put(k.tube(0.16, 0.12, 0.08, 10, k.steel), 0, 0.14);
      k.put(k.ball(0.19, c('#FF6FB5'), 2), 0, 0.33);
      const band = k.put(k.ring(0.19, 0.03, c('#FFFFFF')), 0, 0.33);
      band.rotation.x = Math.PI / 2 - 0.4;
    },
  },
  shime: {
    shape: '赤い帯の太いバズーカの筒',
    build: (k) => {
      const t = k.put(k.tube(0.12, 0.12, 0.56, 10, c('#E8E4DA')), -0.04, 0.26);
      tilt(t, Math.PI / 2);
      for (const x of [-0.2, 0.12]) {
        const b = k.put(k.tube(0.13, 0.13, 0.05, 10, c('#C8423A')), x, 0.26);
        tilt(b, Math.PI / 2);
      }
      const rim = k.put(k.ring(0.12, 0.025, k.steel), 0.24, 0.26);
      rim.rotation.y = Math.PI / 2;
      k.put(k.blk(0.08, 0.14, 0.08, k.ink), -0.04, 0.12);
    },
  },
  sky: {
    shape: '上を向いたお皿のアンテナと赤い的',
    build: (k) => {
      k.put(k.tube(0.03, 0.04, 0.16, 6, k.steel), 0, 0.17);
      const dish = new THREE.Mesh(
        new THREE.SphereGeometry(0.22 * k.R, 12, 5, 0, Math.PI * 2, Math.PI * 0.62, Math.PI * 0.38),
        c('#F3F1EA'),
      );
      dish.castShadow = true;
      k.put(dish, 0, 0.47);
      const t = k.put(k.ring(0.1, 0.02, c('#FF5A5A')), 0, 0.29);
      t.rotation.x = Math.PI / 2;
      k.put(k.tube(0.012, 0.012, 0.18, 4, k.steel), 0, 0.36);
      k.put(k.ball(0.03, c('#FF5A5A'), 0), 0, 0.46);
    },
  },
  // ---- 網・綱 ----
  net: {
    shape: '網目の巻かれた太い糸巻き',
    build: (k) => {
      const s = k.put(k.tube(0.17, 0.17, 0.34, 10, c('#E8E4DA')), 0, 0.27);
      s.rotation.x = Math.PI / 2;
      for (const z of [-0.1, 0, 0.1]) {
        k.put(k.ring(0.175, 0.012, c('#9A9488')), 0, 0.27, z);
      }
      for (const z of [-0.2, 0.2]) {
        const f = k.put(k.tube(0.22, 0.22, 0.04, 10, k.steel), 0, 0.27, z);
        f.rotation.x = Math.PI / 2;
      }
    },
  },
  net2: {
    shape: 'V の字に開いた小さな糸巻き2つ',
    build: (k) => {
      for (const s of [-1, 1]) {
        const g = new THREE.Group();
        const sp = k.tube(0.1, 0.1, 0.22, 10, c('#D8F0C0'));
        sp.rotation.z = Math.PI / 2;
        g.add(sp);
        for (const x of [-0.12, 0.12]) {
          const f = k.tube(0.13, 0.13, 0.03, 10, k.steel);
          f.rotation.z = Math.PI / 2;
          f.position.x = x * k.R;
          g.add(f);
        }
        g.rotation.y = s * 0.5;
        k.put(g, 0, 0.22, s * 0.12);
      }
    },
  },
  wire: {
    shape: '綱の巻き上げ機と前の鉤爪',
    build: (k) => {
      const s = k.put(k.tube(0.13, 0.13, 0.3, 10, c('#C9A27A')), -0.06, 0.24);
      s.rotation.x = Math.PI / 2;
      for (const z of [-0.17, 0.17]) {
        k.put(k.blk(0.3, 0.3, 0.04, c(METAL)), -0.06, 0.24, z);
      }
      k.put(k.blk(0.08, 0.08, 0.08, k.steel), 0.14, 0.24);
      for (const a of [-0.5, 0, 0.5]) {
        const claw = k.put(k.cone(0.03, 0.12, 4, k.steel), 0.22, 0.24 + Math.sin(a) * 0.05, a * 0.12);
        tilt(claw, Math.PI / 2);
        claw.rotation.x = a;
      }
    },
  },
  // ---- 弾に仕掛けがある物 ----
  swap: {
    shape: '向かい合う2本の矢じりを載せた柱',
    build: (k) => {
      k.put(k.blk(0.24, 0.12, 0.24, c('#FFB0E0')), 0, 0.16);
      k.put(k.tube(0.025, 0.025, 0.2, 6, k.steel), 0, 0.32);
      for (const s of [-1, 1]) {
        const a = k.put(k.cone(0.06, 0.14, 6, c('#FF7FCF')), s * 0.1, 0.44, s * 0.03);
        tilt(a, (s * Math.PI) / 2);
      }
      k.put(k.ball(0.04, c('#FFE4F4', '#A04080'), 0), 0, 0.52);
    },
  },
  hack: {
    shape: '緑に光る画面の小さな端末とアンテナ',
    build: (k) => {
      k.put(k.blk(0.3, 0.24, 0.34, c('#3A3F55')), -0.02, 0.22);
      const scr = k.put(k.blk(0.02, 0.14, 0.24, c('#9CFF6B', '#3A8A20'), 0.005), 0.135, 0.24);
      scr.rotation.z = -0.15;
      k.put(k.tube(0.012, 0.012, 0.2, 4, k.steel), -0.1, 0.44, 0.12);
      k.put(k.ball(0.03, c('#9CFF6B', '#3A8A20'), 0), -0.1, 0.55, 0.12);
    },
  },
  // ---- 置く装置 ----
  turret: {
    shape: '丸屋根に短い2本の砲身',
    build: (k) => {
      k.put(k.tube(0.2, 0.22, 0.08, 10, c(METAL)), 0, 0.14);
      const d = k.put(k.ball(0.15, c('#8A91AD')), 0, 0.2);
      d.scale.y = 0.75;
      for (const z of [-0.05, 0.05]) {
        const b = k.put(k.tube(0.025, 0.025, 0.2, 6, k.ink), 0.18, 0.24, z);
        tilt(b, Math.PI / 2);
      }
    },
  },
  glare: {
    shape: '立てた札の束と大きな目の札',
    build: (k) => {
      for (const [z, a] of [
        [-0.08, -0.25],
        [0, 0],
        [0.08, 0.25],
      ]) {
        const card = k.put(k.blk(0.03, 0.34, 0.22, c('#F1EDE2'), 0.01), -0.04, 0.3, z);
        card.rotation.x = a;
      }
      k.put(k.blk(0.035, 0.36, 0.24, c('#2F5FB8'), 0.01), 0.02, 0.32, 0);
      k.put(k.ball(0.06, c('#F1EDE2'), 1), 0.05, 0.34, 0);
      k.put(k.ball(0.03, k.ink, 0), 0.09, 0.34, 0);
    },
  },
  mud: {
    shape: '泥のパッドを重ねた平たい山',
    build: (k) => {
      const mud = c('#7A5536');
      for (const [y, r] of [
        [0.15, 0.24],
        [0.25, 0.2],
        [0.35, 0.15],
      ]) {
        const pad = k.put(k.tube(r, r, 0.08, 10, mud), 0, y);
        pad.scale.z = 0.8;
      }
      for (const [x, z] of [
        [0.08, 0.06],
        [-0.06, -0.05],
      ])
        k.put(k.ball(0.04, c('#4E3522'), 0), x, 0.41, z);
    },
  },
  chaff: {
    shape: 'ふん霧の缶と舞う銀紙',
    build: (k) => {
      k.put(k.tube(0.11, 0.11, 0.34, 10, c('#C9CDD9')), 0, 0.27);
      k.put(k.tube(0.08, 0.11, 0.05, 10, k.steel), 0, 0.46);
      k.put(k.blk(0.05, 0.05, 0.05, c('#3A3F55')), 0.03, 0.51);
      for (const [x, y, z, a] of [
        [0.16, 0.4, 0.12, 0.4],
        [-0.15, 0.48, -0.1, -0.7],
        [0.12, 0.56, -0.14, 1.1],
        [-0.1, 0.33, 0.17, 2],
      ]) {
        const chip = k.put(k.blk(0.08, 0.01, 0.06, chrome(), 0.002), x, y, z);
        chip.rotation.set(a, a * 0.5, a * 0.3);
      }
    },
  },
  magnet: {
    shape: '赤い U の字の磁石',
    build: (k) => {
      const u = k.put(k.ring(0.15, 0.06, c('#E0484A'), Math.PI), 0, 0.41);
      u.rotation.y = Math.PI / 2;
      u.position.y = 0.41 * k.R;
      for (const z of [-0.15, 0.15]) k.put(k.blk(0.12, 0.12, 0.12, k.steel), 0, 0.17, z);
      for (const z of [-0.15, 0.15]) k.put(k.tube(0.06, 0.06, 0.16, 8, c('#E0484A')), 0, 0.33, z);
    },
  },
  decoy: {
    shape: '両手を広げた小さな人形',
    build: (k) => {
      k.put(k.cone(0.13, 0.3, 8, c('#F3F1EA')), 0, 0.25);
      k.put(k.ball(0.09, c('#F3F1EA'), 1), 0, 0.46);
      k.put(k.blk(0.06, 0.05, 0.36, c('#F3F1EA')), 0, 0.33);
      for (const z of [-0.035, 0.035]) k.put(k.ball(0.015, k.ink, 0), 0.08, 0.48, z);
    },
  },
  spring: {
    shape: '巻いたばねと青い踏み板',
    build: (k) => {
      for (let i = 0; i < 4; i++) {
        const r = k.put(k.ring(0.13, 0.025, k.steel), 0, 0.14 + i * 0.07);
        r.rotation.x = Math.PI / 2 + (i % 2 ? 0.12 : -0.12);
      }
      k.put(k.blk(0.34, 0.05, 0.34, c('#7FB8FF')), 0, 0.42);
    },
  },
};

/** サブ・装置は車体の後ろに小さな背負い物として載せる。形は PACK_LOOKS の表から。なければ null */
export function backPack(key: string, R: number): THREE.Group | null {
  const look = PACK_LOOKS[key];
  if (!look) return null;
  const g = new THREE.Group();
  const tray = rbox(0.5 * R, 0.1 * R, 0.5 * R, mat(METAL, { rough: 0.5 }), 0.03 * R);
  tray.position.y = 0.05 * R;
  g.add(tray);
  const kit: PackKit = {
    R,
    put: (m, x, y, z = 0) => {
      m.position.set(x * R, y * R, z * R);
      g.add(m);
      return m;
    },
    ball: (r, m, d = 1) => {
      const b = new THREE.Mesh(new THREE.IcosahedronGeometry(r * R, d), m);
      b.castShadow = true;
      return b;
    },
    tube: (rt, rb, h, seg, m) => cyl(rt * R, rb * R, h * R, seg, m),
    blk: (w, h, d, m, r) => rbox(w * R, h * R, d * R, m, r === undefined ? undefined : r * R),
    cone: (r, h, seg, m) => {
      const n = new THREE.Mesh(new THREE.ConeGeometry(r * R, h * R, seg), m);
      n.castShadow = true;
      return n;
    },
    ring: (r, t, m, arc = Math.PI * 2) => {
      const n = new THREE.Mesh(new THREE.TorusGeometry(r * R, t * R, 5, 12, arc), m);
      n.castShadow = true;
      return n;
    },
    ink: mat(INK, { rough: 0.5 }),
    steel: chrome(),
  };
  look.build(kit);
  return g;
}
