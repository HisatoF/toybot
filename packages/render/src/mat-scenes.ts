/** 6 枚のマットの原画。床の上に物があるように見える陰影は避け、平らな版画として描く。 */
import type { Stage } from '@toybot/types';
import {
  arc,
  checker,
  CREAM,
  crest,
  fill,
  line,
  NAVY,
  quarters,
  rect,
  star,
  stroke,
  TAU,
  ticks,
  type Canvas,
} from './mat-ink';
import { hash01 } from './tex';

export function stadium(c: Canvas): void {
  // 広いインフィールド。太い白線・チェッカー・月桂樹はトラックに寄せる。
  rect(c, 41, 50, 518, 500, 182);
  stroke(c, NAVY, 58, 0.17);
  for (const i of [-29, 0, 29]) {
    rect(c, 41 + i, 50 + i, 518 - 2 * i, 500 - 2 * i, 182 - i);
    stroke(c, CREAM, i ? 2.2 : 1.4, i ? 0.38 : 0.23, i ? [] : [13, 8]);
  }
  for (const s of [-1, 1]) {
    line(c, 300, 300 + s * 94, 300, 300 + s * 219);
    stroke(c, CREAM, 1.6, 0.18, [10, 8]);
    checker(c, 232, 292 + s * 235, 17, 8, CREAM, 0.59);
  }
  arc(c, 300, 300, 94);
  stroke(c, CREAM, 2, 0.18);
  crest(c, 300, 300, 40, CREAM);
  quarters(c, (n) => {
    arc(c, 0, 0, 80);
    fill(c, NAVY, 0.16);
    stroke(c, CREAM, 2, 0.25);
    arc(c, 0, 0, 66);
    stroke(c, CREAM, 5, 0.24);
    star(c, 32, 32, 13);
    fill(c, CREAM, 0.45);
    if (n % 2) return;
    for (const s of [-1, 1]) {
      for (let k = 0; k < 6; k++) {
        c.beginPath();
        c.ellipse(300 + s * (84 + 11 * k), 59 + k * k * 0.61, 8, 3.4, s * (k * 0.11 - 0.9), 0, TAU);
        fill(c, '#F3D18A', 0.61);
      }
    }
  });
}

function flower(c: Canvas, x: number, y: number, r: number, ink: string): void {
  c.beginPath();
  for (let j = 0; j < 6; j++) {
    const a = (j * TAU) / 6;
    c.moveTo(x, y);
    c.ellipse(x + Math.cos(a) * r * 0.59, y + Math.sin(a) * r * 0.59, r * 0.47, r * 0.3, a, 0, TAU);
  }
  fill(c, ink, 0.45);
  arc(c, x, y, r * 0.3);
  fill(c, '#C0814A', 0.62);
}

export function garden(c: Canvas): void {
  // 菱形に刈り込んだ芝。外周を中心より一段濃くする。
  rect(c, 40, 40, 520, 520, 118);
  stroke(c, '#23543B', 80, 0.22);
  c.save();
  c.translate(300, 300);
  c.rotate(TAU / 8);
  for (let x = -480; x <= 480; x += 120) {
    rect(c, x, -470, 60, 940);
    fill(c, CREAM, 0.054);
    rect(c, -470, x, 940, 60);
    fill(c, NAVY, 0.054);
  }
  c.restore();
  // 四つ葉形の小道は四隅の花壇をつないで一周する。中央を横切る線は引かない。
  quarters(c, () => {
    c.beginPath();
    c.moveTo(300, 209);
    c.bezierCurveTo(225, 209, 251, 99, 170, 99);
    c.bezierCurveTo(131, 99, 99, 131, 99, 170);
    c.bezierCurveTo(99, 251, 209, 225, 209, 300);
    stroke(c, '#215C48', 49, 0.41);
    stroke(c, '#BCD18A', 45, 0.42);
    stroke(c, '#E9D49B', 35, 0.28);
    stroke(c, CREAM, 2.6, 0.24, [3, 11]);
    arc(c, 12, 12, 80);
    fill(c, '#427A54', 0.82);
    stroke(c, '#DAE6B7', 4, 0.39);
    for (const [x, y, r] of [
      [24, 27, 16],
      [59, 29, 10],
      [32, 62, 9],
      [82, 72, 7],
    ])
      flower(c, x, y, r, CREAM);
    for (let j = 0; j < 7; j++) {
      const a = j * 1.1;
      c.beginPath();
      c.ellipse(39 + j * 12, 31 + j * 4.3, 13, 4, a, 0, TAU);
      fill(c, '#C9D88C', 0.32);
    }
    for (let n = 0; n < 8; n++) {
      const x = 120 + n * 49,
        y = 20 + hash01(n * 3.1) * 39;
      flower(c, x, y, n % 2 ? 6 : 9, n % 3 ? '#FFF7D7' : '#F7D1DB');
    }
  });
}

