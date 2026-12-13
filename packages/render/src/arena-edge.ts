/**
 * マットの外縁。場の内側には立体を置かない。短い一区間だけを多色の形に焼き、
 * 4 辺にまとめて並べる。四隅や箱の側面のような一品物は机と一緒に arena.ts で焼く。
 */
import * as THREE from 'three';
import type { EdgeSide, Stage } from '@toybot/types';
import { ARENA, bake, box, chamfer, cyl, mat, rbox } from './look';
import { FALL_DROP } from './fall';

const HALF = ARENA / 2;
const EDGE = HALF + 8;
const CREAM = '#F5ECD5';
const NAVY = '#304968';
const BRICK = '#BD503A';
const WOOD = '#CD8B50';
const SLATE = '#496581';
const SILVER = '#C9D4DD';
const PLUM = '#594667';

// 一区間は長手が x、外側が +z。辺ごとに一緒に回す。
const ANGLE: Record<EdgeSide, number> = { bottom: 0, right: Math.PI / 2, top: Math.PI, left: -Math.PI / 2 };
const ALL: EdgeSide[] = ['bottom', 'right', 'top', 'left'];

function put(parent: THREE.Group, mesh: THREE.Mesh, x: number, y: number, z = 0): THREE.Mesh {
  mesh.position.set(x, y, z);
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
}

/** 区間の部品を結合してから複製する。塗り分けや細工を増やしても全周で 1 回の描画。 */
function repeat(out: THREE.Group, unit: THREE.Group, count: number): void {
  const sections = bake(unit, { oneRough: 0.4, lean: true }).children as THREE.Mesh[];
  const rows = sections.map((part) => {
    const row = new THREE.InstancedMesh(part.geometry, part.material, count * ALL.length);
    row.castShadow = true;
    return row;
  });
  const pose = new THREE.Object3D();
  let k = 0;
  for (const side of ALL) {
    pose.rotation.y = ANGLE[side];
    for (let j = 0; j < count; j++) {
      pose.position.set(((j + 0.5) * ARENA) / count - HALF, 0, EDGE).applyQuaternion(pose.quaternion);
      pose.updateMatrix();
      for (const row of rows) row.setMatrixAt(k, pose.matrix);
      k++;
    }
  }
  out.add(...rows);
}

/** 数十枚並ぶ板。上下の縁だけを削り、四隅を丸める箱の108枚から28枚の三角形に抑える。 */
function plate(w: number, h: number, d: number, m: THREE.Material, r: number): THREE.Mesh {
  const x = w / 2 - r,
    z = d / 2 - r;
  const face = new THREE.Shape();
  face.moveTo(-x, -z);
  face.lineTo(x, -z);
  face.lineTo(x, z);
  face.lineTo(-x, z);
  face.closePath();
  const part = chamfer(face, h, m, r);
  part.rotation.x = -Math.PI / 2;
  return part;
}

/** 広場。紺のガードに、陶器のような白い縁石とチェッカー柄の継ぎ目。 */
function race(): THREE.Group {
  const g = new THREE.Group();
  put(g, plate(99.6, 9, 14, mat(NAVY), 1.7), 0, 4);
  for (const s of [-1, 1]) {
    put(g, plate(37, 4.5, 11.5, mat(CREAM), 1.6), 30 * s, 9);
    put(g, box(10, 0.5, 9, mat(BRICK)), 39 * s, 11.45).rotation.y = 0.25;
    put(g, box(35, 1.6, 0.5, mat(CREAM)), 30 * s, 4, -7);
  }
  for (let i = 0; i < 4; i++) {
    put(g, box(5, 0.5, 5, mat(CREAM)), (i - 1.5) * 5, 8.7, i % 2 ? -2.5 : 2.5);
  }
  return g;
}

/** 木彫りの花。葉と花びらはふっくらした色面で、上から見ると花の形になる。 */
function bloom(g: THREE.Group, x: number, y: number, z: number, color: string): void {
  for (const s of [-1, 1]) {
    const leaf = put(g, new THREE.Mesh(new THREE.OctahedronGeometry(), mat('#448465')), x + s * 5, y - 1, z);
    leaf.scale.set(5.2, 1.8, 2.2);
    leaf.rotation.y = s * 0.34;
  }
  for (let i = 0; i < 5; i++) {
    const a = i * Math.PI * 0.4;
    const petal = put(
      g,
      new THREE.Mesh(new THREE.IcosahedronGeometry(1), mat(color)),
      x + Math.sin(a) * 3,
      y,
      z + Math.cos(a) * 3,
    );
    petal.scale.set(2.2, 1.45, 2.8);
    petal.rotation.y = a;
  }
  put(g, cyl(1.6, 2.2, 1.65, 8, mat('#EAA65C')), x, y + 1.1, z);
}

