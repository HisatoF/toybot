/**
 * サブ武器・装置（車体の後ろに載せる背負い物）の形。
 *
 * 決まり（ADR-182）: 異なるパーツは同じ見た目を使わない。1つの名前に1つの形を書き、色だけ変えた使い回しもしない。
 * 見下ろしのカメラで見分けが付くよう、上から見た輪郭（数・向き・丸か角か）で違いを出し、色は補いに使う。
 * どれも同じ台（金属の小さな盆）に載せる。盆は載せ方の部品で、見分けには数えない。
 * 同じ見た目がないかは unique-looks.test.ts が形と色の指紋で見る。
 */
import * as THREE from 'three';
import { METAL, mat, turnedSurface } from './look';
import { packKit, type PackKit } from './pack-kit';

export type { PackKit } from './pack-kit';

export interface PackLook {
  /** 形の一言（見本ページの札に出す） */
  shape: string;
  build: (k: PackKit) => void;
}

const c = (color: string, emissive?: string) => mat(color, { rough: 0.4, emissive });
const ivory = c('#F3F1EA');
const scarlet = c('#C8423A');
const blue = c('#2F5FB8');
/** 前（+x）へ倒す（rad）。y 向きの部品を砲口の向きへ寝かせるのに使う */
const tilt = <T extends THREE.Object3D>(m: T, a: number): T => ((m.rotation.z = -a), m);

