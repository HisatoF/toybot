/**
 * 見た目の決まりごと（ADR-054〜058、ADR-090）。色・材質・座標の変換をここに集める。
 * ローポリのおもちゃ: 単色の面（フラットシェーディング）＋軽いつや。
 *
 * 世界観: 子ども部屋の机の上で、ぜんまいで動くおもちゃのマシンが勝負する（Toybot Gambit）。
 * 机にはプレイマットが広がり、まわりに文房具と積み木、賭けのコインとサイコロ、観客の木の人形が並ぶ。
 * 壊れても火や血は出ず、歯車とばねが飛び出して紙吹雪が舞う。
 *
 * 見た目の基準（段階2「見た目の基準づくり」）:
 * - 角は小さく面取りする（おもちゃの成形品の角）。箱は rbox、輪郭は chamfer で作る
 * - 材質は3つ: つやのあるプラスチック（塗り）、銀の金属（砲身・ねじ・ぜんまいの鍵。chrome）、つや消しのゴム（タイヤ・履帯）。
 *   部屋の映り込みを薄く入れて立体感を出す
 * - 明るい子ども部屋の机の上。背景は暖かい色で、遠くは霧でぼかす
 * - 絵は画像ファイルを持たず、起動時に canvas へ描く（tex.ts・mat-print.ts）
 * - 場の中は試合が主役: マットの柄は地の色に近い濃さ、机の小物は柵の外だけ、手前は低い物だけ
 * - 色の役目は変えない: 陣営の色は輪・弾・設置物、溜めは黄（GLOW）、読みと防御は紫。飾りの金属は銀にして黄とまぎれさせない
 * - 描画の重い後処理は使わない（Deck で 60fps、ADR-095）。光のにじみは加算のぼかし丸、接地の影は板1枚で足す
 * - 動かない形は bake で1つにまとめる（細部を足しても描画回数を増やさない）
 */
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { Paint } from '@toybot/types';

/** 陣営の色（足元の輪・弾・設置物）。A=青緑、B=赤橙 */
export const SIDE = ['#4FD1C5', '#FF7A6B'] as const;
export const INK = '#1B1F2E';
/** 溜め（予備動作）の光。塗りには使わない色（ADR-055） */
export const GLOW = '#FFC845';
export const METAL = '#596080';
/** 金属の部品の色（明るい銀） */
export const CHROME = '#C9CEDB';
export const GLASS = '#BFE6F2';
export const LAMP = '#FFF6C8';
export const DEFAULT_PAINT: Paint = { c1: '#3C7BD9', c2: '#F1EDE2', pat: 'stripe', em: 'star' };

/** 対戦場の大きさ（エンジンの座標、0〜600） */
export const ARENA = 600;

/** エンジンの座標（x 右・y 下）を 3D の床（x 右・z 手前）に移す */
export function toWorld(x: number, y: number, out = new THREE.Vector3()): THREE.Vector3 {
  return out.set(x - ARENA / 2, 0, y - ARENA / 2);
}
/** エンジンの向き（atan2(dy, dx)）を 3D の y 軸回りの回転にする */
export const yaw = (a: number): number => -a;

const cache = new Map<string, THREE.MeshStandardMaterial>();
/**
 * 同じ色の材質は使い回す（描画の負荷を抑える）。
 * metal を付けると金属（ダイキャストやブリキの部品。部屋の映り込みで光る）。
 * 光らない単色の物は bake でまとめるとき、頂点の色に移して1回で描く（userData.vc がその印）
 */
export function mat(
  color: string,
  opts: { emissive?: string; rough?: number; metal?: number } = {},
): THREE.MeshStandardMaterial {
  const key = `${color}|${opts.emissive ?? ''}|${opts.rough ?? ''}|${opts.metal ?? ''}`;
  let m = cache.get(key);
  if (!m) {
    m = new THREE.MeshStandardMaterial({
      color,
      flatShading: true,
      roughness: opts.rough ?? 0.42,
      metalness: opts.metal ?? 0,
      emissive: opts.emissive ?? '#000000',
    });
    if (opts.metal) m.envMapIntensity = 2.4;
    else if (!opts.emissive) m.userData.vc = m.roughness;
    cache.set(key, m);
  }
  return m;
}
/** 金属の部品（砲身・ねじ・ぜんまいの鍵）。明るい銀で、溜めの黄（GLOW）とまぎれない色 */
export const chrome = (color = CHROME, rough = 0.3): THREE.MeshStandardMaterial => mat(color, { rough, metal: 0.85 });

const vcMats = new Map<number, THREE.MeshStandardMaterial>();
/** 頂点の色で塗り分ける単色プラスチック（つやの段ごとに1つ） */
function vcMat(rough: number): THREE.MeshStandardMaterial {
  let m = vcMats.get(rough);
  if (!m) {
    m = new THREE.MeshStandardMaterial({ vertexColors: true, flatShading: true, roughness: rough, metalness: 0 });
    vcMats.set(rough, m);
  }
  return m;
}

/** 1台ごとに光らせ方が変わる材質（被弾の白・溜めの黄）は使い回さない */
export function ownMat(color: string): THREE.MeshStandardMaterial {
  const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.3, metalness: 0 });
  // つやのある塗り（部屋の映り込みを強めに拾う）
  m.envMapIntensity = 1.8;
  return m;
}

