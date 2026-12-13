/** 背負い物の共通の盆と、車体の半径 R を単位に組み立てる道具。札にも車載用にも同じ物を渡す。 */
import * as THREE from 'three';
import { CHROME, INK, METAL, box, chrome, cyl, mat, rbox } from './look';

export interface PackKit {
  R: number;
  /** x は前、y は上、z は左右 */
  put: <T extends THREE.Object3D>(m: T, x: number, y: number, z?: number) => T;
  /** 玉（半径 r、細かさ d） */
  ball: (r: number, m: THREE.Material, d?: number) => THREE.Mesh;
  /** 筒（y 向き。上の半径 rt・下の半径 rb・長さ h） */
  tube: (rt: number, rb: number, h: number, seg: number, m: THREE.Material) => THREE.Mesh;
  /** 角を丸めた箱。小さい板や印は r = 0 で角を残す */
  blk: (w: number, h: number, d: number, m: THREE.Material, r?: number) => THREE.Mesh;
  /** 円すい（y 向き） */
  cone: (r: number, h: number, seg: number, m: THREE.Material) => THREE.Mesh;
  /** 輪（xy 面。半径 r、太さ t、arc は弧の角度） */
  ring: (r: number, t: number, m: THREE.Material, arc?: number) => THREE.Mesh;
  ink: THREE.Material;
  steel: THREE.Material;
}

/** 角を落とした板。上と下の板で同じ輪郭を使う。押し出しと三角形への分割は初回だけ。 */
function trayShape(): THREE.BufferGeometry {
  const a = 0.74;
  const shape = new THREE.Shape();
  shape.moveTo(1, -a);
  shape.lineTo(1, a);
  shape.lineTo(a, 1);
  shape.lineTo(-a, 1);
  shape.lineTo(-1, a);
  shape.lineTo(-1, -a);
  shape.lineTo(-a, -1);
  shape.lineTo(a, -1);
  shape.closePath();
  return new THREE.ExtrudeGeometry(shape, { depth: 1, bevelEnabled: false }).rotateX(-Math.PI / 2);
}

let tray: THREE.BufferGeometry | undefined;

function solid(geometry: THREE.BufferGeometry, m: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(geometry, m);
  mesh.castShadow = true;
  return mesh;
}

export function packKit(g: THREE.Group, R: number): PackKit {
  const kit: PackKit = {
    R,
    put: (m, x, y, z = 0) => {
      m.position.set(x * R, y * R, z * R);
      g.add(m);
      return m;
    },
    ball: (r, m, d = 1) => solid(new THREE.IcosahedronGeometry(r * R, d), m),
    tube: (rt, rb, h, seg, m) => cyl(rt * R, rb * R, h * R, seg, m),
    blk: (w, h, d, m, r) =>
      r === 0 ? box(w * R, h * R, d * R, m) : rbox(w * R, h * R, d * R, m, r === undefined ? undefined : r * R),
    cone: (r, h, seg, m) => solid(new THREE.ConeGeometry(r * R, h * R, seg), m),
    ring: (r, t, m, arc = Math.PI * 2) => solid(new THREE.TorusGeometry(r * R, t * R, 5, 12, arc), m),
    ink: mat(INK, { rough: 0.5 }),
    steel: chrome(),
  };
  // 濃紺の縁から一段高いスレート色の盆と、左右の銀の留め具。3 色とも車載時は本体の頂点色にまとめる。
  const plate = (m: THREE.Material) => solid(new THREE.BufferGeometry().copy((tray ??= trayShape())), m);
  kit.put(plate(kit.ink), 0, 0).scale.set(0.25 * R, 0.073 * R, 0.246 * R);
  kit.put(plate(mat(METAL)), 0, 0.072).scale.set(0.226 * R, 0.028 * R, 0.226 * R);
  for (const s of [-1, 1]) kit.put(kit.blk(0.125, 0.064, 0.044, mat(CHROME), 0), 0, 0.065, s * 0.228);
  return kit;
}