/** ロケットの弾1発（白い胴・色の先・羽4枚）。y 向き、長さ len */
function rocket(k: PackKit, body: string, nose: string, len: number, r: number): THREE.Group {
  const g = new THREE.Group();
  const b = k.tube(r, r, len * 0.7, 8, c(body));
  b.position.y = len * 0.35 * k.R;
  const n = k.cone(r, len * 0.3, 8, c(nose));
  n.position.y = len * 0.85 * k.R;
  const stripe = k.tube(r * 1.05, r * 1.05, len * 0.08, 8, c(nose));
  stripe.position.y = len * 0.53 * k.R;
  g.add(b, n, stripe);
  for (let i = 0; i < 4; i++) {
    const f = k.blk(0.02, len * 0.22, r * 1.4, c(nose), 0);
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
      k.put(k.ball(0.2, c('#3A3F55'), 2), 0, 0.29);
      k.put(k.tube(0.207, 0.207, 0.032, 12, c(METAL)), 0, 0.29);
      k.put(k.tube(0.06, 0.07, 0.07, 8, k.steel), 0.05, 0.48);
      const fuse = k.put(k.ring(0.07, 0.018, c('#E8E4DA'), Math.PI), 0.12, 0.52);
      fuse.rotation.y = Math.PI / 2;
    },
  },
  firebomb: {
    shape: '橙の炎が立つ、赤い丸びん',
    build: (k) => {
      k.put(k.ball(0.19, c('#D9473B')), 0, 0.27).scale.y = 0.85;
      k.put(k.tube(0.07, 0.09, 0.1, 8, ivory), 0, 0.46);
      const flame = c('#FF8A3D', '#C8501A');
      tilt(k.put(k.cone(0.079, 0.2, 7, flame), -0.015, 0.596), -0.22);
      tilt(k.put(k.cone(0.041, 0.115, 6, flame), 0.058, 0.567, 0.014), 0.34);
    },
  },
  clusterbomb: {
    shape: '黄の子爆弾を5つのせた、黄の帯の紺の樽',
    build: (k) => {
      k.put(k.tube(0.17, 0.19, 0.22, 10, c('#3A3F55')), 0, 0.27);
      k.put(k.tube(0.19, 0.17, 0.073, 10, k.ink), 0, 0.135);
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
      k.put(k.tube(0.16, 0.17, 0.03, 12, k.ink), 0, 0.225);
      k.put(k.tube(0.13, 0.15, 0.05, 12, scarlet), 0, 0.255);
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
        k.put(k.tube(0.118, 0.105, 0.04, 8, k.ink), 0, 0.12, z);
        const d = k.put(k.ball(0.11, c('#849248')), 0, 0.145, z);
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
        k.put(k.ball(0.06, c('#7FE0B0')), x, 0.134, z);
      k.put(k.ball(0.041, c('#D8FFF0'), 0), 0.057, 0.354, 0.075).scale.z = 0.65;
      k.put(k.ball(0.019, c('#D8FFF0'), 0), 0.13, 0.344, 0.028);
    },
  },
  cluster: {
    shape: '子弾を6つ抱いた黄色の親弾',
    build: (k) => {
      k.put(k.tube(0.13, 0.1, 0.08, 10, k.ink), 0, 0.14);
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
      k.put(k.blk(0.08, 0.05, 0.36, k.ink, 0), -0.05, 0.12);
    },
  },
  rockets: {
    shape: '5つの口が扇に並ぶ箱',
    build: (k) => {
      k.put(k.blk(0.3, 0.24, 0.46, c(METAL)), -0.04, 0.24);
      k.put(k.blk(0.24, 0.05, 0.38, k.ink, 0), -0.04, 0.117);
      for (const z of [-0.145, 0.145]) k.put(k.blk(0.234, 0.016, 0.042, ivory, 0), -0.04, 0.361, z);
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
      for (const z of [-0.13, 0.13]) {
        const stud = k.put(k.tube(0.055, 0.055, 0.028, 8, k.steel), 0, 0.36, z);
        stud.rotation.x = Math.PI / 2;
      }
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
      k.put(k.blk(0.025, 0.056, 0.12, ivory, 0), 0.08, 0.25);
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
      const band = k.put(k.ring(0.19, 0.03, ivory), 0, 0.33);
      band.rotation.x = Math.PI / 2 - 0.59;
    },
  },
  shime: {
    shape: '赤い帯の太いバズーカの筒',
    build: (k) => {
      const t = k.put(k.tube(0.12, 0.12, 0.56, 10, c('#E8E4DA')), -0.04, 0.26);
      tilt(t, Math.PI / 2);
      for (const x of [-0.2, 0.12]) {
        const b = k.put(k.tube(0.13, 0.13, 0.05, 10, scarlet), x, 0.26);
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
      // お皿の裏と表を一筆で回す。上から見下ろすと内側の白い面に的が浮かぶ。
      const section = [
        [0, 0.24],
        [0.11, 0.262],
        [0.21, 0.355],
        [0.193, 0.37],
        [0.11, 0.297],
        [0, 0.27],
      ].map(([r, y]) => new THREE.Vector2(r * k.R, y * k.R));
      const dish = new THREE.Mesh(turnedSurface(section, 12), ivory);
      dish.castShadow = true;
      k.put(dish, 0, 0);
      const t = k.put(k.ring(0.1, 0.016, c('#FF5A5A')), 0, 0.3);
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
      for (const z of [-0.1, 0, 0.1])
        k.put(k.tube(0.18, 0.18, 0.024, 10, c('#9A9488')), 0, 0.27, z).rotation.x = Math.PI / 2;
      for (const z of [-0.2, 0.2]) {
        const f = k.put(k.tube(0.22, 0.22, 0.04, 10, k.steel), 0, 0.27, z);
        f.rotation.x = Math.PI / 2;
        k.put(k.tube(0.101, 0.101, 0.06, 8, k.ink), 0, 0.27, z).rotation.x = Math.PI / 2;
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
        const thread = k.tube(0.104, 0.104, 0.033, 10, c('#699157'));
        thread.rotation.z = Math.PI / 2;
        g.add(sp, thread);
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
        k.put(k.tube(0.06, 0.06, 0.068, 6, k.steel), -0.06, 0.24, z).rotation.x = Math.PI / 2;
      }
      k.put(k.blk(0.16, 0.08, 0.08, k.steel, 0), 0.125, 0.24);
      for (const a of [-0.5, 0, 0.5]) {
        const claw = k.put(k.cone(0.03, 0.12, 4, k.steel), 0.22, 0.24 + Math.sin(a) * 0.05, a * 0.12);
        tilt(claw, Math.PI / 2);
        claw.rotation.x = a;
      }
    },
  },
  // ---- 弾に仕掛けがある物 ----
  swap: {
    shape: '互い違いの2本の矢印を載せた柱',
    build: (k) => {
      k.put(k.blk(0.24, 0.12, 0.24, c('#FFB0E0')), 0, 0.16);
      k.put(k.tube(0.025, 0.025, 0.3, 6, k.steel), 0, 0.36);
      for (const s of [-1, 1]) {
        const tint = s > 0 ? c('#FF7FCF') : c('#B13C83');
        const a = k.put(k.cone(0.072, 0.13, 4, tint), s * 0.131, 0.403, s * 0.078);
        tilt(a, (s * Math.PI) / 2);
        k.put(k.blk(0.253, 0.064, 0.064, tint, 0), -s * 0.055, 0.403, s * 0.078);
      }
      k.put(k.blk(0.1, 0.052, 0.22, k.ink, 0), 0, 0.36);
      k.put(k.ball(0.04, c('#FFE4F4', '#A04080'), 0), 0, 0.52);
    },
  },
  hack: {
    shape: '緑に光る画面の小さな端末とアンテナ',
    build: (k) => {
      k.put(k.blk(0.3, 0.24, 0.34, c('#3A3F55')), -0.02, 0.22);
      const green = c('#9CFF6B', '#3A8A20');
      // 画面の上下が見えるよう少し上を向けたドット顔。
      const screen = k.put(new THREE.Group(), 0.133, 0.234);
      screen.rotation.z = 0.28;
      screen.add(k.blk(0.079, 0.19, 0.31, k.ink, 0.024));
      const glass = k.blk(0.025, 0.139, 0.247, green, 0);
      glass.position.x = 0.035 * k.R;
      screen.add(glass);
      for (const z of [-0.056, 0.056]) {
        const pixel = k.blk(0.008, 0.068, 0.031, k.ink, 0);
        pixel.position.set(0.048 * k.R, 0, z * k.R);
        screen.add(pixel);
      }
      k.put(k.tube(0.012, 0.012, 0.2, 4, k.steel), -0.1, 0.44, 0.12);
      k.put(k.ball(0.03, green, 0), -0.1, 0.55, 0.12);
    },
  },
  // ---- 置く装置 ----
  turret: {
    shape: '丸屋根に短い2本の砲身',
    build: (k) => {
      k.put(k.tube(0.2, 0.22, 0.08, 10, c(METAL)), 0, 0.14);
      const d = k.put(k.ball(0.15, c('#8A91AD')), 0, 0.2);
      d.scale.y = 0.75;
      k.put(k.tube(0.086, 0.104, 0.033, 8, k.ink), 0, 0.298);
      k.put(k.tube(0.049, 0.063, 0.024, 8, scarlet), 0, 0.323);
      for (const z of [-0.05, 0.05]) {
        const b = k.put(k.tube(0.025, 0.025, 0.2, 6, k.ink), 0.18, 0.24, z);
        tilt(b, Math.PI / 2);
      }
    },
  },
  glare: {
    shape: '立てた札の束と大きな目の札',
    build: (k) => {
      k.put(k.blk(0.27, 0.081, 0.317, k.ink), 0, 0.14);
      for (const s of [-1, 0, 1]) {
        const card = k.put(k.blk(0.025, 0.34, 0.22, ivory, 0), -0.055 + 0.031 * s, 0.31, 0.078 * s);
        card.rotation.x = s * 0.34;
      }
      k.put(k.blk(0.035, 0.36, 0.24, blue, 0.01), 0.02, 0.32);
      k.put(k.ball(0.09, ivory), 0.042, 0.34).scale.x = 0.46;
      k.put(k.ball(0.054, k.ink), 0.081, 0.34).scale.x = 0.42;
      k.put(k.ball(0.016, ivory, 0), 0.101, 0.358, -0.015);
    },
  },
  mud: {
    shape: '泥のパッドを重ねた平たい山',
    build: (k) => {
      for (const [i, r] of [
        [0, 0.24],
        [1, 0.2],
        [2, 0.15],
      ]) {
        const pad = k.put(k.tube(r, r * 0.9, 0.101, 10, c(i === 1 ? '#A7764A' : '#7A5536')), 0, 0.15 + 0.1 * i);
        pad.scale.z = 0.8;
        pad.rotation.y = (i - 1) * 0.42;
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
      k.put(k.tube(0.114, 0.114, 0.138, 10, blue), 0, 0.277);
      k.put(k.tube(0.114, 0.114, 0.026, 10, ivory), 0, 0.375);
      k.put(k.tube(0.08, 0.11, 0.05, 10, k.steel), 0, 0.46);
      k.put(k.blk(0.05, 0.05, 0.05, c('#3A3F55'), 0), 0.03, 0.51);
      for (const [x, y, z, a] of [
        [0.16, 0.4, 0.12, 0.4],
        [-0.15, 0.48, -0.1, -0.7],
        [0.12, 0.56, -0.14, 1.1],
        [-0.1, 0.33, 0.17, 2],
      ]) {
        const chip = k.put(k.blk(0.08, 0.01, 0.06, k.steel, 0), x, y, z);
        chip.rotation.set(a, a * 0.5, a * 0.3);
      }
    },
  },
  magnet: {
    shape: '赤い U の字の磁石',
    build: (k) => {
      const u = k.put(k.ring(0.15, 0.06, c('#E0484A'), Math.PI), 0, 0.41);
      u.rotation.y = Math.PI / 2;
      for (const z of [-0.15, 0.15]) {
        k.put(k.blk(0.12, 0.116, 0.12, k.steel), 0, 0.156, z);
        k.put(k.tube(0.068, 0.068, 0.041, 8, ivory), 0, 0.232, z);
        k.put(k.tube(0.06, 0.06, 0.167, 8, c('#E0484A')), 0, 0.329, z);
      }
    },
  },
  decoy: {
    shape: '両手を広げた小さな人形',
    build: (k) => {
      k.put(k.tube(0.047, 0.127, 0.255, 9, ivory), 0, 0.226);
      k.put(k.ball(0.11, ivory), 0, 0.45);
      k.put(k.blk(0.068, 0.064, 0.386, ivory), 0, 0.31);
      k.put(k.tube(0.079, 0.089, 0.054, 9, scarlet), 0, 0.351);
      k.put(k.blk(0.038, 0.11, 0.057, scarlet, 0), 0.069, 0.285, 0.038).rotation.x = -0.28;
      for (const z of [-0.042, 0.042]) k.put(k.ball(0.019, k.ink, 0), 0.098, 0.468, z);
    },
  },
  spring: {
    shape: '巻いたばねと青い踏み板',
    build: (k) => {
      // 一本のらせんを台と踏み板の中で止める。上からは白い山形が見える。
      const points = Array.from({ length: 41 }, (_, i) => {
        const a = (i * Math.PI) / 5;
        return new THREE.Vector3(0.13 * Math.cos(a), 0.072 + 0.0087 * i, 0.13 * Math.sin(a)).multiplyScalar(k.R);
      });
      const coil = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 40, 0.025 * k.R, 5);
      k.put(new THREE.Mesh(coil, k.steel), 0, 0).castShadow = true;
      k.put(k.blk(0.34, 0.05, 0.34, c('#7FB8FF')), 0, 0.42);
      for (const s of [-1, 1]) k.put(k.blk(0.065, 0.014, 0.14, ivory, 0), 0, 0.446, s * 0.051).rotation.y = -s * 0.72;
    },
  },
};

/** サブ・装置は車体の後ろに小さな背負い物として載せる。形は PACK_LOOKS の表から。なければ null */
export function backPack(key: string, R: number): THREE.Group | null {
  const look = PACK_LOOKS[key];
  if (!look) return null;
  const g = new THREE.Group();
  look.build(packKit(g, R));
  return g;
}
