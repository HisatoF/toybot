/** 当たった側の縁と、床に広がる衝撃。寸法はマシンの半径・記録の範囲から決める。 */
import { hash01, sparkColor, type Effects } from './fx';
import { CRIT, READ, type FxEvent, type FxScene } from './fx-event';
import { GLOW, SIDE } from './look';
import { fxMotion } from './motion';
import { incoming, SOLID_HIT } from './impact';
import { hasExhaust } from './shots';

const PAPER = '#FFFBE9';
const SILVER = '#C5CFDB';

/** 盾の縁は押し戻された車体と一緒に動く。開く向きは当たった瞬間のまま。 */
export function guardArc(S: FxScene, e: FxEvent, target: number, age: number): void {
  if (age >= 1) return;
  const { root, body, R } = S.rigs[target];
  const x = root.position.x + 300,
    y = root.position.z + 300,
    h = root.position.y + body.position.y + R * 1.44 * body.scale.y;
  const X = S.fx,
    an = incoming(S.evAt[e.f], e, R);
  const open = fxMotion.calm ? 1 : 1 - (1 - Math.min(1, age * 3)) ** 3;
  const radius = R * (1.64 + open * 0.22),
    span = 0.68 + 0.46 * open;
  const fade = 1 - age * age;
  for (let layer = 0; layer < 3; layer++) {
    if (layer === 2 && (age > 0.65 || fxMotion.calm)) break;
    const color = layer === 0 ? '#6356AB' : layer === 1 ? READ : PAPER;
    const w = R * (layer === 0 ? 0.42 : layer === 1 ? 0.32 : 0.105);
    for (let j = 0; j < 12; j++) {
      const d = (j - 5.5) / 6,
        a = an + d * span;
      const r = radius + (layer === 2 ? R * 0.074 : 0),
        half = span / 12;
      X.ribbon(
        x + Math.cos(a - half) * r,
        y + Math.sin(a - half) * r,
        h,
        x + Math.cos(a + half) * r,
        y + Math.sin(a + half) * r,
        h,
        w * (1 - 0.84 * d * d),
        color,
        layer === 0 ? fade * 0.7 : fade,
      );
    }
  }
}

/** 強い当たりだけに添える短い照り。中心には余白を残し、先に遠ざかってから細く消す */
function rays(X: Effects, x: number, y: number, h: number, r: number, age: number, seed: number, color: string): void {
  if (fxMotion.calm || age < 0 || age >= 1) return;
  const outer = 0.89 + 0.57 * (1 - (1 - age) ** 3);
  for (let j = 0; j < 5; j++) {
    const a = (j * Math.PI * 2) / 5 + hash01(seed) * 6.28;
    const dx = Math.cos(a) * r,
      dy = Math.sin(a) * r;
    const tip = outer * (0.74 + 0.26 * hash01(seed + j * 3.7));
    const base = tip - (1 - age) * (j % 2 ? 0.42 : 0.64);
    X.ribbon(
      x + dx * base,
      y + dy * base,
      h,
      x + dx * tip,
      y + dy * tip,
      h,
      r * 0.16 * (1 - age),
      j % 2 ? PAPER : color,
      1 - age * age,
    );
  }
}

export function hitFx(
  S: FxScene,
  e: FxEvent,
  ago: number,
  seed: number,
  R: number,
  h: number,
  contact: boolean,
  own: boolean,
): void {
  if (own || ago >= 11) return;
  const dmg = e.dmg ?? 0,
    big = dmg >= SOLID_HIT || !!e.crit;
  const col = e.crit ? CRIT : sparkColor(!!e.g, e.kind === 'reflected');
  const X = S.fx,
    an = incoming(S.evAt[e.f], e, R);
  const dx = Math.cos(an),
    dy = Math.sin(an);
  const reach = R * (e.g ? 1.8 : 0.98),
    x = e.tx + dx * reach,
    y = e.ty + dy * reach;
  // 装甲で弾かれたら、接触点で小さい銀の火花が短く散る。盾で受けたときは盾の紫を優先。
  if (e.ar && !e.g && !e.crit) return X.sparkBurst(x, y, h, dx, dy, ago / 6, seed, 3, SILVER, 0.65);
  X.sparkBurst(x, y, h, dx, dy, ago / 11, seed, Math.min(13, 3 + Math.floor(dmg / 3)), col);
  // 近接には専用の接触点がある。通常の盾は弧だけを残し、同時に深い当たりが出たときは朱の星も出す。
  if (contact || (e.g && !e.crit)) return;
  const size = Math.min(26, R * 1.2, 9 + dmg * 0.38);
  X.star(x, y, h + 2, size, ago / (big ? 9 : 6), seed, col);
  if (e.crit) rays(X, x, y, h + 2, size, ago / 8, seed, CRIT);
  const power = Math.max(0, 1 - ago / (big ? 6 : 4));
  X.glow(x, y, h, R * (big ? 3.2 : 2.1), col, power * 0.42);
  X.flare(x, y, h + 10, col, Math.min(0.8, 0.18 + dmg / 55) * power);
}

