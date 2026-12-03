/**
 * プレイマットの印刷（ステージごとの柄）。子ども部屋の遊び用マットらしく、布の地に淡い柄を刷る。
 *
 * 決まりごと:
 * - 柄は地の色に近い濃さで刷る（試合の印＝陣営の輪・爆発の範囲・動きの向きより目立たせない）
 * - 「Gambit」にちなんで地は盤の市松。スタート位置は陣営の色（A=左・B=右、ADR-055 の色のまま）
 * - 柵と障害物のきわは少し暗く刷って、置いてある感じを出す（影の計算を足さずに済ませる）
 * - エンジンの座標（0〜600、x 右・y 下）のまま描く。マットは場より 20 ずつ広い
 */
import type * as THREE from 'three';
import { debugView } from './fall';
import type { Stage } from '@toybot/types';
import { hash01, paint } from './tex';

/** ステージごとの色。mat=地、deep=縁、print=刷りの線、garden=庭（芝・白い柵・植え込み） */
export interface Theme {
  mat: string;
  deep: string;
  print: string;
  garden: boolean;
}
export const THEMES: Record<string, Theme> = {
  open: { mat: '#4E9E7E', deep: '#3B7F65', print: '#F4EEDC', garden: false },
  blocks: { mat: '#6FAE5C', deep: '#588F49', print: '#E9F2D8', garden: true },
  corridor: { mat: '#4F7FB8', deep: '#3E6696', print: '#EEF2FA', garden: false },
  factory: { mat: '#8C939E', deep: '#6F7682', print: '#F4EEDC', garden: false },
  // 机のはし: 段ボール箱のふた（柵がなく、ふちに帯が刷ってある）
  desk: { mat: '#C9A778', deep: '#A9865A', print: '#FFF6E2', garden: false },
  // 積み木の町: 道路と区画の町のマット（地は歩道の色、ADR-181）
  town: { mat: '#E4DCCB', deep: '#BDB29B', print: '#FFFFFF', garden: false },
};

/** 場の大きさ・マットの余白・絵の細かさ（1 単位あたりの画素） */
const A = 600,
  PAD = 20,
  PX = 2048,
  S = PX / (A + PAD * 2);
const SIDE = ['#4FD1C5', '#FF7A6B'];
type Ctx = CanvasRenderingContext2D;

/** 布のざらつき（小さな絵をくり返して敷く） */
function weave(c: Ctx): void {
  const el = document.createElement('canvas');
  el.width = el.height = 128;
  const n = el.getContext('2d')!;
  for (let k = 0; k < 2600; k++) {
    const light = hash01(k * 1.3) > 0.5;
    n.fillStyle = light ? `rgba(255,255,255,${hash01(k * 2.1) * 0.1})` : `rgba(0,0,0,${hash01(k * 3.7) * 0.1})`;
    n.fillRect(Math.floor(hash01(k * 5.9) * 128), Math.floor(hash01(k * 7.3) * 128), 1 + (k % 3), 1);
  }
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.fillStyle = c.createPattern(el, 'repeat')!;
  c.fillRect(0, 0, PX, PX);
  c.restore();
}

/** いなずまの印（タイトルのコインと同じ形）。cx, cy を中心に大きさ s */
function bolt(c: Ctx, cx: number, cy: number, s: number): void {
  const p = [
    [0.15, -1],
    [-0.55, 0.12],
    [-0.05, 0.12],
    [-0.2, 1],
    [0.55, -0.2],
    [0.05, -0.2],
  ];
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(cx + x * s, cy + y * s) : c.moveTo(cx + x * s, cy + y * s)));
  c.closePath();
  c.fill();
}