/** 接して並ぶ鉛筆の両脇だけに定規の目盛りを刷る。通れる隙間には延ばさない。 */
function rulers(c: Canvas, stage: Stage): void {
  stage.obs.forEach(([x, y, r], i) => {
    if (stage.props?.[i] !== 'pencil') return;
    for (let j = i + 1; j < stage.obs.length; j++) {
      if (stage.props[j] !== 'pencil') continue;
      const [u, v, s] = stage.obs[j];
      const len = Math.hypot(u - x, v - y);
      if (len > r + s || len === 0) continue;
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(v - y, u - x));
      for (const side of [-1, 1]) {
        const edge = side * (Math.max(r, s) + 5);
        line(c, 0, edge, len, edge);
        stroke(c, CREAM, 1.7, 0.36);
        for (let k = 0; k <= 5; k++) {
          const at = (k * len) / 5;
          line(c, at, edge, at, edge + side * (k % 5 ? 4 : 9));
          stroke(c, CREAM, 1.4, 0.32);
        }
      }
      c.restore();
    }
  });
}

export function sketchbook(c: Canvas, stage: Stage): void {
  // 方眼のスケッチブック。外周の色鉛筆の筆跡と、小さな紙飛行機。
  for (let i = 0; i <= 600; i += 20) {
    c.beginPath();
    c.moveTo(0, i);
    c.lineTo(600, i);
    c.moveTo(i, 0);
    c.lineTo(i, 600);
    stroke(c, CREAM, i % 100 ? 0.8 : 1.3, i % 100 ? 0.075 : 0.13);
  }
  rulers(c, stage);
  for (const s of [-1, 1]) {
    c.save();
    if (s < 0) {
      c.translate(600, 600);
      c.rotate(Math.PI);
    }
    for (let j = 0; j < 4; j++) {
      const y = 23 + j * 9;
      c.beginPath();
      c.moveTo(-10, y + 110);
      c.bezierCurveTo(93, y - 78, 168, y + 94, 315, y + 22);
      c.bezierCurveTo(457, y - 50, 530, y + 73, 614, y + 10);
      stroke(c, ['#F58888', '#EFC582', '#A5D896', '#D0A4D7'][j], 6, 0.47);
    }
    c.beginPath();
    c.moveTo(300, 105);
    c.bezierCurveTo(340, 119, 393, 65, 417, 100);
    c.bezierCurveTo(450, 151, 354, 126, 406, 98);
    c.lineTo(484, 64);
    stroke(c, CREAM, 1.6, 0.47, [5, 4]);
    c.beginPath();
    c.moveTo(478, 55);
    c.lineTo(539, 46);
    c.lineTo(504, 85);
    c.lineTo(496, 67);
    c.closePath();
    fill(c, CREAM, 0.37);
    stroke(c, CREAM, 1.8, 0.68);
    line(c, 496, 67, 538, 47);
    stroke(c, NAVY, 2, 0.47);
    c.restore();
  }
  for (const [x, y, r] of [
    [48, 180, 11],
    [33, 158, 5],
    [563, 442, 6],
    [331, 523, 8],
    [553, 420, 12],
    [269, 77, 8],
  ]) {
    star(c, x, y, r);
    stroke(c, CREAM, 1.4, 0.34);
  }
}

