/**
 * バッジのケース（ADR-312）。机の奥の表彰台のとなりに立ててある木の箱で、くぼみが 4 つある。
 * はじめは 4 つともはまっていて、いたずら団が持っていく（heist.ts）。取りもどすたびに、ここへはめていく。4 つそろうころ、となりの台のてっぺんで金のカップを受け取る。
 */
import * as THREE from 'three';
import { BADGE_KEYS, THICK, drawBadge } from './badge';
import { FALL_DROP } from './fall';
import { box, cyl, mat, rbox } from './look';
import { paint } from './tex';

/** 置く所（机の上。箱の底のまん中）と、向き（表彰台のほうへ少し向ける） */
export const CASE_AT = { x: 214, z: -448, turn: -0.2 } as const;
/** バッジの半径と、くぼみのまん中から箱のまん中までの距離 */
export const BADGE_R = 17;
const GAP = 20.5;
const SIZE = 96;
const DEEP = 13;
/** 立てかけた角度と、箱のまん中の高さ */
const LEAN = -0.3;
const MID = 51;
const FELT = 78;

/** くぼみのまん中（箱の内側の面から見た x・y）。左上から右下へ */
const hole = (i: number): [number, number] => [(i % 2 ? 1 : -1) * GAP, (i < 2 ? 1 : -1) * GAP];

export function buildCase(): THREE.Group {
  const g = new THREE.Group();
  const tray = new THREE.Group();
  tray.position.y = MID;
  tray.rotation.x = LEAN;
  g.add(tray);
  const wood = mat('#8A5638', { rough: 0.55 }),
    dark = mat('#5F3A27', { rough: 0.6 }),
    brass = mat('#D9A848', { rough: 0.35, metal: 0.5 });
  const back = rbox(SIZE, SIZE, 5, dark, 2);
  back.position.z = -DEEP / 2;
  tray.add(back);
  // 四方のわく
  for (const s of [-1, 1]) {
    const side = rbox(8, SIZE, DEEP, wood, 2);
    side.position.set((s * (SIZE - 8)) / 2, 0, 0);
    const bar = rbox(SIZE, 8, DEEP, wood, 2);
    bar.position.set(0, (s * (SIZE - 8)) / 2, 0);
    tray.add(side, bar);
    for (const t of [-1, 1]) {
      const pin = cyl(2.1, 2.1, 1.4, 10, brass);
      pin.rotation.x = Math.PI / 2;
      pin.position.set((s * (SIZE - 8)) / 2, (t * (SIZE - 8)) / 2, DEEP / 2 + 0.4);
      tray.add(pin);
    }
  }
  // 後ろの支えと、上のふちの小さな留め金
  const leg = box(16, MID * 1.7, 4, dark);
  leg.position.set(0, MID * 0.78, -31);
  leg.rotation.x = 0.34;
  const clasp = rbox(16, 6, 3, brass, 1);
  clasp.position.set(0, SIZE / 2 - 1, DEEP / 2 + 0.4);
  tray.add(clasp);
  g.add(leg);
  // 布を張った面。くぼみと、中にうっすら見える絵柄は 1 枚の絵
  const map = paint(256, 256, (c) => {
    c.fillStyle = '#2C3A5C';
    c.fillRect(0, 0, 256, 256);
    const k = 256 / FELT;
    BADGE_KEYS.forEach((key, i) => {
      const [x, y] = hole(i),
        r = (BADGE_R + 0.8) * k;
      c.save();
      c.translate(128 + x * k - r, 128 - y * k - r);
      drawBadge(c, r * 2, key, true);
      c.restore();
    });
  });
  const felt = new THREE.Mesh(
    new THREE.PlaneGeometry(FELT + 4, FELT + 4),
    new THREE.MeshStandardMaterial({ map, roughness: 0.95, metalness: 0 }),
  );
  felt.position.z = -DEEP / 2 + 2.8;
  tray.add(felt);
  return g;
}

const M = new THREE.Matrix4();
/** i 番目のくぼみに、はまっているときの場所と向き。at = ケースの場所（arena.ts が置いた所） */
export function slotOf(i: number, at: THREE.Object3D, out = new THREE.Matrix4()): THREE.Matrix4 {
  const [x, y] = hole(i);
  at.updateMatrix();
  return out
    .copy(at.matrix)
    .multiply(M.makeTranslation(0, MID, 0))
    .multiply(M.makeRotationX(LEAN))
    .multiply(M.makeTranslation(x, y, -DEEP / 2 + 2.8 + (BADGE_R * THICK) / 2));
}

/** ケースの置き場所（場外のある机では、小物と一緒に奥へずれて低い） */
export function placeCase(o: THREE.Object3D, desk: number, raised: boolean, clear: number): void {
  o.position.set(CASE_AT.x, desk - (raised ? FALL_DROP : 0), CASE_AT.z - (raised ? clear : 0));
  o.rotation.y = CASE_AT.turn;
}
