/**
 * 始まりの場面（opening.ts、ADR-306）だけに出る物: 電気スタンド・おもちゃの箱・夜の部屋の壁・光の筋とほこり。
 * スタンドと箱は初戦の机にも残すので、場の中と手前の決まり（room.ts）を守る: 柵の外に置き、開いた箱は平らに寝かせる。
 */
import * as THREE from 'three';
import { INK, LAMP, bake, box, chrome, cyl, mat, rbox, turned } from './look';
import { star } from './room-craft';
import { DESK_Y } from './room';
import { glowTex, hash01, paint } from './tex';

/** 箱を置く所（机の左手前。鉛筆とコインの間） */
export const BOX_AT = { x: -360, z: 415 } as const;
/** 箱の大きさ（奥行き・高さ・幅）。いちばん大きい最初のマシンが、背負い物ごと入る */
const BOX = { x: 74, y: 50, z: 62 } as const;
const PRINT = '#C4544A';
const PAPER = '#F6F1E4';
const CARD = '#D8B98A';
/** スタンドのかさの、電球の位置 */
export const BULB = { x: -430, y: 268, z: 236 } as const;

/** 2 点をつなぐ丸棒 */
function rod(from: THREE.Vector3, to: THREE.Vector3, r: number, m: THREE.Material): THREE.Mesh {
  const d = to.clone().sub(from);
  const bar = cyl(r, r, d.length(), 10, m);
  bar.position.copy(from).addScaledVector(d, 0.5);
  bar.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize());
  return bar;
}

/** 腕の曲がる電気スタンド。かさは箱のほうを向く。bulb は消えた・点いた電球の材質 */
export function buildLamp(): { group: THREE.Group; bulb: THREE.MeshBasicMaterial } {
  const g = new THREE.Group();
  const enamel = mat('#3E6E8E', { rough: 0.35 }),
    steel = chrome();
  const foot = new THREE.Vector3(-566, DESK_Y, 214),
    knee = new THREE.Vector3(-604, 176, 206),
    neck = new THREE.Vector3(-456, 306, 232);
  const base = turned(
    52,
    1,
    [
      [1, 0],
      [1, 7],
      [0.86, 12],
      [0.24, 16],
      [0.2, 26],
      [0, 26],
    ],
    20,
    enamel,
  );
  base.position.copy(foot);
  g.add(base);
  const post = foot.clone().setY(DESK_Y + 22);
  g.add(rod(post, knee, 5, steel), rod(knee, neck, 4.4, steel));
  for (const [at, r] of [
    [knee, 11],
    [neck, 9],
  ] as const) {
    const joint = cyl(r, r, 15, 14, mat(INK));
    joint.rotation.x = Math.PI / 2;
    joint.position.copy(at);
    g.add(joint);
  }
  // かさ: 外は塗り、内は白。口を箱へ向ける
  const shade = new THREE.Group();
  const profile: [number, number][] = [
    [0.2, 34],
    [0.34, 26],
    [0.62, 2],
    [1, -30],
  ];
  shade.add(turned(46, 1, profile, 20, enamel));
  const inside = turned(45, 1, [...profile].reverse(), 20, mat(PAPER, { rough: 0.6 }));
  inside.castShadow = false;
  const rim = turned(
    46.6,
    1,
    [
      [1, -32],
      [1, -28],
    ],
    20,
    steel,
  );
  shade.add(inside, rim);
  shade.position.set(BULB.x, BULB.y + 14, BULB.z);
  shade.rotation.set(0.24, 0, 0.3);
  g.add(shade);
  const group = bake(g, { lean: true });
  const bulb = new THREE.MeshBasicMaterial({ color: '#59606E' });
  const glass = new THREE.Mesh(new THREE.IcosahedronGeometry(13, 2), bulb);
  glass.position.set(BULB.x, BULB.y - 4, BULB.z);
  group.add(glass);
  return { group, bulb };
}

/** おもちゃの箱。ふたが飛んで、4 枚の壁が外へ倒れる */
export class ToyPackage {
  readonly group = new THREE.Group();
  private lid = new THREE.Group();
  private walls: THREE.Group[] = [];

