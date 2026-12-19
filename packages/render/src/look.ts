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

const hues = new Map<string, THREE.Color>();
/**
 * 色の文字列（'#RRGGBB'）を THREE.Color にして使い回す（毎フレーム文字列を読み直さない）。
 * 返した色は書き換えないこと（copy して使う）
 */
export function hue(color: string): THREE.Color {
  let c = hues.get(color);
  if (!c) hues.set(color, (c = new THREE.Color(color)));
  return c;
}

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
    // 使い回す材質（試合を読み直しても捨てない。disposeTree が見る印）
    m.userData.shared = true;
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
    m.userData.shared = true;
    vcMats.set(rough, m);
  }
  return m;
}

/**
 * 金属の塗り（限定の色、金ぴか・銀ぴか・銅ぴか）。ふつうの塗りは単色のプラスチックだが、この色だけは
 * めっきのように部屋を映す。色の値は塗りの色（Paint.c1・c2）と同じ文字で持つので、データの形は変わらない。
 * 金は溜めの黄（ADR-055）と見分けるため、明るい黄ではなく深い山吹にして、映り込みで光らせる。
 */
export const METAL_PAINTS: Record<string, { rough: number; env: number }> = {
  '#E0B04A': { rough: 0.07, env: 1.5 }, // 金ぴか
  '#D8DCE2': { rough: 0.05, env: 1.5 }, // 銀ぴか
  '#D08155': { rough: 0.08, env: 1.5 }, // 銅ぴか
};
export const isMetalPaint = (c: string): boolean => c in METAL_PAINTS;

let sky: THREE.CanvasTexture | null = null;
/**
 * めっきが映す空（金属の塗りだけが使う）。部屋の映り込み（scene.environment）は材質ごとに強さを変えられず、
 * プラスチックに合わせた薄さでは金属が暗く沈むので、明るい天井・窓の筋・暗い机を描いた絵を専用に持つ。
 */
function metalSky(): THREE.CanvasTexture {
  if (sky) return sky;
  const cv = document.createElement('canvas');
  cv.width = 256;
  cv.height = 128;
  const c = cv.getContext('2d')!;
  // 明るい天井と壁に、暗い窓の桟と机を置く。明るい所と暗い所の差がつやに見える（上の面は空の上半分を映す）
  const g = c.createLinearGradient(0, 0, 0, 128);
  g.addColorStop(0, '#FFFFFF');
  g.addColorStop(0.3, '#E4E8EE');
  g.addColorStop(0.46, '#A9AEB6');
  g.addColorStop(0.5, '#FFFFFF');
  g.addColorStop(0.53, '#6B6660');
  g.addColorStop(1, '#2B2420');
  c.fillStyle = g;
  c.fillRect(0, 0, 256, 128);
  // 窓の桟（暗い縦の筋）。向きを変えると、面ごとに光と影が走る
  c.fillStyle = '#4A4E58';
  for (const [x, w] of [
    [30, 6],
    [78, 14],
    [140, 5],
    [176, 18],
    [232, 7],
  ])
    c.fillRect(x, 14, w, 46);
  sky = new THREE.CanvasTexture(cv);
  sky.mapping = THREE.EquirectangularReflectionMapping;
  sky.colorSpace = THREE.SRGBColorSpace;
  sky.userData.shared = true;
  return sky;
}

/**
 * 1台ごとに光らせ方が変わる材質（被弾の白・溜めの黄）は使い回さない。
 * finish は金属の塗りかどうかを決める色（模様を刷るときは color が白なので、本体の色を別に渡す）
 */
export function ownMat(color: string, finish: string = color): THREE.MeshStandardMaterial {
  const metal = METAL_PAINTS[finish];
  if (metal) {
    // めっきの上につやのある透明の膜（クリア塗装）を重ねて、部屋の明かりを筋で映す
    const m = new THREE.MeshPhysicalMaterial({
      color,
      flatShading: true,
      roughness: metal.rough,
      metalness: 1,
      clearcoat: 1,
      clearcoatRoughness: 0.04,
    });
    m.envMap = metalSky();
    m.envMapIntensity = metal.env;
    return m;
  }
  const m = new THREE.MeshStandardMaterial({ color, flatShading: true, roughness: 0.245, metalness: 0.04 });
  // つやのある塗り（部屋の映り込みを強めに拾う）
  m.envMapIntensity = 2.15;
  return m;
}

