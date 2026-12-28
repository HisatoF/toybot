/**
 * 場所のバッジ（ADR-312）。リーグの場所ごとに 1 つあり、いたずら団から取りもどして、机の奥のケース（badge-case.ts）にはめる。
 * 絵柄はその場所にある物: 広場の星・庭の花・色鉛筆・机のはしの王冠。立体の面と、画面の絵（app の badge-row.ts）は同じ描き方を使う。
 */
import * as THREE from 'three';
import { mat, turned } from './look';
import { paint } from './tex';

/** ケースのくぼみの順（左上から）。リーグの鍵と同じ名前 */
export const BADGE_KEYS = ['tin', 'windup', 'rc', 'champ'] as const;
export type Place = (typeof BADGE_KEYS)[number];
/** 末尾の 2 は、2 周目のリーグで、仲直りにもらう金のふちのバッジ。同じ絵柄の銀のバッジと入れ替わる */
export type BadgeKey = Place | `${Place}2`;
export const isGold = (key: BadgeKey): boolean => key.endsWith('2');
/** そのバッジがはまるくぼみ */
export const placeOf = (key: BadgeKey): Place => key.replace('2', '') as Place;
export const isBadge = (key: string): key is BadgeKey =>
  (BADGE_KEYS as readonly string[]).includes(placeOf(key as BadgeKey));

type Ctx = CanvasRenderingContext2D;
const CREAM = '#F8F1DF';
const GOLD = '#F0C04E';
const TAU = Math.PI * 2;

/** 地の色と、絵柄（中心が原点、外の半径が 1 になる大きさ。paint = 絵柄の色、spot = 2 色目） */
const LOOKS: Record<Place, { back: string; draw: (c: Ctx, paint: string, spot: string) => void }> = {
  tin: {
    back: '#2F7A66',
    draw: (c, color) => {
      c.fillStyle = c.strokeStyle = color;
      c.beginPath();
      for (let i = 0; i < 10; i++) {
        const a = -TAU / 4 + (i * TAU) / 10,
          r = i % 2 ? 0.44 : 0.9;
        c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
      }
      c.closePath();
      c.lineWidth = 0.14;
      c.stroke();
      c.fill();
    },
  },
  windup: {
    back: '#C45A38',
    draw: (c, color, spot) => {
      c.fillStyle = color;
      for (let i = 0; i < 6; i++) {
        c.beginPath();
        c.arc(Math.cos((i * TAU) / 6) * 0.58, Math.sin((i * TAU) / 6) * 0.58, 0.36, 0, TAU);
        c.fill();
      }
      c.fillStyle = spot;
      c.beginPath();
      c.arc(0, 0, 0.32, 0, TAU);
      c.fill();
    },
  },
  rc: {
    back: '#3A5C96',
    draw: (c, color, spot) => {
      c.rotate(TAU / 8);
      c.fillStyle = color;
      c.fillRect(-0.27, -0.42, 0.54, 1);
      c.beginPath();
      c.moveTo(-0.27, -0.5);
      c.lineTo(0.27, -0.5);
      c.lineTo(0, -1.04);
      c.fill();
      c.fillStyle = spot;
      c.fillRect(-0.27, 0.66, 0.54, 0.28);
    },
  },
  champ: {
    back: '#5B4F86',
    draw: (c, color, spot) => {
      c.fillStyle = color;
      c.beginPath();
      for (const [x, y] of [
        [-0.76, 0.42],
        [-0.86, -0.5],
        [-0.4, -0.08],
        [0, -0.76],
        [0.4, -0.08],
        [0.86, -0.5],
        [0.76, 0.42],
      ])
        c.lineTo(x, y);
      c.closePath();
      c.fill();
      c.fillStyle = spot;
      c.fillRect(-0.76, 0.52, 1.52, 0.2);
    },
  },
};

/**
 * バッジの面を、一辺 size の四角いっぱいに描く。
 * empty = まだ持っていないくぼみ（暗い穴に、絵柄の影だけが見える。次に何が入るかが分かる）
 */