/** 絵の具の庭。白い山形の柵の外に細い花壇を沿わせる。 */
function garden(): THREE.Group {
  const g = new THREE.Group();
  put(g, plate(99.6, 4, 10, mat('#669062'), 1.2), 0, 1.5, 3);
  put(g, box(100, 3.4, 2, mat('#DCCCAD')), 0, 7, -1.45);
  const fence = new THREE.Shape();
  fence.moveTo(-4, 0);
  fence.lineTo(-4, 14);
  fence.lineTo(0, 17);
  fence.lineTo(4, 14);
  fence.lineTo(4, 0);
  fence.closePath();
  for (let j = 0; j < 7; j++) {
    const x = ((j - 3) * 100) / 7;
    put(g, chamfer(fence, 3.6, mat('#FFF4DA'), 0.65), x, -0.25, -4);
    put(g, new THREE.Mesh(new THREE.CircleGeometry(0.85, 6), mat('#B59674')), x, 7, -5.9).rotation.y = Math.PI;
  }
  bloom(g, -30, 4.3, 4.1, '#F1A5AF');
  bloom(g, 20, 4.3, 4.1, '#FFFAE4');
  return g;
}

/** 色鉛筆の通路。木の筆箱の溝に六角軸を並べ、軸・削り面・芯を分ける。 */
function pencilTray(): THREE.Group {
  const g = new THREE.Group();
  put(g, plate(199.6, 6, 14.8, mat(WOOD), 1.4), 0, 2.5);
  put(g, box(200, 0.55, 10, mat('#7B513B')), 0, 5.35);
  for (const s of [-1, 1]) put(g, plate(199.6, 3, 2.6, mat('#E5AF6B'), 0.7), 0, 6, 6 * s);
  const spectrum = ['#B94C4A', '#DA8442', '#E6B969', '#4D9968', '#4074B6', '#916BA5'];
  for (let k = 0; k < spectrum.length; k++) {
    const x = ((k - 2.5) * 200) / spectrum.length;
    const paint = mat(spectrum[k]);
    put(g, cyl(4.4, 4.4, 23, 6, paint, 'bottom'), x - 4.5, 9.2).rotation.z = -Math.PI / 2;
    put(g, cyl(1.4, 4.4, 6.5, 6, mat('#F7DBA7'), 'none'), x + 10.25, 9.2).rotation.z = -Math.PI / 2;
    put(g, cyl(0.28, 1.4, 2.5, 6, paint, 'top'), x + 14.75, 9.2).rotation.z = -Math.PI / 2;
  }
  return g;
}

/** 工場。つやのある留め板と六角頭のねじ、内側には通気口。可動の定規はこの内側を通る。 */
function workshop(): THREE.Group {
  const g = new THREE.Group();
  put(g, plate(99.6, 9, 14, mat('#304258'), 1.4), 0, 4);
  put(g, plate(94, 3.5, 13.5, mat(SLATE), 1.1), 0, 8.25);
  for (const s of [-1, 1]) {
    put(g, plate(13, 4, 13, mat(CREAM), 1.2), 41 * s, 8.5);
    put(g, cyl(2.55, 2.9, 1, 6, mat('#768491')), 41 * s, 10.5);
    put(g, box(2.8, 0.45, 1, mat('#38485B')), 41 * s, 10.9).rotation.y = 0.7;
    put(g, box(18, 0.5, 1.5, mat(SILVER)), 23 * s, 10);
  }
  for (let j = -1; j <= 1; j++) {
    put(g, box(3.3, 0.4, 8, mat('#22314A')), 6 * j, 10).rotation.y = 0.35;
    put(g, box(2.8, 4, 0.6, mat('#1F2C40')), 6 * j, 4.5, -7);
  }
  return g;
}

/** 積み木の町。手前でも視界を塞がない、小さな木製汽車と客車を線路に沿って置く。 */
function railway(): THREE.Group {
  const g = new THREE.Group();
  put(g, box(200, 2, 14, mat('#946349')), 0, 0.45);
  for (const s of [-1, 1]) put(g, box(200, 1.2, 1.6, mat('#52494A')), 0, 1.8, 5.5 * s);
  const colors = ['#558063', '#D59A50', '#557E9D', '#A54A42'];
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 50;
    const paint = mat(colors[j]);
    put(g, box(50, 2, 4, mat('#4D4140')), x, 5);
    put(g, box(46, 3.5, 11.2, mat('#AD7049')), x, 6);
    for (const s of [-1, 1]) {
      // 左右の車輪は台車の下を貫く1本のローラーで表す。
      put(g, cyl(3.2, 3.2, 14, 8, mat('#313C4F')), x + 14 * s, 5.5).rotation.x = Math.PI / 2;
      for (const t of [-1, 1]) {
        put(g, new THREE.Mesh(new THREE.CircleGeometry(1.3, 6), mat(CREAM)), x + 14 * s, 5.5, 7.1 * t).rotation.y =
          t < 0 ? Math.PI : 0;
      }
    }
    const engine = j === 3;
    const cabin = x - (engine ? 12.5 : 0);
    put(g, box(engine ? 15 : 41, 6, 10, mat(CREAM)), cabin, 10.5);
    put(g, plate(engine ? 17 : 44, 3.5, 13, paint, 1.6), cabin, 14);
    for (let k = engine ? 0 : -2; k <= (engine ? 0 : 2); k++)
      for (const s of [-1, 1]) {
        const pane = new THREE.Mesh(new THREE.PlaneGeometry(4.7, 3.2), mat('#496580'));
        put(g, pane, cabin + k * 8, 10.1, s * 5.1).rotation.y = s < 0 ? Math.PI : 0;
      }
    if (engine) {
      put(g, cyl(5, 5, 24, 10, paint), x + 8, 10.4).rotation.z = Math.PI / 2;
      put(g, cyl(3.7, 2.6, 5.8, 8, mat(NAVY)), x + 14, 17);
      put(g, cyl(4.2, 4.2, 1.5, 8, mat('#C4925C')), x + 14, 19.6);
    }
  }
  return g;
}

