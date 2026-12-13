/**
 * 手続きで描く絵（光のにじみ・輪・すす・木目・的）。画像ファイルを持たず、初めて使うときに canvas へ描いて使い回す。
 * 乱れは決まった値（hash01）から作るので、毎回同じ絵になる（Math.random は使わない）。
 */
import * as THREE from 'three';

/** 決まった乱れ（0〜1）。同じ種なら同じ値 */
export function hash01(n: number): number {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/** canvas に描いて絵にする。色の絵は sRGB、濃さだけの絵（alpha）はそのまま */
export function paint(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  draw(el.getContext('2d')!);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const made = new Map<string, THREE.Texture>();
const once = (key: string, make: () => THREE.Texture): THREE.Texture => {
  let t = made.get(key);
  if (!t) made.set(key, (t = make()));
  return t;
};

/** 真ん中から外へ消える丸い絵。stops は [位置 0〜1, 濃さ 0〜1] の並び */
function radial(size: number, rgb: string, stops: [number, number][]): THREE.CanvasTexture {
  return paint(size, size, (c) => {
    const g = c.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    for (const [at, a] of stops) g.addColorStop(at, `rgba(${rgb},${a})`);
    c.fillStyle = g;
    c.fillRect(0, 0, size, size);
  });
}

/** 光のにじみ（発射・命中・爆発の光。加算で重ねる） */
export const glowTex = (): THREE.Texture =>
  once('glow', () =>
    radial(64, '255,255,255', [
      [0, 1],
      [0.18, 0.7],
      [0.45, 0.22],
      [0.75, 0.05],
      [1, 0],
    ]),
  );

/** 衝撃の輪。外周は連続した線、内周は短い目盛り。中央を透かして足もとを残す */
export const ringTex = (): THREE.Texture =>
  once('ring', () =>
    paint(256, 256, (c) => {
      c.translate(128, 128);
      c.strokeStyle = '#FFFFFF';
      c.lineWidth = 8;
      c.beginPath();
      c.arc(0, 0, 122, 0, Math.PI * 2);
      c.stroke();
      c.lineWidth = 4;
      c.globalAlpha = 0.7;
      for (let k = 0; k < 12; k++) {
        const a = (k * Math.PI) / 6;
        c.beginPath();
        c.arc(0, 0, 106, a, a + 0.34);
        c.stroke();
      }
    }),
  );

/** 場の縁の落ち影。机とマットの段差を、影の地図が無い設定でも見せる。 */
export const shadeTex = (): THREE.Texture =>
  once('shade', () =>
    paint(1024, 1024, (c) => {
      c.translate(512, 512);
      c.scale(1024 / 3000, 1024 / 3000);
      const g = c.createRadialGradient(0, 0, 310, 0, 0, 1150);
      g.addColorStop(0, 'rgba(34,25,41,0.06)');
      g.addColorStop(0.45, 'rgba(43,24,37,0.27)');
      g.addColorStop(1, 'rgba(41,27,46,0.64)');
      c.fillStyle = g;
      c.fillRect(-1500, -1500, 3000, 3000);
      for (let i = 12; i > 0; i--) {
        const r = i * 2.1;
        c.beginPath();
        c.roundRect(-320 - r, -320 - r, 640 + 2 * r, 640 + 2 * r, r + 1);
        c.fillStyle = 'rgba(36,19,26,' + (0.066 * (13 - i)) / 12 + ')';
        c.fill();
      }
    }),
  );

/** 爆発の焦げ跡（すす）。縁を不ぞろいにして、判子に見えないように */
export const sootTex = (): THREE.Texture =>
  once('soot', () =>
    paint(128, 128, (c) => {
      for (let k = 0; k < 26; k++) {
        const a = hash01(k * 3.3) * Math.PI * 2,
          d = hash01(k * 7.1) ** 0.8 * 30;
        const x = 64 + Math.cos(a) * d,
          y = 64 + Math.sin(a) * d,
          r = 14 + hash01(k * 1.9) * 16;
        const g = c.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, 'rgba(34,28,24,0.17)');
        g.addColorStop(1, 'rgba(34,28,24,0)');
        c.fillStyle = g;
        c.fillRect(0, 0, 128, 128);
      }
    }),
  );

/** 爆発の範囲の印（的）: 薄い面・くっきりした縁・内向きの目盛り。縁の外周が当たりの半径 */
export const reticleTex = (): THREE.Texture =>
  once('reticle', () =>
    paint(256, 256, (c) => {
      const g = c.createRadialGradient(128, 128, 0, 128, 128, 128);
      g.addColorStop(0, 'rgba(255,255,255,0.1)');
      g.addColorStop(0.86, 'rgba(255,255,255,0.3)');
      g.addColorStop(0.9, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 256, 256);
      c.strokeStyle = 'rgba(255,255,255,0.95)';
      c.lineWidth = 7;
      c.beginPath();
      c.arc(128, 128, 123, 0, Math.PI * 2);
      c.stroke();
      c.lineWidth = 6;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        c.beginPath();
        c.moveTo(128 + Math.cos(a) * 120, 128 + Math.sin(a) * 120);
        c.lineTo(128 + Math.cos(a) * 98, 128 + Math.sin(a) * 98);
        c.stroke();
      }
    }),
  );

