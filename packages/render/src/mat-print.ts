/**
 * マットの印刷。場は 600 四方、側面を 1 だけ残した印刷面には 19 ずつの余白を取る。
 * 色と絵柄は同じ表で選ぶ。模様はマシンの輪・爆発の印より淡い濃さで刷る。
 */
import type * as THREE from 'three';
import { startPads, type Stage } from '@toybot/types';
import { debugView } from './fall';
import { ARENA as A, SIDE } from './look';
import { arc, fill, rect, stroke, TAU, CREAM, type Canvas as Ctx } from './mat-ink';
import { stadium, garden, sketchbook, works, observatory, village } from './mat-scenes';
import { hash01, paint } from './tex';

export interface Theme {
  mat: string;
  deep: string;
  print: string;
  draw: (c: Ctx, stage: Stage) => void;
}
export const THEMES: Record<string, Theme> = {
  open: { mat: '#387C69', deep: '#203D47', print: CREAM, draw: stadium },
  blocks: { mat: '#609353', deep: '#325C47', print: '#F5F3C9', draw: garden },
  corridor: { mat: '#405D91', deep: '#2D385C', print: '#EBEDFF', draw: sketchbook },
  factory: { mat: '#516880', deep: '#253548', print: '#EAF1F5', draw: works },
  desk: { mat: '#544D77', deep: '#322C4E', print: '#FFDC9A', draw: observatory },
  town: { mat: '#D6CBAB', deep: '#605A52', print: CREAM, draw: village },
};

const PAD = 19,
  PX = 2048;
export const PRINT_SIZE = A + 2 * PAD;

// 糸の重なりと、かすれた印刷の粒。小さいタイルだけを描き、各マットの版に写し取る。
let thread: HTMLCanvasElement | undefined;
function weave(c: Ctx): void {
  if (!thread) {
    thread = document.createElement('canvas');
    const n = 128;
    thread.width = thread.height = n;
    const g = thread.getContext('2d')!;
    const img = g.createImageData(n, n);
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const i = (x + y * n) * 4;
        const fibre = (x % 4 === 0 ? -0.26 : x % 4 === 1 ? 0.16 : 0) + (y % 4 === 0 ? 0.24 : y % 4 === 3 ? -0.2 : 0);
        const v = hash01(i + 61) - 0.5 + fibre;
        img.data.fill(v > 0 ? 255 : 0, i, i + 3);
        img.data[i + 3] = Math.abs(v) * 29;
      }
    g.putImageData(img, 0, 0);
  }
  c.save();
  c.resetTransform();
  c.fillStyle = c.createPattern(thread, 'repeat')!;
  c.globalAlpha = 1;
  c.fillRect(0, 0, PX, PX);
  c.restore();
}

/** 走り出した後に残る薄い縫い目。方向を示す矢印は機体側だけに置く。 */
function startPad(c: Ctx, x: number, y: number, side: number, print: string): void {
  c.save();
  c.translate(x, y);
  arc(c, 0, 0, 34);
  fill(c, SIDE[side], 0.075);
  stroke(c, print, 1.4, 0.22, [4, 4]);
  c.restore();
}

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

/** 側面の縫い目、周辺光の陰と織り目を重ねる。動いたり壊れたりする物の影はここに刷らない。 */
function finish(c: Ctx, th: Theme, stage: Stage): void {
  const pool = c.createRadialGradient(298, 280, 30, 300, 300, 416);
  pool.addColorStop(0, 'rgba(255,238,193,0.11)');
  pool.addColorStop(0.51, 'rgba(253,246,231,0.015)');
  pool.addColorStop(1, 'rgba(11,22,43,0.28)');
  c.fillStyle = pool;
  c.globalAlpha = 1;
  c.fillRect(0, 0, A, A);
  if (stage.fall && debugView.rim) rimBand(c, stage.fall, th);
  for (let side = 0; side < 4; side++) {
    c.save();
    c.translate(300, 300);
    c.rotate((side * TAU) / 4);
    c.translate(-300, -300);
    const shadow = c.createLinearGradient(0, 0, 0, 18);
    shadow.addColorStop(0, stage.fall ? 'rgba(23,17,38,.16)' : 'rgba(22,18,37,.34)');
    shadow.addColorStop(0.45, 'rgba(24,20,35,.07)');
    shadow.addColorStop(1, 'rgba(24,20,35,0)');
    c.globalAlpha = 1;
    c.fillStyle = shadow;
    c.fillRect(0, 0, A, 18);
    c.restore();
  }
  rect(c, -13, -13, A + 26, A + 26, 5);
  stroke(c, th.print, 1.3, 0.62, [5, 3]);
  rect(c, 4, 4, A - 8, A - 8, 7);
  stroke(c, th.print, 1.6, 0.5);
  weave(c);
}

/** ひな形ごとに生成・解放する 2048 四方の印刷面。 */
export function matTex(key: string, stage: Stage, team = false): THREE.Texture {
  const th = THEMES[key] ?? THEMES.open;
  const texture = paint(PX, PX, (c) => {
    c.scale(PX / PRINT_SIZE, PX / PRINT_SIZE);
    c.translate(PAD, PAD);
    c.lineJoin = 'round';
    rect(c, -PAD, -PAD, PRINT_SIZE, PRINT_SIZE);
    fill(c, th.deep);
    c.save();
    rect(c, 0, 0, A, A, 5);
    c.clip();
    fill(c, th.mat);
    if (th.draw === stadium || th.draw === observatory) {
      c.beginPath();
      for (let i = 0; i < 10; i++) for (let j = i % 2; j < 10; j += 2) c.rect(i * 60, j * 60, 60, 60);
      fill(c, CREAM, 0.042);
    }
    th.draw(c, stage);
    c.restore();
    startPads(team).forEach(({ x, y }, i) => startPad(c, x, y, i & 1, th.print));
    finish(c, th, stage);
  });
  texture.anisotropy = 8;
  return texture;
}
