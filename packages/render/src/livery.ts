/**
 * 塗りの模様とエンブレム（ADR-054・055）。形は変えず、見た目だけ。
 *
 * 作り方の型:
 * - 模様は「車体を真上から見た絵」を canvas に描き、車体の塗りに刷る（上から押し当てるので、
 *   前後と左右の面には端の色がそのまま流れる。レースカーの塗り分けと同じ見え方）
 * - エンブレムは切り抜きシール（2色目の印に、生成りの縁と細い黒の線）を canvas に描いて貼る
 * - 絵の描き方は PATTERNS・EMBLEMS の表に1つずつ登録する。ガレージの選ぶ札（app）も同じ関数で描くので、
 *   選ぶときに見た絵と、マシンに付く絵は必ず同じになる
 * - 足すときは表に1行足し、app/i18n.ts に名前を足す（表と名前が揃っているかはテストが見る）
 * - 黄（溜めの色）は塗りに使えないので、ここでも使わない
 */
import * as THREE from 'three';
import { RANK_EMBLEMS, RANK_PATTERNS } from './livery-rank';
import { INK } from './look';
import { paint } from './tex';
import { TextureCache } from './texture-cache';

type Ctx = CanvasRenderingContext2D;
const CREAM = '#F6F1E4';

/** 色を生成りへ寄せる（炎の芯など、2色目の明るい色に使う） */
function tint(hex: string, k: number): string {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  const mix = (a: number, b: number) => Math.round(a + (b - a) * k);
  return `rgb(${mix(n(1), 246)},${mix(n(3), 241)},${mix(n(5), 228)})`;
}

/**
 * 模様の描き方。車体を開いた絵（展開図）に描く。地の色 c1 は塗ってある。
 * - 上の面は x: 0〜w（左が車体の後ろ・右が前）、y: 0〜h（車体の左右）。丸が丸に見えるよう、どの車体でも h が幅
 * - そのまわり m の幅は、折り返して前後・左右の面になる所（x<0 が後ろ、x>w が前、y<0 と y>h が左右）。
 *   ここへ続けて描くと、柄が面の向こうへ回り込む。m が 0 のときは上の面だけ（ガレージの選ぶ札）
 */
type PatternDraw = (c: Ctx, w: number, h: number, c2: string, m: number) => void;

