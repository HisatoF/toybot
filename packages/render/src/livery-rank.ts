/**
 * 限定の模様とエンブレム。買えず、実績でもらう。ランクの季節の順位の品（ADR-281・282・284）は季節を決まった順位以内で
 * 終えるともらい、予想の称号の品（ADR-284）は称号を取ると使える。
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
  // ダイヤ（限定の品、ADR-284。予想の称号）: 斜めに並ぶひし形と、それを通る細い斜めの線（アーガイル）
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
  // 月桂樹（限定の品、ADR-284。ランクマッチの季節の 1 位）: 下で結んで上が開いた左右の枝に、葉が 6 枚ずつ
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
  // 勲章（限定の品、ADR-284。ランクマッチの季節の 3 位以内）: 2 本のリボンに吊った丸いメダル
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
};