/** 障害物で止まる弾は接触面の手前へ火花を返す。機体への命中の星や爆風の輪は使わない。 */
export function contactFx(X: Effects, e: FxEvent, ago: number, seed: number): void {
  const rocket = hasExhaust(e.shape);
  if (ago >= (rocket ? 12 : 6)) return;
  const x = e.tx,
    y = e.ty,
    nx = e.nx ?? 0,
    ny = e.ny ?? 0;
  const h = e.blockedAt === 'wall' ? 10 : 7;
  const col = rocket ? '#FFAC52' : SILVER;
  if (ago < 4) {
    X.glow(x, y, h, rocket ? 32 : 18, col, 0.8 * (1 - ago / 4));
    if (rocket) X.glow(x, y, 1.4, 54, col, 0.6 * (1 - ago / 4), true);
    X.puff(x, y, h, rocket ? 10 : 4, ago / 4, seed, PAPER, 2);
  }
  const life = rocket ? 9 : 6;
  if (ago < life) X.sparkBurst(x, y, h, nx, ny, ago / life, seed, rocket ? 7 : 3, col, rocket ? 0.82 : 0.55);
  if (!rocket || fxMotion.calm) return;
  // 煙の尾が途切れたところで、接触面に沿って小さく二つにほどける。
  const t = ago / 12,
    d = 1 + 9 * t;
  for (const side of [-1, 1]) {
    X.puff(x + nx * d - ny * side * d, y + ny * d + nx * side * d, h - 3, 8, t, seed + side, '#F3E9D7', 12);
  }
}

/** 跳弾の銀色の火花。方向のない古い記録では、反射点の火花だけにする。 */
export function bounceFx(X: Effects, e: FxEvent, ago: number, seed: number): void {
  if (ago >= 7) return;
  const x = e.tx,
    y = e.ty,
    dx = e.nx ?? 0,
    dy = e.ny ?? 0;
  const t = ago / 7,
    h = 12;
  X.sparkBurst(x, y, h, dx, dy, t, seed, 5, '#9DE5FF', 0.74);
  if (ago >= 4) return;
  const fade = 1 - ago / 4;
  X.glow(x, y, h, 28, '#BFEBFF', fade * 0.8);
  if (fxMotion.calm || !(dx || dy)) return;
  const length = 14 + 12 * (1 - fade);
  X.ribbon(x, y, h, x + dx * length, y + dy * length, h + 2, 5 * fade, PAPER, fade, 0);
}

/** チャフの雲の中で、銀紙のような光が弾を包む。音の有無にかかわらず同じ位置で閉じる。 */
export function chaffFx(X: Effects, e: FxEvent, ago: number, seed: number): void {
  if (ago >= 8) return;
  const x = e.tx,
    y = e.ty,
    t = ago / 8,
    h = 17;
  const radius = fxMotion.calm ? 8 : 2 + 13 * (1 - t) ** 2;
  X.glow(x, y, h, 2 * radius + 12, '#B5E8FF', (1 - t * t) * 0.72);
  X.puff(x, y, h, 5, t, seed, PAPER, 2);
  if (fxMotion.calm) return;
  const turn = hash01(seed) * Math.PI + t * 0.7;
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 2;
    const dx = Math.cos(a),
      dy = Math.sin(a);
    const r = radius + 2 * (1 - t);
    X.ribbon(
      x + dx * r + dy * 4,
      y + dy * r - dx * 4,
      h,
      x + dx * radius - dy * 4,
      y + dy * radius + dx * 4,
      h + 3,
      4 * (1 - t),
      i % 2 ? '#B5E8FF' : PAPER,
      1 - t * t,
      0.2,
    );
  }
}