function cog(c: Canvas, x: number, y: number, r: number): void {
  c.beginPath();
  for (let k = 0; k < 24; k++) {
    const a = (k * TAU) / 24,
      s = k % 2 ? r : r * 0.83;
    for (const d of [-0.084, 0.084]) c.lineTo(x + Math.cos(a + d) * s, y + Math.sin(a + d) * s);
  }
  c.closePath();
  stroke(c, CREAM, 2, 0.25);
  arc(c, x, y, r * 0.44);
  stroke(c, CREAM, 4, 0.23);
  ticks(c, x, y, r * 0.53, 8, r * 0.15);
  stroke(c, CREAM, 1.8, 0.3);
}

export function works(c: Canvas, stage: Stage): void {
  // 組み立て台のパネル。照明が斜めに反射する縁と埋め込みのリベット。
  for (let x = 0; x < 600; x += 120)
    for (let y = 0; y < 600; y += 120) {
      rect(c, x + 1, y + 2, 118, 117, 7);
      stroke(c, '#D0E7F9', 1.7, 0.16);
      rect(c, x + 1, y + 1, 118, 117, 7);
      stroke(c, NAVY, 1.8, 0.36);
      for (const dx of [10, 110]) {
        arc(c, x + dx, y + 11, 2.7);
        fill(c, CREAM, 0.18);
        arc(c, x + dx, y + 10, 2.6);
        fill(c, NAVY, 0.43);
      }
    }
  quarters(c, () => {
    cog(c, 60, 60, 33);
  });
  for (const y of [63, 537]) {
    for (const x of [152, 410]) {
      rect(c, x, y - 11, 38, 22, 4);
      fill(c, NAVY, 0.32);
      for (let i = 0; i < 5; i++) {
        line(c, x + 7 + i * 6, y - 6, x + 7 + i * 6, y + 6);
        stroke(c, NAVY, 2.8, 0.62);
      }
    }
  }
  // ベルト上の動く山形が主役。塗装のしまは両端の留め具のそばにだけ残す。
  for (const [x, y, w, h, vx, vy] of stage.belts ?? []) {
    const along = Math.abs(vx) >= Math.abs(vy);
    const length = along ? w : h,
      width = along ? h : w;
    c.save();
    c.translate(x + w / 2, y + h / 2);
    c.rotate(Math.atan2(vy, vx));
    rect(c, -length / 2 - 10, -width / 2 - 9, length + 20, width + 18, 7);
    fill(c, NAVY, 0.86);
    stroke(c, '#ABCDDC', 1.8, 0.4);
    for (const side of [-1, 1]) {
      const rail = side * (width / 2 + 5);
      for (const end of [-1, 1]) {
        for (let k = 1; k <= 4 && k * 12 < length / 2 - 5; k++) {
          const at = end * (length / 2 - k * 12);
          line(c, at - 3, rail - 3, at + 3, rail + 3);
          stroke(c, '#E6B76E', 5, 0.72);
        }
      }
    }
    c.restore();
  }
}