export function box(w: number, h: number, d: number, m: THREE.Material): THREE.Mesh {
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m);
  mesh.castShadow = true;
  return mesh;
}
/** 同じ断面で接続する柱は、つなぎ目のふたを両側から省ける。 */
export function cyl(
  rt: number,
  rb: number,
  h: number,
  seg: number,
  m: THREE.Material,
  caps: 'both' | 'top' | 'bottom' | 'none' = 'both',
): THREE.Mesh {
  const g = new THREE.CylinderGeometry(rt, rb, h, seg, 1, caps === 'none');
  if (caps === 'top' || caps === 'bottom') {
    // CylinderGeometry の材質の順は側面・上・下。bake は描画範囲を展開するので番号自体を除く。
    const skip = caps === 'top' ? 2 : 1;
    const indices = g.index!.array;
    const faces: number[] = [];
    for (const part of g.groups) {
      if (part.materialIndex !== skip) faces.push(...indices.subarray(part.start, part.start + part.count));
    }
    g.clearGroups();
    g.setIndex(faces);
  }
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = true;
  return mesh;
}

/** 回転体。車輪・送風機・上蓋などで使う。輪郭は [半径, 軸に沿った位置]、軸は y。 */
export function turned(
  radius: number,
  length: number,
  profile: [number, number][],
  sides: number,
  material: THREE.Material,
): THREE.Mesh {
  const points = profile.map(([r, y]) => new THREE.Vector2(r * radius, y * length));
  const mesh = new THREE.Mesh(turnedSurface(points, sides), material);
  mesh.castShadow = true;
  return mesh;
}