/** 射程切れは先端を最後の位置に留め、陣営色の尾を後ろから縮めて消す。 */
export function expireFx(X: Effects, e: FxEvent, ago: number, seed: number): void {
  if (ago >= 6) return;
  const x = e.tx,
    y = e.ty,
    size = Math.min(6, Math.max(2, e.size ?? 3));
  const t = ago / 6,
    fade = 1 - t,
    h = 14;
  const smoke = hasExhaust(e.shape);
  const color = smoke ? '#FFB061' : SIDE[(e.from ?? 0) & 1];
  X.glow(x, y, h, (4 * size + 5) * fade, color, 0.48 * fade);
  if (fxMotion.calm) return;
  const length = (size * (smoke ? 3 : 5) + 6) * fade;
  X.ribbon(x, y, h, x - (e.nx ?? 0) * length, y - (e.ny ?? 0) * length, h, size * fade, color, 0.75 * fade, 0.15);
  if (smoke) X.puff(x, y, h, size, t, seed, '#F3F1EA', 5);
}

/** 小さな打ち消し・地響き・爆発で、芯・外周・残るほこりの組み合わせを変える */
export function blastFx(X: Effects, e: FxEvent, ago: number, seed: number): void {
  const x = e.tx,
    y = e.ty,
    r = e.rad || 18;
  if (e.kind === 'absorb' || e.kind === 'split') {
    const col = e.kind === 'absorb' ? READ : PAPER;
    X.ring(x, y, r * 2, ago / 7, col, 9);
    X.sparkBurst(x, y, 10, 0, 0, ago / 7, seed, 4, col);
    return;
  }
  const quake = e.kind === 'quake';
  X.ring(x, y, r * 1.08, ago / 12, quake ? PAPER : GLOW);
  if (!quake) {
    // 爆心は丸い雲を短く膨らませる。命中の印は当たった機体にだけ残す。
    const size = Math.min(27, r * 0.58);
    if (ago < 7) {
      const t = ago / 7;
      X.puff(x, y, size * 0.52, size * 1.18, t, seed, '#FFF0BB', size * 0.64);
      if (!fxMotion.calm)
        for (let j = 0; j < 5; j++) {
          const a = (j * Math.PI * 2) / 5 + hash01(seed) * Math.PI;
          const d = size * (0.28 + 0.78 * (1 - (1 - t) ** 3));
          X.puff(
            x + Math.cos(a) * d,
            y + Math.sin(a) * d,
            size * 0.34,
            size * (0.66 + 0.32 * hash01(seed + j)),
            t,
            seed + j + 0.1,
            j % 2 ? '#FFB956' : '#FFDC89',
            size * 0.48,
          );
        }
    }
    X.sparkBurst(x, y, 6, 0, 0, ago / 13, seed, Math.min(13, 4 + r / 5), GLOW);
    X.glow(x, y, 1.5, r * 2.4, '#FFC27A', Math.max(0, 1 - ago / 8) * 0.56, true);
    X.flare(x, y, 24, '#FFD08A', Math.min(1, r / 35) * Math.max(0, 1 - ago / 6));
  }
  if (fxMotion.calm) return;
  for (let k = 0; k < 6; k++) {
    const a = (ago - 1 - (k % 3) * 0.7) / 13;
    if (a < 0 || a >= 1) continue;
    const an = (k * Math.PI) / 3 + hash01(seed) * 6;
    const d = r * ((quake ? 0.56 : 0.26) + 0.4 * (1 - (1 - a) ** 3));
    X.puff(
      x + Math.cos(an) * d,
      y + Math.sin(an) * d,
      4,
      r * (k % 2 ? 0.23 : 0.29),
      a,
      seed + k * 3.3,
      '#EDE3CF',
      quake ? 6 : 16,
    );
  }
}