export function observatory(c: Canvas, stage: Stage): void {
  // 星図の中央は細い軌道だけ。金の箔はふちと星座に集める。
  const gold = '#FFDC9A';
  for (const r of [142, 152, 244, 259]) {
    arc(c, 300, 300, r);
    stroke(c, gold, r === 142 ? 2 : 1.2, r < 200 ? 0.15 : 0.3);
  }
  ticks(c, 300, 300, 247, 144, 9);
  stroke(c, gold, 1.4, 0.42);
  for (let j = 0; j < 12; j++) {
    const a = (j * TAU) / 12;
    const x = 300 + Math.cos(a) * 147,
      y = 300 + Math.sin(a) * 147;
    star(c, x, y, j % 3 ? 5 : 8);
    fill(c, gold, 0.29);
  }
  quarters(c, () => {
    arc(c, 0, 0, 100);
    stroke(c, gold, 2, 0.39);
    arc(c, 0, 0, 95);
    stroke(c, gold, 1.2, 0.37);
    arc(c, 43, 43, 20);
    fill(c, gold, 0.49);
    arc(c, 50, 37, 18);
    fill(c, '#554D75');
    star(c, 54, 34, 7);
    fill(c, gold, 0.7);
    c.beginPath();
    c.moveTo(115, 76);
    c.lineTo(160, 54);
    c.lineTo(173, 93);
    c.lineTo(139, 113);
    c.lineTo(115, 76);
    stroke(c, gold, 1, 0.29);
    for (const [x, y] of [
      [115, 76],
      [160, 54],
      [173, 93],
      [139, 113],
    ]) {
      star(c, x, y, 6);
      fill(c, gold, 0.58);
    }
  });
  for (let k = 0; k < 120; k++) {
    const x = hash01(k + 17) * 590 + 5,
      y = hash01(k * 3.23) * 590 + 5;
    star(c, x, y, k % 7 ? 1.4 : 4.2);
    fill(c, CREAM, 0.22 + 0.3 * hash01(k + 7));
  }
  // 柵のある辺は二重線。開いている辺は落下する側へ濃くなり、実際のふちの幅で終わる。
  const rim = stage.fall;
  if (!rim) return;
  quarters(c, (n) => {
    const side = (['top', 'right', 'bottom', 'left'] as const)[n];
    if (stage.rails?.includes(side)) {
      for (const y of [10, 16]) {
        line(c, rim, y, 600 - rim, y);
        stroke(c, '#E2DCF9', 2.7, 0.76);
      }
      return;
    }
    const edge = c.createLinearGradient(0, 0, 0, rim);
    edge.addColorStop(0, 'rgba(191,85,74,.88)');
    edge.addColorStop(1, 'rgba(165,78,100,.15)');
    c.globalAlpha = 1;
    c.fillStyle = edge;
    c.fillRect(0, 0, 600, rim);
    line(c, 0, rim, 600, rim);
    stroke(c, gold, 1.8, 0.54, [9, 6]);
    for (let x = 20; x < 600; x += 40) {
      c.beginPath();
      c.moveTo(x - 10, rim * 0.48);
      c.lineTo(x, rim * 0.18);
      c.lineTo(x + 10, rim * 0.48);
      c.closePath();
      fill(c, gold, 0.89);
    }
  });
}

export function village(c: Canvas): void {
  // 十字路のロータリーと四つの小さな町区。車と積み木の跡地にも道路や芝が続く。
  const road = '#5A6A7D',
    curb = '#C1AC8A';
  c.beginPath();
  c.rect(0, 257, 600, 86);
  c.rect(257, 0, 86, 600);
  fill(c, road);
  arc(c, 300, 300, 80);
  fill(c, road);
  quarters(c, () => {
    rect(c, 10, 10, 230, 230, 22);
    fill(c, curb);
    rect(c, 14, 14, 222, 222, 20);
    fill(c, '#739664');
    rect(c, 17, 17, 216, 216, 18);
    stroke(c, CREAM, 1, 0.4, [2, 5]);
    // 街路から庭へ続く煉瓦の散歩道。積み木が崩れても下には町の絵が残る。
    c.beginPath();
    c.moveTo(79, 257);
    c.lineTo(79, 202);
    c.bezierCurveTo(79, 148, 148, 148, 148, 96);
    c.bezierCurveTo(148, 53, 197, 53, 257, 53);
    stroke(c, '#537B58', 32, 0.6);
    stroke(c, '#D3BC91', 26, 0.78);
    stroke(c, '#AF8865', 23, 0.55, [2, 10]);
    rect(c, 23, 23, 91, 80, 12);
    fill(c, '#648E60');
    for (let j = 0; j < 3; j++) {
      line(c, 31, 37 + j * 26, 106, 37 + j * 26);
      stroke(c, '#A7C981', 12, 0.64);
    }
    for (let j = 0; j < 5; j++) flower(c, 31 + j * 19, 119, 6, CREAM);
    for (let j = 0; j < 9; j++) {
      rect(c, 250, 13 + j * 24, 4, 16, 1);
      fill(c, j % 2 ? '#A37054' : CREAM, 0.76);
    }
    line(c, 300, 8, 300, 178);
    stroke(c, CREAM, 2, 0.41, [13, 10]);
    for (let j = 0; j < 7; j++) {
      rect(c, 267 + j * 10, 181, 6, 12, 1);
      fill(c, CREAM, 0.49);
    }
  });
  arc(c, 300, 300, 50);
  fill(c, curb);
  stroke(c, CREAM, 2.5, 0.48);
  arc(c, 300, 300, 43);
  fill(c, '#7F9D65');
  arc(c, 300, 300, 63);
  stroke(c, CREAM, 2, 0.42, [12, 10]);
}