export const PATTERNS: Record<string, PatternDraw> = {
  none: () => {},
  // レーシングストライプ: 真ん中に太い2本と外の細い線。鼻先から後ろまで通す
  stripe: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    for (const s of [-1, 1]) {
      c.fillRect(-m, h / 2 + s * h * 0.115 - h * 0.06, w + m * 2, h * 0.12);
      c.fillRect(-m, h / 2 + s * h * 0.25 - h * 0.014, w + m * 2, h * 0.028);
    }
  },
  // チェッカー: 左右の肩（上の面の縁から脇腹へ2段ずつ）を巻く市松の帯（レースの旗）と、帯に沿う細い線
  check: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    const q = h / 9;
    const i0 = Math.floor(-m / q),
      i1 = Math.ceil((w + m) / q);
    for (const j0 of [m > 0 ? -2 : 0, 7])
      for (let j = j0; j < j0 + (m > 0 ? 4 : 2); j++)
        for (let i = i0; i < i1; i++) if ((i + j) & 1) c.fillRect(i * q, j * q, q + 0.5, q + 0.5);
    for (const y of [q * 2 + h * 0.035, h - q * 2 - h * 0.057, -q * 2 - h * 0.06, h + q * 2 + h * 0.038])
      c.fillRect(-m, y, w + m * 2, h * 0.022);
  },
  // 水玉: 互い違いに並ぶ丸（面をまたいで続く）
  dots: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    const step = h * 0.25,
      dx = step * 0.87,
      r = h * 0.072;
    for (let i = Math.floor(-m / dx) - 1; i * dx < w + m + dx; i++)
      for (let j = Math.floor(-m / step) - 1; j * step < h + m + step; j++) {
        c.beginPath();
        c.arc(i * dx + dx * 0.5, j * step + (i & 1 ? step / 2 : 0) + step * 0.5, r, 0, Math.PI * 2);
        c.fill();
      }
  },
  // ほのお: 鼻先から後ろへ流れる炎（ホットロッド）。舌は車体の外側へ反り、長短で並ぶ。中に明るい芯
  flame: (c, w, h, c2, m) => {
    const x0 = w * 0.84,
      lane = h * 0.2;
    // 舌1本: 付け根 x0 から後ろ（左）へ len。half が太さ、dir（-1・0・1）が先の反る向き
    const tongue = (y: number, half: number, len: number, dir: number) => {
      const Y = (d: number) => y + (dir || 1) * d;
      const tip = dir ? half * 0.85 : 0;
      c.beginPath();
      c.moveTo(x0 + 2, Y(-half));
      // ふくらむ側の縁 → 先 → えぐれる側の縁
      c.bezierCurveTo(x0 - len * 0.42, Y(-half * 1.55), x0 - len * 0.76, Y(-half * 0.55), x0 - len, Y(tip));
      if (dir) c.bezierCurveTo(x0 - len * 0.7, Y(half * 0.6), x0 - len * 0.44, Y(half * 0.1), x0 - len * 0.17, Y(half));
      else c.bezierCurveTo(x0 - len * 0.76, Y(half * 0.55), x0 - len * 0.42, Y(half * 1.55), x0 + 2, Y(half));
      c.lineTo(x0 + 2, Y(half));
      c.closePath();
      c.fill();
    };
    // 真ん中の舌がいちばん長く、外へ向かって 短・中・短… と並ぶ
    const lens = [0.66, 0.36, 0.52, 0.3, 0.44];
    const all = (half: number, k: number) => {
      const n = Math.ceil((h / 2 + m) / lane);
      for (let j = -n; j <= n; j++)
        tongue(h / 2 + j * lane, half, w * lens[Math.abs(j) % lens.length] * k, Math.sign(j));
    };
    c.fillStyle = c2;
    c.fillRect(x0, -m, w + m - x0, h + m * 2);
    all(lane / 2, 1);
    c.fillStyle = tint(c2, 0.5);
    all(lane * 0.2, 0.58);
  },
  // ツートン: 後ろ半分を斜めに塗り分け、境目に細い線を1本
  twotone: (c, w, h, c2, m) => {
    const k = 0.34;
    const band = (xa: number, xb: number) => {
      c.beginPath();
      c.moveTo(xa + k * (h / 2 + m), -m);
      c.lineTo(xb + k * (h / 2 + m), -m);
      c.lineTo(xb - k * (h / 2 + m), h + m);
      c.lineTo(xa - k * (h / 2 + m), h + m);
      c.closePath();
      c.fill();
    };
    c.fillStyle = c2;
    band(-m - h, w * 0.44);
    band(w * 0.44 + h * 0.07, w * 0.44 + h * 0.12);
  },
  // ギザギザ: 上と脇腹を走るのこぎり形の帯
  zigzag: (c, w, h, c2, m) => {
    c.strokeStyle = c2;
    c.lineJoin = 'miter';
    c.miterLimit = 8;
    const p = h * 0.36;
    const run = (y: number, amp: number, wid: number) => {
      c.lineWidth = wid;
      c.beginPath();
      for (let i = Math.floor(-m / p) - 1; i * p < w + m + p; i++) {
        c.lineTo(i * p, y + amp);
        c.lineTo(i * p + p / 2, y - amp);
      }
      c.stroke();
    };
    run(h / 2, h * 0.13, h * 0.15);
    if (m > 0) for (const y of [-m * 0.42, h + m * 0.42]) run(y, h * 0.07, h * 0.085);
  },
  // なみ（店の品、ADR-223）: 鼻先から後ろへ流れる太い波の帯を 2 本、脇腹にも細い波
  wave: (c, w, h, c2, m) => {
    c.strokeStyle = c2;
    c.lineCap = 'round';
    const run = (y: number, amp: number, wid: number) => {
      c.lineWidth = wid;
      c.beginPath();
      for (let x = -m; x <= w + m; x += h * 0.05) c.lineTo(x, y + Math.sin((x / h) * Math.PI * 2.2) * amp);
      c.stroke();
    };
    for (const y of [h * 0.32, h * 0.68]) run(y, h * 0.07, h * 0.11);
    if (m > 0) for (const y of [-m * 0.45, h + m * 0.45]) run(y, h * 0.05, h * 0.07);
  },
  // まだら（店の品、ADR-223）: 大小の丸いしみを決まった位置に散らす（おもちゃの迷彩）
  blotch: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    const spots = [
      [0.1, 0.2, 0.16],
      [0.34, 0.72, 0.2],
      [0.58, 0.24, 0.14],
      [0.8, 0.66, 0.18],
      [0.22, 0.95, 0.1],
      [0.7, -0.05, 0.12],
      [0.95, 0.3, 0.1],
    ];
    for (let k = -1; k <= 1; k++)
      for (const [x, y, r] of spots) {
        c.beginPath();
        c.ellipse(x * w + k * w, y * h, r * h * 1.2, r * h, 0.4, 0, Math.PI * 2);
        c.fill();
      }
    if (m > 0) for (const [x, , r] of spots) c.fillRect(x * w - r * h, -m, r * h * 2, m * 0.6);
  },
  // ダイヤ（限定の品、ADR-283。予想の称号）: 斜めに並ぶひし形と、それを通る細い斜めの線（アーガイル）
  argyle: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    const q = h / 3,
      hw = q * 0.5;
    for (let i = Math.floor(-m / q) - 1; i * q < w + m + q; i++)
      for (let j = Math.floor(-m / q) - 1; j * q < h + m + q; j++) {
        if ((i + j) & 1) continue;
        const x = i * q + q / 2,
          y = j * q + q / 2;
        c.beginPath();
        c.moveTo(x, y - hw);
        c.lineTo(x + hw, y);
        c.lineTo(x, y + hw);
        c.lineTo(x - hw, y);
        c.closePath();
        c.fill();
      }
    c.strokeStyle = c2;
    c.lineWidth = h * 0.012;
    c.beginPath();
    for (let i = Math.floor(-(m + h) / q) - 2; i * q < w + m + h + q; i++) {
      c.moveTo(i * q - m - q, -m - q);
      c.lineTo(i * q + h + m + q, h + m + q);
      c.moveTo(i * q + h + m + q, -m - q);
      c.lineTo(i * q - m - q, h + m + q);
    }
    c.stroke();
  },
  // きらきら（予想ポイントの品、ADR-222）: 四つ角の光の粒を散らす
  sparkle: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    const star = (x: number, y: number, r: number) => {
      c.beginPath();
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2,
          rr = k % 2 ? r * 0.28 : r;
        c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
      }
      c.closePath();
      c.fill();
    };
    const step = h * 0.34;
    for (let i = Math.floor(-m / step) - 1; i * step < w + m + step; i++)
      for (let j = Math.floor(-m / step) - 1; j * step < h + m + step; j++)
        star(i * step + (j & 1 ? step / 2 : 0), j * step + step / 2, h * ((i + j) % 3 === 0 ? 0.13 : 0.08));
  },
  ...RANK_PATTERNS,
};

