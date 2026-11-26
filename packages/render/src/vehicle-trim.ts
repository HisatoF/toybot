/**
 * 車体の飾り（塗りの模様・エンブレム・ぜんまいの鍵）。強さには関係しない見た目だけの物（ADR-055）。
 *
 * - エンブレムは形を成形した立体（星・ハート・いなずま・わっか）。頭文字は丸いシールに名前の1文字を刷る
 * - ぜんまいの鍵は「ぜんまいで動くおもちゃ」の印。走ると回り、溜めで速く回り、止まると回らない（view.ts）
 */
import * as THREE from 'three';
import { INK, box, chrome, cyl, mat } from './look';
import { paint } from './tex';

/** 模様を車体の上面に載せる。帯・格子・水玉・ほのおを、ローポリでも見分けがつく形で */
export function pattern(top: THREE.Group, pat: string, c2: string, len: number, wid: number): void {
  const m = mat(c2);
  const strip = (x: number, z: number, w: number, d: number) => {
    const s = box(w, 0.6, d, m);
    s.castShadow = false;
    s.position.set(x, 0, z);
    top.add(s);
  };
  if (pat === 'stripe') {
    strip(0, -wid * 0.12, len * 0.96, wid * 0.1);
    strip(0, wid * 0.12, len * 0.96, wid * 0.1);
  } else if (pat === 'check') {
    const n = 4,
      sx = (len * 0.9) / n,
      sz = (wid * 0.9) / 3;
    for (let i = 0; i < n; i++)
      for (let j = 0; j < 3; j++)
        if ((i + j) % 2) strip(-len * 0.45 + sx * (i + 0.5), -wid * 0.45 + sz * (j + 0.5), sx, sz);
  } else if (pat === 'dots') {
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 2; j++) {
        const d = cyl(wid * 0.1, wid * 0.1, 0.6, 10, m);
        d.castShadow = false;
        d.position.set(-len * 0.3 + i * len * 0.3, 0, (j - 0.5) * wid * 0.45 + (i % 2) * wid * 0.1);
        top.add(d);
      }
  } else if (pat === 'flame') {
    // ほのお: 前から後ろへ流れる3本の炎（先が細い板）
    for (let k = 0; k < 3; k++) {
      const s = new THREE.Shape();
      const L = len * (k === 1 ? 0.62 : 0.46),
        w = wid * 0.13;
      s.moveTo(0, -w);
      s.quadraticCurveTo(-L * 0.5, -w * 1.2, -L, 0);
      s.quadraticCurveTo(-L * 0.5, w * 0.3, -L * 0.45, w * 0.5);
      s.quadraticCurveTo(-L * 0.2, w * 0.9, 0, w);
      s.closePath();
      const f = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.6, bevelEnabled: false, curveSegments: 4 }), m);
      f.rotation.x = -Math.PI / 2;
      f.position.set(len * 0.46, -0.3, (k - 1) * wid * 0.3);
      top.add(f);
    }
  }
}

/** 平らな形を厚み t で立体にして、上向きに寝かせる */
function slab(s: THREE.Shape, t: number, m: THREE.Material): THREE.Mesh {
  const g = new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: false, curveSegments: 5 });
  g.rotateX(-Math.PI / 2);
  const mesh = new THREE.Mesh(g, m);
  mesh.castShadow = false;
  return mesh;
}