/** 軸に接する輪郭の余分な面を省く。火花にも車体にも同じ処理を使う。 */
export function turnedSurface(points: THREE.Vector2[], sides: number): THREE.LatheGeometry {
  const surface = new THREE.LatheGeometry(points, sides);
  // 端が回転軸に接すると、隣り合う列の頂点が重なる。面積のない三角形を結合前に省く。
  if (points[0].x === 0 || points.at(-1)!.x === 0) {
    const axis = (vertex: number) => Number(points[vertex % points.length].x === 0);
    const index = surface.index!.array;
    const faces: number[] = [];
    for (let i = 0; i < index.length; i += 3) {
      const a = index[i],
        b = index[i + 1],
        c = index[i + 2];
      if (axis(a) + axis(b) + axis(c) < 2) faces.push(a, b, c);
    }
    surface.setIndex(faces);
  }
  return surface;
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
export function setupRenderer(renderer: THREE.WebGLRenderer, scene: THREE.Scene, envIntensity = 0.35): () => void {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.0;
  const pmrem = new THREE.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const target = pmrem.fromScene(room, 0.04);
  scene.environment = target.texture;
  scene.environmentIntensity = envIntensity;
  room.dispose();
  pmrem.dispose();
  // テクスチャだけを捨てると描画先のバッファが残る。光源の影もこの画面の持ち物。
  return () => {
    scene.environment = null;
    target.dispose();
    scene.traverse((o) => {
      if (o instanceof THREE.Light) o.dispose();
    });
    renderer.dispose();
  };
}

/**
 * 結合後の三角形を順番どおり番号で引く。位置・法線・色の全ビットが一致する頂点だけ共有する。
 * 車体では法線を残し、面の境目・光沢・影を保つ。文字列のキーは組み立て時に大量に作らない。
 * bake が渡すのは非インデックスの Float32 の3要素属性だけ。
 */
function shareVertices(g: THREE.BufferGeometry): THREE.BufferGeometry {
  // 新しい部品が別形式の属性を持つ場合は元の形で描く。
  if (Object.values(g.attributes).some((a) => a.itemSize !== 3 || !(a.array instanceof Float32Array))) return g;
  const names = Object.keys(g.attributes);
  const arrays = names.map((k) => {
    const a = g.attributes[k].array;
    return new Uint32Array(a.buffer, a.byteOffset, a.length);
  });
  const pos = g.attributes.position;
  const n = pos.count;
  const slots = new Uint32Array(2 ** Math.ceil(Math.log2(2 * n)));
  const mask = slots.length - 1;
  const index = new Uint32Array(n);
  let count = 0;
  for (let i = 0; i < n; i++) {
    const a = 3 * i;
    let hash = 0;
    for (const bits of arrays) {
      hash = Math.imul(hash ^ bits[a], 31);
      hash = Math.imul(hash ^ bits[a + 1], 31);
      hash = Math.imul(hash ^ bits[a + 2], 31);
    }
    let slot = (hash ^ (hash >>> 16)) & mask;
    // 0 は空き。衝突したら次の枠で探す。
    search: while (slots[slot]) {
      const b = 3 * (slots[slot] - 1);
      for (const bits of arrays) {
        if (bits[a] !== bits[b] || bits[a + 1] !== bits[b + 1] || bits[a + 2] !== bits[b + 2]) {
          slot = (slot + 1) & mask;
          continue search;
        }
      }
      break;
    }
    if (!slots[slot]) {
      const b = 3 * count;
      for (const bits of arrays) {
        bits[b] = bits[a];
        bits[b + 1] = bits[a + 1];
        bits[b + 2] = bits[a + 2];
      }
      slots[slot] = ++count;
    }
    index[i] = slots[slot] - 1;
  }
  for (const k of names) g.setAttribute(k, new THREE.BufferAttribute(g.attributes[k].array.slice(0, count * 3), 3));
  g.setIndex(new THREE.BufferAttribute(count > 65535 ? index : new Uint16Array(index), 1));
  return g;
}

/**
 * 動かない形を1つにまとめる（描画回数を減らす、ADR-095）。group の中の形を group から見た位置に焼き込む。
 * - 光らない単色の物は、色を頂点に移して1回で描く（色がいくつあっても1回）
 * - 金属・光る物・塗り（1台ごとの材質）は材質ごとに1つ
 * - keep に入れた物とその中身（動かす部品）、InstancedMesh・線・透明な物・絵を貼った物はそのまま残す
 * - つやは「つやあり・つや消し」の2段に寄せる。oneRough を渡すと単色の物をそのつや1つにまとめる（車輪など小さな部品）
 * - lean を付けると、影を受けないフラットな面の法線も省く（対戦場の動かない形で使う）
 * - preserveMaterial は材質が同じ物だけをまとめる。可動物のつやを丸めずに残す
 * - 中身のなくなった入れ物は取り除く（毎フレームたどる物を減らす）
 */
export function bake(
  group: THREE.Group,
  {
    keep = [],
    oneRough,
    lean = false,
    preserveMaterial = false,
  }: {
    keep?: readonly THREE.Object3D[];
    oneRough?: number;
    lean?: boolean;
    preserveMaterial?: boolean;
  } = {},
): THREE.Group {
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
    // lean: 面ごとの陰影で影を受けない形は、頂点の法線を使わないので位置（と色）だけ持つ
    const flat = lean && m.flatShading === true && !o.receiveShadow;
    for (const k of Object.keys(g.attributes)) if (k !== 'position' && (flat || k !== 'normal')) g.deleteAttribute(k);
    if (!flat && !g.attributes.normal) g.computeVertexNormals();
    const raw = preserveMaterial ? undefined : (m.userData.vc as number | undefined);
    const vc = raw === undefined ? undefined : (oneRough ?? (raw < 0.55 ? 0.4 : 0.85));
    if (vc !== undefined) {
      const n = g.attributes.position.count;
      const col = new Float32Array(n * 3);
      tint.copy(m.color);
      for (let i = 0; i < n; i++) tint.toArray(col, i * 3);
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
  for (const o of gone) {
    o.removeFromParent();
    o.geometry.dispose();
  }
  // 中身のなくなった入れ物を取り除く（動かす部品と、その親は残る）
  const prune = (o: THREE.Object3D): void => {
    if (keep.includes(o)) return;
    for (const c of [...o.children]) prune(c);
    if (o !== (group as THREE.Object3D) && o.type === 'Group' && o.children.length === 0) o.removeFromParent();
  };
  prune(group);
  for (const b of buckets.values()) {
    const merged = mergeGeometries(b.geos);
    for (const g of b.geos) g.dispose();
    const mesh = new THREE.Mesh(shareVertices(merged), b.m);
    mesh.castShadow = b.cast;
    mesh.receiveShadow = b.recv;
    // 焼き込んだ形は group から見て動かない
    mesh.matrixAutoUpdate = false;
    group.add(mesh);
  }
  return group;
}

/**
 * InstancedMesh の今フレームの数を確定する。使った分だけ GPU へ送り、0 個なら描かない
 * （毎フレーム全部を送らない。0 個の描画呼び出しを出さない）
 */
export function flushInstances(im: THREE.InstancedMesh, n: number): void {
  im.count = n;
  im.visible = n > 0;
  if (!n) return;
  const m = im.instanceMatrix;
  m.clearUpdateRanges();
  m.addUpdateRange(0, n * 16);
  m.needsUpdate = true;
  const c = im.instanceColor;
  if (c) {
    c.clearUpdateRanges();
    c.addUpdateRange(0, n * 3);
    c.needsUpdate = true;
  }
}

/**
 * 使い終わった物の GPU のメモリを返す（試合の読み直し・ガレージの組み替えで溜まらないように）。
 * 形はすぐ捨てる。材質は later に入れて返す（次の描画のあとで捨てる。先に捨てると、同じ作りの
 * 新しい材質のためにシェーダーを作り直すことになる）。使い回す物（userData.shared）は捨てない
 */
export function disposeTree(root: THREE.Object3D, later: THREE.Material[] = []): THREE.Material[] {
  root.traverse((o) => {
    const m = o as THREE.Mesh;
    if (!m.geometry) return;
    // Sprite は Three.js 全体で 1 枚の板を共有する。材質だけが個別。
    if (!(o instanceof THREE.Sprite) && !m.geometry.userData.shared) m.geometry.dispose();
    if (o instanceof THREE.InstancedMesh) o.dispose();
    for (const mt of Array.isArray(m.material) ? m.material : [m.material])
      if (mt && !mt.userData.shared && !later.includes(mt)) later.push(mt);
  });
  return later;
}