/**
 * 机の木目（板を並べた天板）。左右・上下でつながるように描くので、くり返して貼れる。
 * 板は canvas の横向きに 8 枚。板ごとに色みを少し変え、木目の線と節を重ねる
 */
export const woodTex = (): THREE.Texture =>
  once('wood', () => {
    const N = 1024,
      rows = 8,
      ph = N / rows;
    const t = paint(N, N, (c) => {
      for (let r = 0; r < rows; r++) {
        const y0 = r * ph;
        const tone = hash01(r * 5.7) - 0.5;
        c.fillStyle = `rgb(${184 + tone * 19},${136 + tone * 18},${100 + tone * 15})`;
        c.fillRect(0, y0, N, ph);
        // 木目: 板の向きに流れる細い線（左右でつながる周期）
        for (let k = 0; k < 46; k++) {
          const y = y0 + hash01(r * 31 + k * 1.7) * ph;
          const cyc = 1 + Math.floor(hash01(r * 13 + k * 2.9) * 3);
          const amp = 1.5 + hash01(r * 17 + k * 4.3) * 5;
          const phs = hash01(r * 3 + k * 9.1) * 6.28;
          const dark = hash01(r * 7 + k * 6.1) > 0.3;
          c.strokeStyle = dark
            ? `rgba(120,78,44,${0.05 + hash01(k * 2.2 + r) * 0.1})`
            : `rgba(255,236,204,${0.05 + hash01(k * 3.1 + r) * 0.08})`;
          c.lineWidth = 0.8 + hash01(r * 11 + k * 8.3) * 2.2;
          c.beginPath();
          for (let x = 0; x <= N; x += 16) {
            const yy = y + Math.sin((x / N) * Math.PI * 2 * cyc + phs) * amp;
            if (x) c.lineTo(x, yy);
            else c.moveTo(x, yy);
          }
          c.stroke();
        }
        // 節（板2枚に1つ）
        if (r % 2 === 0) {
          const kx = 80 + hash01(r * 2.3) * (N - 160),
            ky = y0 + ph * (0.3 + hash01(r * 4.1) * 0.4);
          for (let q = 4; q > 0; q--) {
            c.strokeStyle = `rgba(110,68,38,${0.08 + (4 - q) * 0.05})`;
            c.lineWidth = 1.5;
            c.beginPath();
            c.ellipse(kx, ky, q * 7, q * 3.2, 0, 0, Math.PI * 2);
            c.stroke();
          }
        }
        // 板の継ぎ目（下の縁は暗く、すぐ下に細い明るい線）と、板の端の継ぎ目
        c.fillStyle = 'rgba(96,60,34,0.5)';
        c.fillRect(0, y0, N, 2);
        c.fillStyle = 'rgba(255,240,214,0.22)';
        c.fillRect(0, y0 + 2, N, 1.5);
        const jx = hash01(r * 9.9) * N;
        c.fillStyle = 'rgba(96,60,34,0.42)';
        c.fillRect(jx, y0, 2, ph);
      }
    });
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  });