  constructor() {
    const print = mat(PRINT, { rough: 0.6 }),
      card = mat(CARD, { rough: 0.9 }),
      paper = mat(PAPER, { rough: 0.8 });
    const floor = new THREE.Group();
    floor.add(rbox(BOX.x, 2, BOX.z, card, 0.7));
    floor.children[0].position.y = 1;
    this.group.add(bake(floor, { lean: true }));
    // 壁は下の辺で倒れる。外側に星と帯を刷り、内側は厚紙の色
    for (let k = 0; k < 4; k++) {
      const wide = k % 2 === 0;
      const w = wide ? BOX.x : BOX.z,
        reach = (wide ? BOX.z : BOX.x) / 2;
      const panel = new THREE.Group();
      // 前後の壁だけ板の厚みぶん広くして、角にすき間を作らない
      const out = rbox(w + (wide ? 2.8 : 0), BOX.y, 1.4, print, 0.5),
        back = box(w - 2, BOX.y - 2, 0.5, card);
      out.position.set(0, BOX.y / 2, 0.7);
      back.position.set(0, BOX.y / 2, -0.25);
      const band = box(w + (wide ? 2.9 : 0), 7, 0.4, paper);
      band.position.set(0, 9, 1.5);
      const badge = star(wide ? 12 : 10, PAPER);
      badge.rotation.x = 0;
      badge.position.set(0, 30, 1.6);
      panel.add(out, back, band, badge);
      const hinge = new THREE.Group();
      hinge.add(bake(panel, { lean: true }));
      hinge.position.set(0, 1, reach);
      const side = new THREE.Group();
      side.rotation.y = (k * Math.PI) / 2;
      side.add(hinge);
      this.group.add(side);
      this.walls.push(hinge);
    }
    const top = new THREE.Group();
    const plate = rbox(BOX.x + 5, 3, BOX.z + 5, paper, 1);
    plate.position.y = 1.5;
    top.add(plate);
    for (const [w, d, x, z] of [
      [BOX.x + 5, 2, 0, 1],
      [BOX.x + 5, 2, 0, -1],
      [2, BOX.z + 5, 1, 0],
      [2, BOX.z + 5, -1, 0],
    ] as const) {
      const lip = box(w, 11, d, paper);
      lip.position.set((x * (BOX.x + 3)) / 2, -4, (z * (BOX.z + 3)) / 2);
      top.add(lip);
    }
    const seal = star(17, PRINT);
    seal.position.y = 3.2;
    top.add(seal);
    this.lid.add(bake(top, { lean: true }));
    this.group.add(this.lid);
    this.pose(0, 0, 0);
  }

  /** shake = 開く前の身震い（-1〜1）、lid = ふたの飛び（0〜1）、walls = 壁の倒れ（0〜1） */
  pose(shake: number, lid: number, walls: number): void {
    this.group.rotation.z = shake * 0.035;
    // ふたは高く跳んで奥へ裏返り、机に寝る
    const up = Math.sin(Math.min(1, lid) * Math.PI) * 74;
    this.lid.position.set(-lid * 20, BOX.y + 1 + up - lid * (BOX.y - 2.4), -lid * 108);
    this.lid.rotation.set(-lid * Math.PI * 2, lid * 0.5, shake * 0.06);
    this.walls.forEach((w, k) => {
      const u = Math.min(1, Math.max(0, walls * 1.35 - k * 0.1));
      // 落ちるときは速く、床で小さく弾む
      const fall = u < 0.72 ? (u / 0.72) ** 2 : 1 - Math.sin(((u - 0.72) / 0.28) * Math.PI) * 0.06;
      w.rotation.x = (fall * Math.PI) / 2;
    });
  }
}

/** 窓: 夜空と月と星、桟、カーテン。x・y・w・h は絵の px */
function drawWindow(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, moon: number): void {
  const night = c.createLinearGradient(0, y, 0, y + h);
  night.addColorStop(0, '#2C4A90');
  night.addColorStop(1, '#7E9FD6');
  c.fillStyle = '#C9D6EE';
  c.fillRect(x - 2, y - 2, w + 4, h + 4);
  c.fillStyle = night;
  c.fillRect(x, y, w, h);
  const glow = c.createRadialGradient(x + w / 2, y + h * 0.42, moon, x + w / 2, y + h * 0.42, moon * 2.6);
  glow.addColorStop(0, 'rgba(255, 250, 224, 0.5)');
  glow.addColorStop(1, 'rgba(255, 250, 224, 0)');
  c.fillStyle = glow;
  c.fillRect(x, y, w, h);
  c.fillStyle = '#FBF7E2';
  c.beginPath();
  c.arc(x + w / 2, y + h * 0.42, moon, 0, Math.PI * 2);
  c.fill();
  for (let i = 0; i < 18; i++) {
    const size = i % 3 ? 1 : 1.7;
    c.fillRect(x + hash01(i * 3.7 + x) * (w - 2), y + hash01(i * 8.3) * h * 0.8, size, size);
  }
  c.fillStyle = '#C9D6EE';
  c.fillRect(x, y + h * 0.78, w, 1.6);
  for (const s of [-1, 1]) {
    const edge = s < 0 ? x - 9 : x + w + 9;
    c.fillStyle = '#4A3D68';
    c.beginPath();
    c.moveTo(edge, y - 6);
    c.lineTo(edge - s * 24, y - 6);
    c.quadraticCurveTo(edge - s * 20, y + h * 0.62, edge - s * 8, y + h + 10);
    c.lineTo(edge, y + h + 10);
    c.fill();
  }
  c.fillStyle = '#D9CFEA';
  c.fillRect(x - 14, y - 8, w + 28, 2);
}