/** 模様を描く（地の色から）。m は折り返しの幅（上の説明）。ガレージの選ぶ札でも使う（m は 0） */
export function drawPattern(c: Ctx, w: number, h: number, pat: string, c1: string, c2: string, m = 0): void {
  c.fillStyle = c1;
  c.fillRect(-m, -m, w + m * 2, h + m * 2);
  (PATTERNS[pat] ?? PATTERNS.none)(c, w, h, c2, m);
}

/** 展開図の絵の大きさ: 幅（車体の左右）が TH、折り返しが TM。長さは車体の縦横比で決める */
const TH = 256,
  TM = 128;

// 模様はシールより 1 枚が大きい（最大約 770 × 512）。最近使った組み合わせだけ残す。
const liveries = new TextureCache(24);
const stickers = new TextureCache(64);

/**
 * 車体（長さ L・幅 W、中心が原点）に模様を刷る。包み紙のように上から当てて、前後と左右の面へ折り返す。
 * 形の各面に絵の位置を付け、材質に絵を付ける（形は面ごとに頂点を分けた物に取り替える）
 */
export function printLivery(
  mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshStandardMaterial>,
  pat: string,
  c1: string,
  c2: string,
  L: number,
  W: number,
): void {
  const tw = Math.round(TH * (L / W));
  const cw = tw + TM * 2,
    chh = TH + TM * 2;
  const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
  const p = g.attributes.position;
  const uv = new Float32Array(p.count * 2);
  const a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    d = new THREE.Vector3();
  g.computeBoundingBox();
  const top = g.boundingBox!.max.y;
  const s = TH / W; // 1 の長さが絵の何画素か
  for (let i = 0; i < p.count; i += 3) {
    a.fromBufferAttribute(p, i);
    b.fromBufferAttribute(p, i + 1).sub(a);
    d.fromBufferAttribute(p, i + 2).sub(a);
    b.cross(d); // 面の向き
    const ax = Math.abs(b.x),
      ay = Math.abs(b.y),
      az = Math.abs(b.z);
    // 前後の面は、その面の上の縁から下がった分だけ折り返す（くさび形の鼻先でも柄が続く）
    const faceTop = Math.max(p.getY(i), p.getY(i + 1), p.getY(i + 2));
    for (let k = i; k < i + 3; k++) {
      let x = (p.getX(k) / L + 0.5) * tw,
        y = (p.getZ(k) / W + 0.5) * TH;
      if (az > ay && az >= ax) y = b.z > 0 ? TH + (top - p.getY(k)) * s : -(top - p.getY(k)) * s;
      else if (ax > ay) x = b.x > 0 ? tw + (faceTop - p.getY(k)) * s : -(faceTop - p.getY(k)) * s;
      uv[k * 2] = Math.min(cw, Math.max(0, x + TM)) / cw;
      uv[k * 2 + 1] = 1 - Math.min(chh, Math.max(0, y + TM)) / chh;
    }
  }
  g.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  mesh.geometry = g;
  liveries.bind(mesh.material, `${pat}|${c1}|${c2}|${tw}`, () =>
    paint(cw, chh, (c) => {
      c.translate(TM, TM);
      drawPattern(c, tw, TH, pat, c1, c2, TM);
    }),
  );
}