/** 展示台の上の面: 工作マットの目盛り（方眼と同心円）と、真ん中のいなずまの印 */
export const standTex = (): THREE.Texture =>
  once('stand', () =>
    paint(512, 512, (c) => {
      c.fillStyle = '#3A5562';
      c.fillRect(0, 0, 512, 512);
      const g = c.createRadialGradient(256, 256, 20, 256, 256, 256);
      g.addColorStop(0, 'rgba(160,210,220,0.22)');
      g.addColorStop(1, 'rgba(10,20,28,0.25)');
      c.fillStyle = g;
      c.fillRect(0, 0, 512, 512);
      c.strokeStyle = 'rgba(210,235,240,0.16)';
      c.lineWidth = 1.5;
      for (let v = 0; v <= 512; v += 32) {
        c.beginPath();
        c.moveTo(v, 0);
        c.lineTo(v, 512);
        c.moveTo(0, v);
        c.lineTo(512, v);
        c.stroke();
      }
      c.strokeStyle = 'rgba(210,235,240,0.3)';
      c.lineWidth = 3;
      for (const r of [96, 176, 240]) {
        c.beginPath();
        c.arc(256, 256, r, 0, Math.PI * 2);
        c.stroke();
      }
      // 角度の目盛り（外周）
      for (let k = 0; k < 72; k++) {
        const a = (k / 72) * Math.PI * 2,
          r0 = k % 6 ? 232 : 222;
        c.beginPath();
        c.moveTo(256 + Math.cos(a) * r0, 256 + Math.sin(a) * r0);
        c.lineTo(256 + Math.cos(a) * 240, 256 + Math.sin(a) * 240);
        c.stroke();
      }
    }),
  );

/** 展示台の床: 真ん中が明るく、外は透けて背景に溶ける（明かりの下の台） */
export const spotTex = (): THREE.Texture =>
  once('spot', () =>
    radial(256, '120,170,190', [
      [0, 0.42],
      [0.35, 0.2],
      [0.75, 0.04],
      [1, 0],
    ]),
  );

/** 動く床の帯のひとこま（横 96・縦 72 の分。横にくり返して貼り、横へ流す） */
export const BELT_TILE = 96;
/**
 * 動く床（ベルトコンベア）の帯: ゴムの地に桟（さん）と、運ぶ向き（絵の右）を指す黄色の山形。
 * 山形は濃い物の後ろに薄い物を重ねて、止めた絵でも向きが分かるようにする
 */
export const beltTex = (): THREE.Texture =>
  once('belt', () => {
    const W = 256,
      H = 192;
    const t = paint(W, H, (c) => {
      const rubber = c.createLinearGradient(0, 0, 0, H);
      rubber.addColorStop(0, '#1F2633');
      rubber.addColorStop(0.38, '#495770');
      rubber.addColorStop(0.8, '#37445D');
      rubber.addColorStop(1, '#202A38');
      c.fillStyle = rubber;
      c.fillRect(0, 0, W, H);
      for (let x = 0; x < W; x += 16) {
        c.fillStyle = 'rgba(13,23,34,0.45)';
        c.fillRect(x, 0, 3, H);
        c.fillStyle = 'rgba(250,245,222,0.1)';
        c.fillRect(x + 3, 0, 1.5, H);
      }
      for (const y of [0, H - 19]) {
        c.fillStyle = '#222B40';
        c.fillRect(0, y, W, 19);
        for (let x = 0; x < W; x += 32) {
          c.fillStyle = '#8493A2';
          c.fillRect(x + 1, y + 3, 30, 4);
          c.fillStyle = '#637585';
          c.fillRect(x + 1, y + 7, 30, 8);
          c.fillStyle = '#303C4B';
          c.fillRect(x + 13, y + 7, 6, 5);
        }
      }
      // 山形は先の一つを明るく、後ろを半分の太さにして流れる向きを見せる。
      c.lineJoin = 'round';
      c.lineCap = 'butt';
      for (const cx of [64, 192]) {
        for (const k of [0, 1]) {
          c.beginPath();
          c.moveTo(cx - 34 + k * 42, 49);
          c.lineTo(cx + 6 + k * 42, H / 2);
          c.lineTo(cx - 34 + k * 42, H - 49);
          c.strokeStyle = k ? '#F5CD79' : '#B79255';
          c.lineWidth = k ? 18 : 10;
          c.stroke();
        }
      }
    });
    t.wrapS = THREE.RepeatWrapping;
    t.anisotropy = 8;
    return t;
  });
