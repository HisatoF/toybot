/**
 * ランクの季節の、順位の限定の模様とエンブレム（ADR-281・282）。買えず、季節を決まった順位以内で終えるともらう。
 * 描き方の決まりは livery.ts と同じ（模様 = 車体を真上から見た絵、エンブレム = 中心が原点・半径 1 の道）。
 * livery.ts の PATTERNS・EMBLEMS に混ぜて使う
 */
type Ctx = CanvasRenderingContext2D;

const poly = (c: Ctx, pts: [number, number][]) => {
  c.beginPath();
  pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
};

export const RANK_PATTERNS: Record<string, (c: Ctx, w: number, h: number, c2: string, m: number) => void> = {
  // 紋章の四つ割り（ADR-281）: 前後左右に 4 つに割り、たすきの 2 つを 2 色目で塗る
  quarter: (c, w, h, c2, m) => {
    c.fillStyle = c2;
    c.fillRect(w / 2, -m, w / 2 + m, h / 2 + m);
    c.fillRect(-m, h / 2, w / 2 + m, h / 2 + m);
  },
  // ゴールライン（ADR-282）: 車体の真ん中を横切る、市松 2 列の帯と、両わきの細い線
  finish: (c, w, h, c2, m) => {
    const s = h / 6,
      x = w / 2 - s;
    c.fillStyle = c2;
    for (let j = Math.floor(-m / s) - 1; j * s < h + m; j++) c.fillRect(x + (j & 1 ? s : 0), j * s, s, s);
    for (const lx of [x - s * 0.55, x + s * 2.35]) c.fillRect(lx, -m, s * 0.2, h + m * 2);
  },
};

export const RANK_EMBLEMS: Record<string, (c: Ctx, solid: boolean) => void> = {
  // ナイト（ADR-281）: チェスのナイトの駒の横顔。ホップナイトでは盾の紋章になる
  knight: (c) =>
    poly(c, [
      [-0.7, 0.95],
      [0.7, 0.95],
      [0.7, 0.7],
      [0.48, 0.7],
      [0.4, 0.25],
      [0.16, -0.05],
      [0.56, 0.14],
      [0.84, -0.04],
      [0.76, -0.34],
      [0.28, -0.8],
      [0.2, -1],
      [0, -0.8],
      [-0.46, -0.46],
      [-0.62, 0.1],
      [-0.48, 0.7],
      [-0.7, 0.7],
    ]),
  // ほうきぼし（ADR-282）: 丸い頭から、ななめ上へ細くなる尾。両わきに短い尾を 1 本ずつ
  comet: (c) => {
    c.beginPath();
    c.moveTo(-0.95, -0.95);
    c.lineTo(0.734, 0.026);
    c.arc(0.38, 0.38, 0.5, -Math.PI / 4, (Math.PI * 3) / 4);
    c.closePath();
    for (const f of [1, -1]) {
      const p = (x: number, y: number): [number, number] => (f > 0 ? [x, y] : [y, x]);
      c.moveTo(...p(-0.15, -0.9));
      c.lineTo(...p(0.7, -0.32));
      c.lineTo(...p(0.56, -0.2));
      c.closePath();
    }
  },
};