/**
 * エンブレムの印の形。中心が原点、大きさ 1（半径）の道を作る（塗りと台紙は drawEmblem がする）。
 * solid が true のときは穴を抜かない外の形だけを作る（シールの台紙に使う）
 */
type EmblemPath = (c: Ctx, solid: boolean) => void;

const poly = (c: Ctx, pts: [number, number][]) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

export const EMBLEMS: Record<string, EmblemPath> = {
  // 星: ふっくらした五つ星
  star: (c) => {
    c.beginPath();
    for (let k = 0; k < 10; k++) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2,
        r = k % 2 ? 0.52 : 1;
      c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    c.closePath();
  },
  heart: (c) => {
    c.beginPath();
    c.moveTo(0, 0.95);
    c.bezierCurveTo(-1.5, -0.1, -0.75, -1.15, 0, -0.42);
    c.bezierCurveTo(0.75, -1.15, 1.5, -0.1, 0, 0.95);
    c.closePath();
  },
  bolt: (c) =>
    poly(c, [
      [0.28, -1],
      [-0.66, 0.16],
      [-0.1, 0.16],
      [-0.3, 1],
      [0.66, -0.22],
      [0.1, -0.22],
    ]),
  // わっか: 的（外の輪と真ん中の丸）
  ring: (c, solid) => {
    c.beginPath();
    c.arc(0, 0, 0.95, 0, Math.PI * 2);
    if (solid) return;
    c.arc(0, 0, 0.56, 0, Math.PI * 2, true);
    c.closePath();
    c.moveTo(0.27, 0);
    c.arc(0, 0, 0.27, 0, Math.PI * 2);
  },
  // 歯車: ぜんまいのおもちゃの印
  gear: (c, solid) => {
    c.beginPath();
    for (let k = 0; k < 16; k++) {
      const a = (k / 16) * Math.PI * 2,
        r = k % 2 ? 1 : 0.72;
      for (const da of [-0.13, 0.13]) c.lineTo(Math.cos(a + da) * r, Math.sin(a + da) * r);
    }
    c.closePath();
    if (solid) return;
    c.moveTo(0.3, 0);
    c.arc(0, 0, 0.3, 0, Math.PI * 2, true);
  },
  // 王冠: リーグの勝者の印
  crown: (c) =>
    poly(c, [
      [-0.95, 0.72],
      [-0.95, -0.5],
      [-0.46, 0.02],
      [0, -0.86],
      [0.46, 0.02],
      [0.95, -0.5],
      [0.95, 0.72],
    ]),
  // 肉球（店の品、ADR-223）: 大きな手のひらと指 4 つ
  paw: (c) => {
    c.beginPath();
    c.ellipse(0, 0.38, 0.5, 0.42, 0, 0, Math.PI * 2);
    for (const [x, y] of [
      [-0.72, -0.12],
      [-0.28, -0.62],
      [0.28, -0.62],
      [0.72, -0.12],
    ]) {
      c.moveTo(x + 0.24, y);
      c.ellipse(x, y, 0.24, 0.3, 0, 0, Math.PI * 2);
    }
  },
  // ロケット（店の品、ADR-223）: とがった鼻と 2 枚の羽
  rocket: (c) =>
    poly(c, [
      [0, -1],
      [0.34, -0.45],
      [0.34, 0.35],
      [0.72, 0.85],
      [0.2, 0.68],
      [0, 0.95],
      [-0.2, 0.68],
      [-0.72, 0.85],
      [-0.34, 0.35],
      [-0.34, -0.45],
    ]),
  // トロフィー（予想ポイントの品、ADR-222）: 杯と台
  trophy: (c) =>
    poly(c, [
      [-0.8, -0.9],
      [0.8, -0.9],
      [0.62, -0.2],
      [0.16, 0.2],
      [0.16, 0.55],
      [0.55, 0.62],
      [0.55, 0.95],
      [-0.55, 0.95],
      [-0.55, 0.62],
      [-0.16, 0.55],
      [-0.16, 0.2],
      [-0.62, -0.2],
    ]),
  // よつば（予想ポイントの品、ADR-222）: 丸い葉 4 枚
  clover: (c) => {
    c.beginPath();
    for (const [x, y] of [
      [0, -0.45],
      [0.45, 0],
      [0, 0.45],
      [-0.45, 0],
    ]) {
      c.moveTo(x + 0.46, y);
      c.arc(x, y, 0.46, 0, Math.PI * 2);
    }
  },
  ...RANK_EMBLEMS,
  // 月桂樹（限定の品、ADR-283。ランクマッチの季節の 1 位）: 下で結んで上が開いた左右の枝に、葉が 6 枚ずつ
  laurel: (c) => {
    c.beginPath();
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const a = Math.PI * (0.4 - k * 0.145),
          x = s * Math.cos(a) * 0.74,
          y = Math.sin(a) * 0.74 + 0.05,
          r = 0.29 - k * 0.018,
          rot = s * (a + Math.PI / 2) + 0.35 * s;
        c.moveTo(x + Math.cos(rot) * r, y + Math.sin(rot) * r);
        c.ellipse(x, y, r, r * 0.46, rot, 0, Math.PI * 2);
      }
    c.moveTo(0.16, 0.86);
    c.arc(0, 0.86, 0.16, 0, Math.PI * 2);
  },
  // 勲章（限定の品、ADR-283。ランクマッチの季節の 3 位以内）: 2 本のリボンに吊った丸いメダル
  medal: (c, solid) => {
    poly(c, [
      [-0.62, -1],
      [-0.2, -1],
      [0.12, -0.2],
      [-0.3, -0.2],
    ]);
    c.moveTo(0.62, -1);
    c.lineTo(0.2, -1);
    c.lineTo(-0.12, -0.2);
    c.lineTo(0.3, -0.2);
    c.closePath();
    c.moveTo(0.62, 0.3);
    c.arc(0, 0.3, 0.62, 0, Math.PI * 2);
    if (solid) return;
    // メダルの中の星を抜く
    c.moveTo(0, 0.3 - 0.36);
    for (let k = 10; k >= 0; k--) {
      const a = (k / 10) * Math.PI * 2 - Math.PI / 2,
        r = k % 2 ? 0.16 : 0.36;
      c.lineTo(Math.cos(a) * r, 0.3 + Math.sin(a) * r);
    }
    c.closePath();
  },
  // 頭文字: 丸い地に名前の1文字（文字は drawEmblem が入れる）
  initial: (c) => {
    c.beginPath();
    c.arc(0, 0, 0.95, 0, Math.PI * 2);
  },
};