/** 四隅の留め具。庭は鉢植え、筆箱は木口、工場と広場は溝のあるねじ頭。 */
function corner(key: string): THREE.Group {
  const g = new THREE.Group();
  const garden = key === 'blocks';
  const timber = key === 'corridor' || key === 'town';
  const color = garden ? '#B86D51' : timber ? WOOD : key === 'factory' ? SLATE : NAVY;
  put(g, rbox(15.9, 13.5, 15.9, mat(color), 2.1), 0, 6.25);
  if (garden) {
    put(g, cyl(7.7, 7.7, 2.5, 12, mat('#DA9572')), 0, 13);
    put(g, cyl(6.8, 6.8, 2, 10, mat('#5D8C65')), 0, 14);
    bloom(g, 0, 16.5, 0, '#FFD4CB');
  } else if (timber) {
    put(g, rbox(14.2, 3, 14.2, mat('#EDBC7D'), 1.3), 0, 13);
    put(g, cyl(4.8, 5.6, 2, 8, mat(color)), 0, 15);
    put(g, cyl(2.9, 3, 0.8, 8, mat('#F7DBA7')), 0, 16);
  } else {
    put(g, cyl(6, 6.5, 1, 10, mat(key === 'factory' ? SILVER : CREAM)), 0, 13.5);
    put(g, cyl(4, 4.6, 1, 8, mat(key === 'factory' ? NAVY : BRICK)), 0, 14.5);
    put(g, box(5, 0.45, 1.25, mat('#243146')), 0, 14.9).rotation.y = Math.PI / 4;
  }
  return g;
}

/** 場外あり。箱の側面だけに二重のふちと印刷を置き、指定された辺だけ上に柵を立てる。 */
function lid(rails: readonly EdgeSide[]): THREE.Group {
  const out = new THREE.Group();
  const rim = HALF + 20;
  for (const side of ALL) {
    const g = new THREE.Group();
    g.rotation.y = ANGLE[side];
    out.add(g);
    put(g, box(2 * rim - 3, 7, 1, mat(PLUM)), 0, -6, rim);
    put(g, box(2 * rim - 3, 1.8, 1.1, mat(CREAM)), 0, -10, rim);
    put(g, box(2 * rim - 3, 4, 1, mat(PLUM)), 0, -FALL_DROP, rim);
    for (let j = -5; j <= 5; j++) {
      put(g, box(8, 8, 0.6, mat('#C2AFD4')), j * 56, -26, rim).rotation.z = Math.PI / 4;
      put(g, box(3.5, 3.5, 0.65, mat(PLUM)), j * 56, -26, rim + 0.1).rotation.z = Math.PI / 4;
    }
    if (!rails.includes(side)) continue;
    for (const h of [6, 12]) put(g, rbox(ARENA, 2.8, 3, mat(CREAM), 1.2), 0, h, EDGE);
    for (let j = -4; j <= 4; j++) {
      const x = (j * (ARENA - 12)) / 8;
      put(g, cyl(2.8, 3.6, 14, 10, mat(PLUM)), x, 6.5, EDGE);
      put(g, cyl(5, 5.3, 2.5, 10, mat('#A596B9')), x, 0.9, EDGE);
      put(g, cyl(2.5, 3.5, 2, 10, mat(SILVER)), x, 14, EDGE);
    }
  }
  return out;
}

export function buildEdge(stage: Stage, key: string): THREE.Group {
  if (stage.fall) return lid(stage.rails ?? []);
  const g = new THREE.Group();
  switch (key) {
    case 'blocks':
      repeat(g, garden(), 6);
      break;
    case 'corridor':
      repeat(g, pencilTray(), 3);
      break;
    case 'factory':
      repeat(g, workshop(), 6);
      break;
    case 'town':
      repeat(g, railway(), 3);
      break;
    default:
      repeat(g, race(), 6);
  }
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const post = corner(key);
      post.position.set(sx * EDGE, 0, sz * EDGE);
      g.add(post);
    }
  return g;
}