/**
 * 部屋の壁の絵。小さく描いて大きく貼り、遠くのぼけに見せる（縦横の割合は筒とそろえる）。
 * 横の位置は向き: 512 が正面の奥、694 が左、300 が右（相手が跳び越えてくる所。月を大きく描く）
 */
function wallTex(): THREE.CanvasTexture {
  const W = 1024,
    H = 120;
  return paint(W, H, (c) => {
    const wall = c.createLinearGradient(0, 0, 0, H);
    wall.addColorStop(0, '#141A2E');
    wall.addColorStop(0.7, '#1D2640');
    wall.addColorStop(1, '#0F131E');
    c.fillStyle = wall;
    c.fillRect(0, 0, W, H);
    // 壁紙のしま
    c.fillStyle = 'rgba(120, 140, 200, 0.05)';
    for (let x = 0; x < W; x += 20) c.fillRect(x, 0, 9, H);
    drawWindow(c, 650, 14, 84, 66, 7);
    drawWindow(c, 262, 18, 78, 66, 13);
    // 棚とおもちゃの影
    const shelf = (x: number, y: number, n: number) => {
      c.fillStyle = '#33293A';
      c.fillRect(x, y, n * 14 + 6, 3);
      for (let i = 0; i < n; i++) {
        c.fillStyle = ['#46536F', '#684857', '#416158', '#675A46'][(i + x) % 4];
        const h = 8 + hash01(i * 5.3 + x) * 9;
        if (i % 3 === 1) {
          c.beginPath();
          c.arc(x + 9 + i * 14, y - 6, 6, 0, Math.PI * 2);
          c.fill();
        } else c.fillRect(x + 4 + i * 14, y - h, 10, h);
      }
    };
    shelf(470, 40, 9);
    shelf(496, 68, 6);
    shelf(388, 54, 5);
    shelf(792, 46, 8);
  });
}

/** 夜の子ども部屋の壁。机を囲む筒の内側に貼る */
export function buildWalls(): THREE.Mesh {
  const wall = new THREE.Mesh(
    new THREE.CylinderGeometry(1500, 1500, 1100, 48, 1, true),
    new THREE.MeshBasicMaterial({ map: wallTex(), side: THREE.BackSide, fog: false, depthWrite: false }),
  );
  wall.position.y = 250;
  wall.renderOrder = -10;
  return wall;
}

/** かさから机へ落ちる光の筋と、その中を漂うほこり */
export class LightShaft {
  readonly group = new THREE.Group();
  private cone: THREE.MeshBasicMaterial;
  private dust: THREE.Points;
  private halo: THREE.Sprite;
  private readonly seeds: [number, number, number][] = [];

  constructor() {
    const fade = paint(4, 64, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(0.5, 'rgba(255,255,255,0.32)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 4, 64);
    });
    this.cone = new THREE.MeshBasicMaterial({
      color: '#FFE2AE',
      map: fade,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: false,
    });
    const h = BULB.y - DESK_Y;
    const beam = new THREE.Mesh(new THREE.CylinderGeometry(36, 210, h, 28, 1, true), this.cone);
    beam.position.set((BULB.x + BOX_AT.x) / 2, DESK_Y + h / 2, (BULB.z + BOX_AT.z) / 2 - 60);
    beam.rotation.set(-0.24, 0, 0.12);
    this.group.add(beam);
    const n = 90;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) this.seeds.push([hash01(i * 1.7), hash01(i * 4.1), hash01(i * 7.9)]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        color: '#FFE9C4',
        size: 2.6,
        map: glowTex(),
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    );
    this.dust.frustumCulled = false;
    this.group.add(this.dust);
    this.halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: glowTex(),
        color: LAMP,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        fog: false,
      }),
    );
    this.halo.position.set(BULB.x, BULB.y - 6, BULB.z);
    this.halo.scale.setScalar(210);
    this.group.add(this.halo);
  }

  /** power = 光の強さ（0〜1）、t = 秒（ほこりが漂う） */
  update(power: number, t: number): void {
    this.group.visible = power > 0.01;
    this.cone.opacity = 0.17 * power;
    this.halo.material.opacity = 0.75 * power;
    (this.dust.material as THREE.PointsMaterial).opacity = 0.5 * power;
    const a = this.dust.geometry.attributes.position;
    this.seeds.forEach(([x, y, z], i) => {
      const up = (y + t * (0.008 + x * 0.012)) % 1;
      a.setXYZ(
        i,
        BOX_AT.x - 190 + x * 330 + Math.sin(t * 0.3 + i) * 9,
        DESK_Y + 8 + up * 210,
        BOX_AT.z - 230 + z * 270 + Math.cos(t * 0.23 + i * 2) * 9,
      );
    });
    a.needsUpdate = true;
  }
}