/** 明るい色か（シールの台紙を生成りにするか濃い紺にするかを決める） */
function isLight(hex: string): boolean {
  const n = (i: number) => parseInt(hex.slice(i, i + 2), 16);
  return n(1) * 0.299 + n(3) * 0.587 + n(5) * 0.114 > 168;
}

/**
 * エンブレムを切り抜きシールとして描く。size は絵の一辺、ch は頭文字に使う文字。
 * 印は2色目。台紙は印の形を少し太らせた形で、印が濃い色なら生成り、明るい色なら濃い紺
 * （どの塗りの上でも印が読める）。いちばん外に、台紙と逆の色の細い線。ガレージの選ぶ札でも使う
 */
export function drawEmblem(c: Ctx, size: number, em: string, c2: string, ch = ''): void {
  const path = EMBLEMS[em];
  if (!path) return;
  const light = isLight(c2);
  const back = light ? INK : CREAM,
    line = light ? CREAM : INK;
  c.save();
  const s = size * 0.4;
  c.translate(size / 2, size / 2);
  c.scale(s, s);
  c.lineJoin = 'round';
  // 外の細い線 → 台紙 → 印
  for (const [col, wid] of [
    [line, 0.34],
    [back, 0.22],
  ] as const) {
    path(c, true);
    c.strokeStyle = c.fillStyle = col;
    c.lineWidth = wid;
    c.stroke();
    c.fill();
  }
  path(c, false);
  c.fillStyle = c2;
  c.fill('evenodd');
  if (em === 'initial') {
    // 文字は台紙の色で抜く。画素の大きさで描く（縮尺をかけたまま 1px ほどの文字を描くと、環境によって潰れる）
    c.scale(1 / s, 1 / s);
    c.fillStyle = back;
    c.font = `900 ${Math.round(s * 1.25)}px "M PLUS Rounded 1c", "Hiragino Maru Gothic ProN", sans-serif`;
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText([...ch][0] ?? '?', 0, s * 0.07);
  }
  c.restore();
}

