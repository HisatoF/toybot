/** マットの版下に使う基本図形。寸法は対戦場の座標。絵を作るときだけ呼ぶ。 */
export type Canvas = CanvasRenderingContext2D;
export const TAU = Math.PI * 2;
export const CREAM = '#FFF3D7';
export const NAVY = '#18283E';

export function stroke(c: Canvas, ink: string, width: number, alpha: number, dash: number[] = []): void {
  c.strokeStyle = ink;
  c.globalAlpha = alpha;
  c.lineWidth = width;
  c.setLineDash(dash);
  c.stroke();
}

export function fill(c: Canvas, ink: string, alpha = 1): void {
  c.fillStyle = ink;
  c.globalAlpha = alpha;
  c.fill();
}

export function line(c: Canvas, x: number, y: number, xx: number, yy: number): void {
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(xx, yy);
}

export function rect(c: Canvas, x: number, y: number, w: number, h: number, r = 0): void {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
}

export function arc(c: Canvas, x: number, y: number, r: number, a = 0, b = TAU): void {
  c.beginPath();
  c.arc(x, y, r, a, b);
}

export function star(c: Canvas, x: number, y: number, r: number): void {
  c.beginPath();
  for (let k = 0; k < 8; k++) {
    const a = (k * TAU) / 8,
      d = r * (k % 2 ? 0.32 : 1);
    c.lineTo(x + Math.cos(a) * d, y + Math.sin(a) * d);
  }
  c.closePath();
}

/** 4 隅は左上の 1 枚を回し刷りする。 */
export function quarters(c: Canvas, draw: (n: number) => void): void {
  for (let n = 0; n < 4; n++) {
    c.save();
    c.translate(300, 300);
    c.rotate((n * TAU) / 4);
    c.translate(-300, -300);
    draw(n);
    c.restore();
  }
}

/** 円周に沿う目盛り。歯車のかみ合いと競技場の目盛りの両方に使う。 */
export function ticks(c: Canvas, x: number, y: number, r: number, n: number, len: number): void {
  c.beginPath();
  for (let k = 0; k < n; k++) {
    const a = (k * TAU) / n,
      u = Math.cos(a),
      v = Math.sin(a);
    const end = r + len * (k % 4 ? 0.46 : 1);
    c.moveTo(x + r * u, y + r * v);
    c.lineTo(x + end * u, y + end * v);
  }
}

export function checker(c: Canvas, x: number, y: number, n: number, s: number, ink: string, alpha: number): void {
  c.beginPath();
  for (let k = 0; k < n; k++) c.rect(x + k * s, y + (k % 2) * s, s, s);
  fill(c, ink, alpha);
}

/** 広場の芝に薄く染めたいなずまの徽章。タイトルのコインと同じ印に両翼を添える。 */
export function crest(c: Canvas, x: number, y: number, r: number, ink: string): void {
  c.save();
  c.translate(x, y);
  c.scale(r, r);
  for (const s of [-1, 1]) {
    c.save();
    c.scale(s, 1);
    for (let n = 0; n < 3; n++) {
      const a = -0.42 + n * 0.32,
        b = 1.94 - n * 0.27;
      c.beginPath();
      c.moveTo(0.82, a);
      c.lineTo(b, a);
      c.lineTo(b - 0.2, a + 0.22);
      c.lineTo(0.82, a + 0.22);
      c.closePath();
      fill(c, ink, 0.15);
    }
    c.restore();
  }
  arc(c, 0, 0, 0.98);
  fill(c, NAVY, 0.085);
  stroke(c, ink, 0.055, 0.21);
  arc(c, 0, 0, 0.84);
  stroke(c, ink, 0.02, 0.18);
  c.beginPath();
  for (const [dx, dy] of [
    [0.09, -0.67],
    [-0.43, 0.1],
    [-0.04, 0.1],
    [-0.16, 0.68],
    [0.46, -0.12],
    [0.08, -0.12],
  ])
    c.lineTo(dx, dy);
  c.closePath();
  fill(c, ink, 0.24);
  c.restore();
}