export function drawBadge(c: Ctx, size: number, key: BadgeKey, empty = false): void {
  const place = placeOf(key),
    gold = isGold(key);
  const { back, draw } = LOOKS[place];
  const r = size / 2;
  c.save();
  c.translate(r, r);
  c.scale(r, r);
  const disc = (at: number, fill: string | CanvasGradient) => {
    c.fillStyle = fill;
    c.beginPath();
    c.arc(0, 0, at, 0, TAU);
    c.fill();
  };
  const ramp = (stops: string[]) => {
    const g = c.createLinearGradient(-0.7, -0.8, 0.7, 0.8);
    stops.forEach((x, i) => g.addColorStop(i / (stops.length - 1), x));
    return g;
  };
  if (empty) {
    disc(1, ramp(['#2A2320', '#5E4A3C', '#A98A68']));
    disc(0.92, '#352B27');
    c.scale(0.62, 0.62);
    draw(c, '#51433B', '#5F5047');
  } else {
    disc(1, ramp(gold ? ['#FFF3CB', '#EDBE52', '#A8701F', '#FBDD8E'] : ['#F7F9FB', '#BCC5CE', '#7F8A95', '#DDE3E8']));
    if (gold) {
      // 金のふちには、小さな粒が並ぶ（遠くから見ても、銀と間違えない）
      c.fillStyle = '#FFF6D8';
      for (let i = 0; i < 20; i++) {
        c.beginPath();
        c.arc(Math.cos((i * TAU) / 20) * 0.885, Math.sin((i * TAU) / 20) * 0.885, 0.05, 0, TAU);
        c.fill();
      }
    }
    disc(gold ? 0.78 : 0.81, back);
    c.save();
    c.scale(0.64, 0.64);
    draw(c, CREAM, place === 'rc' ? '#E0675A' : GOLD);
    c.restore();
    // つや: 左上に薄い光
    c.globalAlpha = 0.17;
    c.fillStyle = '#FFFFFF';
    c.beginPath();
    c.ellipse(-0.17, -0.4, 0.54, 0.28, -0.35, 0, TAU);
    c.fill();
  }
  c.restore();
}

/** バッジの厚み（半径を 1 としたとき） */
export const THICK = 0.26;

let rim: THREE.BufferGeometry | null = null;
const faces = new Map<BadgeKey, THREE.MeshStandardMaterial>();
let plate: THREE.CircleGeometry | null = null;

function faceOf(key: BadgeKey): THREE.MeshStandardMaterial {
  let m = faces.get(key);
  if (!m) {
    const map = paint(160, 160, (c) => drawBadge(c, 160, key));
    // 夜の机でも絵柄が読めるように、面だけをわずかに光らせる
    m = new THREE.MeshStandardMaterial({
      map,
      roughness: 0.6,
      metalness: 0.05,
      emissive: '#FFFFFF',
      emissiveMap: map,
      emissiveIntensity: 0.08,
    });
    m.userData.shared = true;
    faces.set(key, m);
  }
  return m;
}

/** バッジ 1 つ。中心が原点で、絵柄は +z と -z の両方を向く。形と材質は使い回す */
export function buildBadge(key: BadgeKey, r: number): THREE.Group {
  const g = new THREE.Group();
  if (!rim) {
    const h = THICK / 2;
    rim = turned(
      1,
      1,
      [
        [0.8, -h * 0.72],
        [0.86, -h],
        [0.96, -h],
        [1, -h * 0.6],
        [1, h * 0.6],
        [0.96, h],
        [0.86, h],
        [0.8, h * 0.72],
      ],
      32,
      mat('#C3CBD3'),
    ).geometry.rotateX(Math.PI / 2);
    rim.userData.shared = true;
  }
  if (!plate) {
    plate = new THREE.CircleGeometry(0.84, 32);
    // 面の絵は外のふちまで描いてあるので、ふちの内側だけを使う
    const uv = plate.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, 0.5 + (uv.getX(i) - 0.5) * 0.84, 0.5 + (uv.getY(i) - 0.5) * 0.84);
    plate.userData.shared = true;
  }
  const metal = new THREE.Mesh(rim, mat(isGold(key) ? '#E2AE3F' : '#C3CBD3', { rough: 0.3, metal: 0.6 }));
  metal.castShadow = true;
  g.add(metal);
  for (const side of [1, -1]) {
    const face = new THREE.Mesh(plate, faceOf(key));
    face.position.z = side * THICK * 0.38;
    if (side < 0) face.rotation.y = Math.PI;
    g.add(face);
  }
  g.scale.setScalar(r);
  return g;
}