/** 名前のうち実際にシールに描く部分だけを、絵と車体のキャッシュの鍵に使う。 */
export function emblemInitial(em: string, name: string): string {
  return em === 'initial' ? ([...name][0] ?? '?') : '';
}

/**
 * エンブレムのシール（車体の面に貼る板）。原点が中心、上（+y）向きに寝ていて、絵の上が車体の後ろ（-x）。
 * マシンは前から見ることが多い（展示台・札の絵）ので、前から見て正しい向きに読めるように貼る
 * r は大きさ（シールの一辺の半分）。name は頭文字に使う。なければ null
 */
export function emblem(em: string, c2: string, r: number, name: string): THREE.Mesh | null {
  if (!EMBLEMS[em]) return null;
  const g = new THREE.PlaneGeometry(r * 2, r * 2);
  g.rotateX(-Math.PI / 2);
  // 絵の上を車体の後ろ（-x）へ向ける（前から見て、ハートや王冠が逆さにならない）
  g.rotateY(Math.PI / 2);
  // 切り抜き（透けない所だけ描く。半透明の並べ替えに入れない）
  const material = new THREE.MeshStandardMaterial({ alphaTest: 0.5, roughness: 0.32, metalness: 0 });
  const ch = emblemInitial(em, name);
  stickers.bind(material, `${em}|${c2}|${ch}`, () => paint(128, 128, (c) => drawEmblem(c, 128, em, c2, ch)));
  const m = new THREE.Mesh(g, material);
  m.position.y = 0.45;
  return m;
}