/** スタート位置: 陣営の色の丸い台と、真ん中へ向く山形 */
function startPad(c: Ctx, x: number, side: number, print: string): void {
  const y = A / 2,
    dir = side ? -1 : 1;
  c.fillStyle = SIDE[side];
  c.globalAlpha = 0.3;
  c.beginPath();
  c.arc(x, y, 34, 0, Math.PI * 2);
  c.fill();
  c.globalAlpha = 0.6;
  c.strokeStyle = print;
  c.lineWidth = 2.2;
  c.beginPath();
  c.arc(x, y, 34, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([5, 5]);
  c.beginPath();
  c.arc(x, y, 42, 0, Math.PI * 2);
  c.stroke();
  c.setLineDash([]);
  c.lineWidth = 3.4;
  c.lineJoin = 'round';
  for (let k = 0; k < 2; k++) {
    const px = x + dir * (54 + k * 12);
    c.globalAlpha = 0.5 - k * 0.18;
    c.beginPath();
    c.moveTo(px - dir * 6, y - 9);
    c.lineTo(px + dir * 3, y);
    c.lineTo(px - dir * 6, y + 9);
    c.stroke();
  }
  c.globalAlpha = 1;
}

/** 歯車の印（工場の四隅） */
function gear(c: Ctx, cx: number, cy: number, r: number): void {
  c.beginPath();
  for (let k = 0; k < 16; k++) {
    const a = (k / 16) * Math.PI * 2,
      rr = k % 2 ? r : r * 0.78;
    for (const da of [-0.1, 0.1]) c.lineTo(cx + Math.cos(a + da) * rr, cy + Math.sin(a + da) * rr);
  }
  c.closePath();
  c.stroke();
  c.beginPath();
  c.arc(cx, cy, r * 0.36, 0, Math.PI * 2);
  c.stroke();
}

/** ステージごとの柄 */
function motif(c: Ctx, key: string, stage: Stage, th: Theme): void {
  c.strokeStyle = c.fillStyle = th.print;
  c.lineCap = 'round';
  if (key === 'blocks') {
    // 庭: 真ん中の植え込みを囲む飛び石と、芝に散るクローバー
    c.globalAlpha = 0.2;
    for (let k = 0; k < 12; k++) {
      const a = (k / 12) * Math.PI * 2 + 0.26;
      c.beginPath();
      c.ellipse(300 + Math.cos(a) * 96, 300 + Math.sin(a) * 96, 13, 9.5, a + 1.57, 0, Math.PI * 2);
      c.fill();
    }
    c.globalAlpha = 0.16;
    for (let k = 0; k < 40; k++) {
      const x = 30 + hash01(k * 3.1) * 540,
        y = 30 + hash01(k * 5.3) * 540;
      for (let q = 0; q < 3; q++) {
        const a = q * 2.09 + k;
        c.beginPath();
        c.arc(x + Math.cos(a) * 3, y + Math.sin(a) * 3, 2.6, 0, Math.PI * 2);
        c.fill();
      }
    }
  } else if (key === 'corridor') {
    // 通路: 真ん中の破線と、外の2本の道の矢印（レース場のマット）
    c.globalAlpha = 0.34;
    c.lineWidth = 3;
    c.setLineDash([22, 16]);
    c.beginPath();
    c.moveTo(160, 300);
    c.lineTo(440, 300);
    c.stroke();
    c.setLineDash([]);
    c.lineWidth = 4;
    c.lineJoin = 'round';
    for (const [y, dir] of [
      [95, 1],
      [505, -1],
    ])
      for (let x = 120; x <= 480; x += 72) {
        c.beginPath();
        c.moveTo(x - dir * 9, y - 13);
        c.lineTo(x + dir * 5, y);
        c.lineTo(x - dir * 9, y + 13);
        c.stroke();
      }
  } else if (key === 'factory') {
    // 工場: ベルトを囲む黄と黒のしま、マス目の交点の鋲、四隅の歯車
    for (const [x, y, w, h] of stage.belts ?? []) {
      c.save();
      c.beginPath();
      c.rect(x - 9, y - 9, w + 18, h + 18);
      c.rect(x - 1, y - 1, w + 2, h + 2);
      c.clip('evenodd');
      c.globalAlpha = 0.62;
      c.fillStyle = '#2E323C';
      c.fillRect(x - 9, y - 9, w + 18, h + 18);
      c.fillStyle = '#F2B632';
      for (let q = -h - 20; q < w + 30; q += 22) {
        c.beginPath();
        c.moveTo(x - 9 + q, y - 9);
        c.lineTo(x - 9 + q + 11, y - 9);
        c.lineTo(x - 9 + q + 11 + h + 18, y + h + 9);
        c.lineTo(x - 9 + q + h + 18, y + h + 9);
        c.closePath();
        c.fill();
      }
      c.restore();
    }
    for (let x = 60; x < A; x += 60)
      for (let y = 60; y < A; y += 60) {
        c.globalAlpha = 0.24;
        c.fillStyle = '#2E323C';
        c.beginPath();
        c.arc(x, y, 3.2, 0, Math.PI * 2);
        c.fill();
        c.globalAlpha = 0.4;
        c.fillStyle = '#FFFFFF';
        c.beginPath();
        c.arc(x - 0.9, y - 0.9, 1.1, 0, Math.PI * 2);
        c.fill();
      }
    c.globalAlpha = 0.24;
    c.strokeStyle = th.print;
    c.lineWidth = 3;
    for (const [x, y] of [
      [56, 56],
      [544, 56],
      [56, 544],
      [544, 544],
    ])
      gear(c, x, y, 30);
  } else if (key === 'town') {
    // 町: 子ども部屋の道路マット。地は歩道、十字の道路（アスファルト・白い破線・横断歩道）と、
    // 四つの区画（芝生の敷地、歩道のふち）。区画に積み木の家、道路にミニカーを置く（ADR-181）
    const W = 84;
    c.globalAlpha = 1;
    c.fillStyle = '#8DBE6E';
    for (const [x0, y0] of [
      [18, 18],
      [300 + W / 2 + 18, 18],
      [18, 300 + W / 2 + 18],
      [300 + W / 2 + 18, 300 + W / 2 + 18],
    ]) {
      c.beginPath();
      c.roundRect(x0, y0, 300 - W / 2 - 36, 300 - W / 2 - 36, 18);
      c.fill();
    }
    // 芝の上の植え込み（小さな丸の木）
    c.fillStyle = '#6FA455';
    for (let k = 0; k < 24; k++) {
      const x = 30 + hash01(k * 2.7) * 540,
        y = 30 + hash01(k * 4.9) * 540;
      if (Math.abs(x - 300) < W / 2 + 30 || Math.abs(y - 300) < W / 2 + 30) continue;
      c.beginPath();
      c.arc(x, y, 7, 0, Math.PI * 2);
      c.fill();
    }
    c.fillStyle = '#5E6573';
    c.fillRect(-20, 300 - W / 2, A + 40, W);
    c.fillRect(300 - W / 2, -20, W, A + 40);
    c.fillStyle = '#F4F1EA';
    c.lineWidth = 3;
    c.strokeStyle = '#F4F1EA';
    c.setLineDash([20, 16]);
    c.beginPath();
    c.moveTo(0, 300);
    c.lineTo(300 - W / 2 - 34, 300);
    c.moveTo(300 + W / 2 + 34, 300);
    c.lineTo(A, 300);
    c.moveTo(300, 0);
    c.lineTo(300, 300 - W / 2 - 34);
    c.moveTo(300, 300 + W / 2 + 34);
    c.lineTo(300, A);
    c.stroke();
    c.setLineDash([]);
    // 横断歩道（交差点の四方）
    for (const s of [-1, 1])
      for (let q = -3; q <= 3; q++) {
        c.fillRect(300 + s * (W / 2 + 16) - 7, 300 + q * 11 - 4, 14, 7);
        c.fillRect(300 + q * 11 - 4, 300 + s * (W / 2 + 16) - 7, 7, 14);
      }
  } else {
    // 広場: 競技場の線（真ん中の破線と、スタート位置を囲む弧、四隅の弧）
    c.globalAlpha = 0.3;
    c.lineWidth = 2.6;
    c.setLineDash([16, 14]);
    c.beginPath();
    c.moveTo(300, 12);
    c.lineTo(300, 588);
    c.stroke();
    c.setLineDash([]);
    for (const [x, a0] of [
      [0, -Math.PI / 2],
      [A, Math.PI / 2],
    ]) {
      c.beginPath();
      c.arc(x, 300, 190, a0, a0 + Math.PI);
      c.stroke();
    }
    for (const [x, y, a0] of [
      [0, 0, 0],
      [A, 0, Math.PI / 2],
      [A, A, Math.PI],
      [0, A, -Math.PI / 2],
    ]) {
      c.beginPath();
      c.arc(x, y, 34, a0, a0 + Math.PI / 2);
      c.stroke();
    }
  }
  c.globalAlpha = 1;
}

/**
 * ステージの柄を刷ったマットの絵（上が奥、エンジンの座標の向きのまま）。
 * 絵が大きい（2048 四方）ので、ここでは覚えない。覚えるのと捨てるのは arena.ts のひな形が受け持つ
 */
/** ふちの帯（デバッグ用の表示）: 端から幅 w の帯を、濃い地にななめのしま。内側の線は太く */
function rimBand(c: Ctx, w: number, th: Theme): void {
  c.save();
  // 帯の形（場の四角から、内側の四角をくり抜く）
  c.beginPath();
  c.rect(0, 0, A, A);
  c.rect(w, w, A - w * 2, A - w * 2);
  c.clip('evenodd');
  c.fillStyle = th.deep;
  c.globalAlpha = 0.55;
  c.fillRect(0, 0, A, A);
  c.strokeStyle = th.print;
  c.globalAlpha = 0.5;
  c.lineWidth = 9;
  for (let k = -A; k < A * 2; k += 30) {
    c.beginPath();
    c.moveTo(k, 0);
    c.lineTo(k + A, A);
    c.stroke();
  }
  c.restore();
  c.strokeStyle = th.print;
  c.globalAlpha = 0.85;
  c.lineWidth = 3;
  c.strokeRect(w, w, A - w * 2, A - w * 2);
  c.globalAlpha = 1;
}

export function matTex(key: string, stage: Stage): THREE.Texture {
  const th = THEMES[key] ?? THEMES.open;
  const tex = paint(PX, PX, (c) => {
    c.scale(S, S);
    c.translate(PAD, PAD);
    c.fillStyle = th.mat;
    c.fillRect(-PAD, -PAD, A + PAD * 2, A + PAD * 2);
    // 地: 庭は芝刈りのしま、ほかは盤の市松（地の色に近い濃さ）
    c.fillStyle = '#FFFFFF';
    c.globalAlpha = th.garden ? 0.075 : 0.05;
    for (let i = 0; i < 10; i++)
      for (let j = 0; j < 10; j++) if (th.garden ? i % 2 === 0 : (i + j) % 2 === 0) c.fillRect(i * 60, j * 60, 60, 60);
    c.globalAlpha = 1;
    // 真ん中を明るく、四隅を暗く（部屋の明かりの下の場）
    const pool = c.createRadialGradient(300, 300, 40, 300, 300, 440);
    pool.addColorStop(0, 'rgba(255,250,225,0.2)');
    pool.addColorStop(0.55, 'rgba(255,250,225,0.04)');
    pool.addColorStop(1, 'rgba(20,30,40,0.2)');
    c.fillStyle = pool;
    c.fillRect(-PAD, -PAD, A + PAD * 2, A + PAD * 2);

    motif(c, key, stage, th);
    const half = A / 2;
    // 真ん中の円といなずまの印（真ん中に障害物があるステージでは刷らない）
    if (!stage.obs.some(([x, y, r]) => Math.hypot(x - half, y - half) < r + 60)) {
      c.strokeStyle = c.fillStyle = th.print;
      c.globalAlpha = 0.42;
      c.lineWidth = 3;
      c.beginPath();
      c.arc(half, half, 56, 0, Math.PI * 2);
      c.stroke();
      c.globalAlpha = 0.16;
      c.beginPath();
      c.arc(half, half, 47, 0, Math.PI * 2);
      c.fill();
      c.globalAlpha = 0.46;
      bolt(c, half, half, 30);
      c.globalAlpha = 1;
    }
    startPad(c, 110, 0, th.print);
    startPad(c, 490, 1, th.print);

    // 障害物のきわの陰
    for (const [x, y, r] of stage.obs) {
      const g = c.createRadialGradient(x, y, r * 0.9, x, y, r + 16);
      g.addColorStop(0, 'rgba(10,20,25,0.34)');
      g.addColorStop(1, 'rgba(10,20,25,0)');
      c.fillStyle = g;
      c.fillRect(x - r - 18, y - r - 18, (r + 18) * 2, (r + 18) * 2);
    }
    // ふち（場外のあるステージ。マシンが自分からは入らない帯）は、デバッグ用の表示のときだけ、ななめのしまで描く
    if (stage.fall && debugView.rim) rimBand(c, stage.fall, th);
    // 柵のきわの陰（四辺）。柵のないステージでは刷らない
    for (let side = 0; side < (stage.fall ? 0 : 4); side++) {
      const hz = side < 2;
      const g = hz
        ? c.createLinearGradient(0, side ? A : 0, 0, side ? A - 16 : 16)
        : c.createLinearGradient(side === 2 ? 0 : A, 0, side === 2 ? 16 : A - 16, 0);
      g.addColorStop(0, 'rgba(10,20,25,0.26)');
      g.addColorStop(1, 'rgba(10,20,25,0)');
      c.fillStyle = g;
      if (hz) c.fillRect(0, side ? A - 16 : 0, A, 16);
      else c.fillRect(side === 2 ? 0 : A - 16, 0, 16, A);
    }
    // 縁: 濃い色の帯と、縫い目
    c.fillStyle = th.deep;
    c.fillRect(-PAD, -PAD, A + PAD * 2, PAD - 2);
    c.fillRect(-PAD, A + 2, A + PAD * 2, PAD - 2);
    c.fillRect(-PAD, -PAD, PAD - 2, A + PAD * 2);
    c.fillRect(A + 2, -PAD, PAD - 2, A + PAD * 2);
    c.strokeStyle = th.print;
    c.globalAlpha = 0.55;
    c.lineWidth = 1.6;
    c.setLineDash([7, 5]);
    c.strokeRect(-PAD + 6, -PAD + 6, A + PAD * 2 - 12, A + PAD * 2 - 12);
    c.setLineDash([]);
    c.globalAlpha = 1;
    weave(c);
  });
  tex.anisotropy = 8;
  return tex;
}