export function box(w: number, h: number, d: number, m: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.castShadow = true;
  return mesh;
}
export function cyl(rt: number, rb: number, h: number, seg: number, m: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m);
  mesh.castShadow = true;
  return mesh;
}

/** 角を面取りした箱（おもちゃの成形品の角）。r は面取りの大きさ */
export function rbox(w: number, h: number, d: number, m: THREE.Material, r = Math.min(w, h, d) * 0.14): THREE.Mesh {
  const mesh = new THREE.Mesh(new RoundedBoxGeometry(w, h, d, 1, r), m);
  mesh.castShadow = true;
  return mesh;
}

/** 横から見た輪郭を厚み depth で押し出し、縁を面取りする（車体の形に使う）。z の中心が 0 */
export function chamfer(shape: THREE.Shape, depth: number, m: THREE.Material, bevel: number): THREE.Mesh {
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: depth - bevel * 2,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 1,
    curveSegments: 4,
  });
  geo.translate(0, 0, -(depth - bevel * 2) / 2);
  const mesh = new THREE.Mesh(geo, m);
  mesh.castShadow = true;
  return mesh;
}

let blob: THREE.DataTexture | null = null;
/** ぼかした丸の絵（接地の影・小物の影） */
export function blobTex(): THREE.DataTexture {
  if (!blob) {
    const n = 64;
    const data = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const d = Math.hypot(x - n / 2 + 0.5, y - n / 2 + 0.5) / (n / 2);
        const a = Math.max(0, 1 - d) ** 1.6;
        data.set([0, 0, 0, Math.round(a * 255)], (y * n + x) * 4);
      }
    blob = new THREE.DataTexture(data, n, n);
    blob.magFilter = THREE.LinearFilter;
    blob.minFilter = THREE.LinearFilter;
    blob.needsUpdate = true;
  }
  return blob;
}
/** 接地の影（ぼかした丸）。影の地図より軽く、おもちゃが床に置かれている感じを出す */
export function contactShadow(radius: number, opacity = 0.42): THREE.Mesh {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity, depthWrite: false }),
  );
  m.rotation.x = -Math.PI / 2;
  m.renderOrder = -1;
  return m;
}

/** 描画の共通設定: 色の出し方と、部屋の薄い映り込み（プラスチックのつや） */
export function setupRenderer(renderer: THREE.WebGLRenderer, scene: THREE.Scene, envIntensity = 0.35): void {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = envIntensity;
  pmrem.dispose();
}

/**
 * 動かない形を1つにまとめる（描画回数を減らす、ADR-095）。group の中の形を group から見た位置に焼き込む。
 * - 光らない単色の物は、色を頂点に移して1回で描く（色がいくつあっても1回）
 * - 金属・光る物・塗り（1台ごとの材質）は材質ごとに1つ
 * - keep に入れた物とその中身（動かす部品）、InstancedMesh・線・透明な物・絵を貼った物はそのまま残す
 * - つやは「つやあり・つや消し」の2段に寄せる。oneRough を渡すと単色の物をそのつや1つにまとめる（車輪など小さな部品）
 */
export function bake(group: THREE.Group, keep: readonly THREE.Object3D[] = [], oneRough?: number): THREE.Group {
  group.updateMatrixWorld(true);
  const inv = group.matrixWorld.clone().invert();
  const rel = new THREE.Matrix4();
  const tint = new THREE.Color();
  const buckets = new Map<string, { geos: THREE.BufferGeometry[]; m: THREE.Material; cast: boolean; recv: boolean }>();
  const gone: THREE.Mesh[] = [];
  const walk = (o: THREE.Object3D): void => {
    if (keep.includes(o)) return;
    for (const c of o.children) walk(c);
    if (!(o instanceof THREE.Mesh) || o instanceof THREE.InstancedMesh || o === (group as THREE.Object3D)) return;
    const m = o.material as THREE.MeshStandardMaterial;
    if (Array.isArray(o.material) || m.transparent || m.map || o.userData.keep) return;
    const g = (o.geometry.index ? o.geometry.toNonIndexed() : o.geometry.clone()).applyMatrix4(
      rel.multiplyMatrices(inv, o.matrixWorld),
    );
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && k !== 'normal') g.deleteAttribute(k);
    if (!g.attributes.normal) g.computeVertexNormals();
    const raw = m.userData.vc as number | undefined;
    const vc = raw === undefined ? undefined : (oneRough ?? (raw < 0.55 ? 0.4 : 0.85));
    if (vc !== undefined) {
      const n = g.attributes.position.count;
      const col = new Float32Array(n * 3);
      tint.copy(m.color);
      for (let i = 0; i < n; i++) col.set([tint.r, tint.g, tint.b], i * 3);
      g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    }
    const cast = oneRough !== undefined || o.castShadow;
    const key = `${vc !== undefined ? `vc${vc}` : m.uuid}|${cast ? 1 : 0}|${o.receiveShadow ? 1 : 0}`;
    let b = buckets.get(key);
    if (!b) buckets.set(key, (b = { geos: [], m: vc !== undefined ? vcMat(vc) : m, cast, recv: o.receiveShadow }));
    b.geos.push(g);
    gone.push(o);
  };
  walk(group);
  for (const o of gone) o.removeFromParent();
  for (const b of buckets.values()) {
    const mesh = new THREE.Mesh(mergeGeometries(b.geos), b.m);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.recv;
    group.add(mesh);
  }
  return group;
}