const stickers = new Map<string, THREE.Texture>();
/** 頭文字のシール（白い丸に2色目の縁、名前の1文字） */
function sticker(ch: string, c2: string): THREE.Texture {
  const key = `${ch}|${c2}`;
  let t = stickers.get(key);
  if (!t) {
    t = paint(128, 128, (c) => {
      c.fillStyle = c2;
      c.beginPath();
      c.arc(64, 64, 64, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#F6F1E4';
      c.beginPath();
      c.arc(64, 64, 52, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = INK;
      c.font = '800 78px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif';
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillText(ch, 64, 70);
    });
    stickers.set(key, t);
  }
  return t;
}

/**
 * エンブレム（上面の印）。原点が印の中心・底、+x が車体の前。r は大きさ（体の半径に対する割合で渡す）。
 * name は頭文字のシールに使う
 */
export function emblem(em: string, c2: string, r: number, name: string): THREE.Object3D | null {
  if (em === 'none') return null;
  const m = mat(c2, { rough: 0.35 });
  const t = r * 0.22;
  const s = new THREE.Shape();
  if (em === 'star') {
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2,
        rr = k % 2 ? r * 0.45 : r;
      if (k) s.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
      else s.moveTo(rr, 0);
    }
    s.closePath();
    return slab(s, t, m);
  }
  if (em === 'heart') {
    // +x を上（とがりが後ろ）にしたハート
    s.moveTo(-r, 0);
    s.bezierCurveTo(-r * 0.3, r * 0.5, r * 0.2, r * 1.25, r * 0.75, r * 0.85);
    s.bezierCurveTo(r * 1.15, r * 0.5, r * 0.9, 0.05 * r, r * 0.45, 0);
    s.bezierCurveTo(r * 0.9, -0.05 * r, r * 1.15, -r * 0.5, r * 0.75, -r * 0.85);
    s.bezierCurveTo(r * 0.2, -r * 1.25, -r * 0.3, -r * 0.5, -r, 0);
    return slab(s, t, m);
  }
  if (em === 'bolt') {
    const p: [number, number][] = [
      [1, 0.15],
      [-0.12, -0.55],
      [-0.12, -0.05],
      [-1, -0.2],
      [0.2, 0.55],
      [0.2, 0.05],
    ];
    p.forEach(([x, y], i) => (i ? s.lineTo(x * r, y * r) : s.moveTo(x * r, y * r)));
    s.closePath();
    return slab(s, t, m);
  }
  if (em === 'ring') {
    s.absarc(0, 0, r * 0.95, 0, Math.PI * 2, false);
    const hole = new THREE.Path();
    hole.absarc(0, 0, r * 0.55, 0, Math.PI * 2, true);
    s.holes.push(hole);
    return slab(s, t, m);
  }
  // 頭文字: 丸いシール（絵を貼るので、まとめずに1回で描く）
  const g = new THREE.CircleGeometry(r * 1.05, 20);
  g.rotateX(-Math.PI / 2);
  // 文字の上を車体の前（+x）へ向ける
  g.rotateY(-Math.PI / 2);
  const d = new THREE.Mesh(
    g,
    new THREE.MeshStandardMaterial({ map: sticker([...name][0] ?? '?', c2), roughness: 0.3, metalness: 0 }),
  );
  d.position.y = 0.4;
  return d;
}

/**
 * ぜんまいの鍵（車体の後ろに付く）。軸は -x へのび、rotation.x で回す。
 * 色は銀（溜めの黄 GLOW とまぎれないよう、金色にはしない）
 */
export function windKey(R: number): THREE.Group {
  const g = new THREE.Group();
  const steel = chrome();
  const shaft = cyl(0.045 * R, 0.045 * R, 0.3 * R, 6, steel);
  shaft.rotation.z = Math.PI / 2;
  shaft.position.x = -0.15 * R;
  g.add(shaft);
  const collar = cyl(0.09 * R, 0.09 * R, 0.06 * R, 8, steel);
  collar.rotation.z = Math.PI / 2;
  collar.position.x = -0.03 * R;
  g.add(collar);
  // ちょうの羽の形のつまみ（輪を2つ）
  for (const s of [-1, 1]) {
    const wing = new THREE.Mesh(new THREE.TorusGeometry(0.13 * R, 0.04 * R, 5, 10), steel);
    wing.castShadow = true;
    wing.rotation.x = Math.PI / 2;
    wing.position.set(-0.34 * R, 0, s * 0.15 * R);
    g.add(wing);
  }
  return g;
}
