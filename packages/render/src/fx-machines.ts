/**
 * マシンごとの演出（溜めの光・回避の線・砂ぼこり・ホバーとブースターの光・弱ったときの煙）と、決着の演出。
 * fx-director.ts から呼ぶ。ほかの演出と同じく、記録と再生位置だけから描く（状態を持たない）。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import type { FxScene } from './fx-event';
import { DEFAULT_PAINT, GLOW, SIDE } from './look';
import { FALL_DROP, FALL_LAND, fallPose } from './fall';
import { fxMotion } from './motion';
import { DESK_Y } from './room';
import { FX_COLOR, specialFxOf } from './special-looks';
import { chipSpanAt, mainChipSpans } from './special-spans';
import { FPS } from './track';

const WHITE = '#FFFFFF';
const tmp = new THREE.Vector3();
export const paintsOf = (b: Build): string[] => [
  b.paint?.c1 ?? DEFAULT_PAINT.c1,
  b.paint?.c2 ?? DEFAULT_PAINT.c2,
  '#3A3F55',
];

/** タイヤ痕が消えるまでのフレーム数 */
const DRIFT_TRAIL = 45;
/**
 * クイックドリフト（サイズの技、ADR-216）: 回り込んだ道筋に左右のタイヤ痕が残って薄れ、後ろから白い煙が上がる。
 * hisato:「ドリフトのエフェクトほしいね」
 */
function driftFx(S: FxScene, k: number, R: number): void {
  const spans = mainChipSpans(S.evAt, k);
  if (!spans) return;
  // 全機体の過去 45 フレームを一つずつ照会せず、痕が残っている区間だけを新しい順に描く。
  const first = Math.max(1, S.i - DRIFT_TRAIL + 1);
  for (let n = spans.length - 1; n >= 0; n--) {
    const { start, end, key } = spans[n];
    if (end <= first) break;
    if (key !== 'drift') continue;
    const from = Math.max(first, start);
    for (let j = Math.min(S.i, end - 1); j >= from; j--) driftMark(S, k, R, j);
  }
}

function driftMark(S: FxScene, k: number, R: number, j: number): void {
  const X = S.fx,
    m = S.snapAt[k][j],
    p = S.snapAt[k][j - 1],
    hd = S.head[k][j],
    dx = Math.cos(hd) * R,
    dy = Math.sin(hd) * R,
    age = (S.pos - j) / DRIFT_TRAIL;
  // 速く回るので、1 フレームの間を 3 つに分けて痕をつなげる
  for (let u = 1; u <= 3; u++) {
    const x = p.x + ((m.x - p.x) * u) / 3,
      y = p.y + ((m.y - p.y) * u) / 3;
    for (let side = -1; side <= 1; side += 2)
      X.scorchMark(x - dy * 0.55 * side, y + dx * 0.55 * side, R * 0.2, age, j * 6 + u * 2 + side);
  }
  if (!fxMotion.calm && j % 2 === 0)
    X.puff(m.x - dx, m.y - dy, 1.5, R * 0.42, (S.pos - j) / 20, j * 5.3 + k, '#F4F1EA', 16);
}

/**
 * 主は外周、副は内周。効き目を色と立ちのぼる印で示す。
 * 再生位置と効き始めの差が演出の時計。
 */
export function specialFx(
  S: FxScene,
  k: number,
  x: number,
  y: number,
  lift: number,
  R: number,
  key: string,
  big: boolean,
  power = 1,
  elapsed = S.t,
  quiet = false,
): void {
  if (power <= 0.01) return;
  const X = S.fx,
    fx = specialFxOf(key),
    col = FX_COLOR[fx];
  // 静止時は立ちのぼる印が見える時刻に固定。短時間の付き直しでも発動の光を繰り返さない。
  const calm = fxMotion.calm;
  const t = calm ? 0.31 : elapsed;
  const pulse = calm || quiet ? 0 : Math.max(0, 1 - t / 0.55);
  const seed = k * 2.4 + (big ? 0 : Math.PI);
  const radius = R * (big ? 1.99 : 1.63);
  const height = R * (big ? 2.46 : 1.98);
  const level = (big ? 1 : 0.91) * power;
  X.aura(fx, x, y, lift + 0.6, radius, height, col, level, t, seed);
  if (pulse > 0) {
    const f = 1 - pulse;
    X.ring(x, y, radius * 1.32, f, col, lift + 1.1, level);
    X.glow(x, y, lift + 1.2, radius * 2.7, col, 0.35 * pulse * level, true);
    // 外周をそろえて立ち上げ、次第に小さな粒へ引き継ぐ。
    for (let j = 0; j < 8; j++) {
      const a = seed + (j * Math.PI) / 4;
      const d = radius * (0.75 + 0.25 * f);
      X.streak(
        x + Math.cos(a) * d,
        y + Math.sin(a) * d,
        lift + R * f * f * 1.9,
        0,
        height * pulse * (j % 2 ? 0.72 : 1.0),
        R * 0.135 * pulse * level,
        col,
        true,
      );
    }
  }
}

/** 溜め。車体が沈む最初の8フレーム（pose.ts）に合わせて四つの山形と輪を絞る。 */
function chargeFx(S: FxScene, k: number, R: number, cx: number, cy: number, lift: number): void {
  const X = S.fx;
  let start = S.i;
  while (start > 0 && start > S.i - 8 && S.snapAt[k][start - 1].windingUp) start--;
  const pull = fxMotion.calm ? 0.7 : Math.min(1, (S.pos - start) / 8),
    r = R * (2.18 - 0.64 * pull);
  for (let n = 0; n < 4; n++) {
    const angle = (n + 0.5) * (Math.PI / 2),
      x = cx + Math.cos(angle) * r,
      y = cy + Math.sin(angle) * r;
    for (let side = -1; side <= 1; side += 2)
      X.streak(x, y, lift + R * 0.7, angle + Math.PI + side * 0.74, R * 0.63, R * 0.17, GLOW);
  }
  X.ring(cx, cy, r * 1.25, 0.36, GLOW, lift + 1.4, 0.9);
  X.glow(cx, cy, lift + 1.4, R * 5, GLOW, 0.18 + 0.14 * pull, true);
  X.flare(cx, cy, lift + R, GLOW, 0.12 + 0.1 * pull);
}

/**
 * 回避ダッシュは後方の両方の炎を伸ばす。旋回中も噴射口の位置と向きは描画中の車体に合わせる。
 * ほうきぼしロケット（ADR-282）は、噴射で走り抜けている間（当たらない時間のあとも）、太く長い炎を出す
 */
function boosterFx(S: FxScene, k: number, speed: number, jet: boolean): void {
  const rig = S.rigs[k],
    R = rig.R,
    matrix = rig.body.matrixWorld,
    m = matrix.elements,
    angle = Math.atan2(m[2], m[0]),
    power = jet ? 2.6 : S.snaps[k].dodging ? 1.55 : Math.min(1, (speed - 60) / 140),
    flick = fxMotion.calm ? 0.8 : 0.9 + 0.1 * Math.sin(S.t * 18 + k),
    length = R * (0.45 + power * 1.32) * flick;
  for (const mouth of rig.jets) {
    tmp.copy(mouth).applyMatrix4(matrix);
    const x = tmp.x + 300,
      y = tmp.z + 300;
    S.fx.streak(x, y, tmp.y, angle, length, R * (jet ? 0.6 : 0.36), '#FF9345');
    if (jet) S.fx.streak(x, y, tmp.y, angle, length * 0.6, R * 0.3, '#FFE9A8');
    S.fx.glow(x, y, tmp.y, R * (1 + power * 0.85), '#FFB061', 0.46 * flick);
  }
}

/** マシンごと: 溜めの光の集まり、回避の線、走った後の砂ぼこり、足回りの光、弱ったときの煙、特殊チップが効いている間の演出 */
export function machineFx(S: FxScene): void {
  const X = S.fx,
    calm = fxMotion.calm,
    t = calm ? 0 : S.t;
  const team = S.rigs.length > 2;
  for (let k = 0; k < S.rigs.length; k++) {
    const s = S.snaps[k],
      rig = S.rigs[k],
      R = rig.R,
      at = S.snapAt[k],
      next = at[S.i + 1] ?? s,
      u = S.pos - S.i,
      // view.ts の車体と同じ位置補間。スロー再生でもチップと溜めの印が車体から離れないようにする。
      x = s.x + (next.x - s.x) * u,
      y = s.y + (next.y - s.y) * u,
      lift = (s.height + (next.height - s.height) * u) * R * 3,
      b = S.builds[k];
    // チーム戦で倒れたマシンは、試合の途中でも、もう光らない（足回りの光・特殊チップ・弱りの煙）
    const alive = team ? s.hp > 0 : S.post === 0 || s.hp > 0;
    if (!alive) continue;
    if (s.windingUp && S.post === 0) chargeFx(S, k, R, x, y, lift);
    // 回避の旋回には直前の走行を混ぜない。後ろへ向き直る間など、その場で回るコマは線も炎も出さない。
    const boost = s.dodging && b.legs === 'booster',
      prev = at[Math.max(0, S.i - (boost ? 1 : 2))],
      dx = (s.x - prev.x) * (boost ? 2 : 1),
      dy = (s.y - prev.y) * (boost ? 2 : 1),
      moved = Math.hypot(dx, dy);
    if (S.post === 0 && (s.dodging || s.lunging) && moved > 2) {
      // 回避は白い二本線。踏み込みは長い芯をもつ黄の三本線。向きは車体ではなく実際の移動から取る。
      const ang = Math.atan2(dy, dx),
        tail = R * (calm ? 0.8 : 1.15 + Math.min(1, moved / R));
      for (let n = -1; n <= 1; n++) {
        if (!s.lunging && n === 0) continue;
        const side = n * R * (s.lunging ? 0.73 : 0.92),
          back = R * (n ? 0.64 : 1.14);
        X.streak(
          x - (dx * back + dy * side) / moved,
          y + (dx * side - dy * back) / moved,
          lift + R * 0.74,
          ang,
          tail * (n ? 1 : 1.42),
          R * (n ? 0.13 : 0.21),
          s.lunging ? GLOW : WHITE,
        );
      }
    }
    // 走った後の砂ぼこり
    for (let n = 0; !calm && n < 6; n++) {
      const j = S.i - (S.i % 3) - 3 * n;
      if (j < 1) break;
      const m = at[j],
        q = at[j - 1];
      if (m.height > 0.01 || Math.hypot(m.x - q.x, m.y - q.y) * FPS < 70) continue;
      const hd = S.head[k][j];
      // 煙を出したフレームに左右を固定する。次の砂ぼこりが出ても、前の煙は反対側へ飛ばない。
      const side = j % 2 ? 1 : -1;
      const bx = m.x - Math.cos(hd) * R * 0.9 - Math.sin(hd) * R * 0.45 * side,
        by = m.y - Math.sin(hd) * R * 0.9 + Math.cos(hd) * R * 0.45 * side;
      X.puff(bx, by, 2, R * 0.26, (S.pos + S.post * FPS - j) / 18, j * 7.1 + k, '#EFE6D2', 10);
    }
    if (S.post === 0) {
      // 瞬間回復は fx-director が発動後の余韻を含めて一度だけ描く。
      if (s.hp > 0)
        for (let slot = 0; slot < 2; slot++) {
          const span = chipSpanAt(S.evAt, k, S.i, slot === 1);
          if (span && specialFxOf(span.key) !== 'heal')
            specialFx(S, k, x, y, lift, R, span.key, slot === 0, 1, (S.pos - span.start) / FPS, span.quiet);
        }
      driftFx(S, k, R);
    }
    // ホバー: 下から漏れる空気の光がゆらぎ、吹き出す風の輪が床を広がる。進むと風が後ろへ流れる
    if (b.legs === 'hover') {
      X.glow(x, y, 1.2 + lift, R * 4.6, '#8FD3E8', 0.29 + 0.04 * Math.sin(t * 8), true);
      if (!calm) X.ring(x, y, R * 2.6, (t * 1.4 + k * 0.3) % 1, '#E4F7FF', 0.9, 0.39);
      for (let n = 0; !calm && n < 3; n++) {
        const tick = t * 1.6 + n / 3,
          ph = tick % 1,
          an = n * 2.094 + Math.floor(tick) * 2.4 + k,
          r = R * (1.5 + ph * 1.3);
        X.puff(x + Math.cos(an) * r, y + Math.sin(an) * r, 1.5, R * 0.2, ph, n * 5.3 + Math.floor(tick), '#F2EDE0', 5);
      }
    }
    const speed = (moved / 2) * FPS;
    const jet = b.legs === 'comet' && s.defensePose === 'dodge';
    if (S.post === 0 && (jet || ((b.legs === 'booster' || b.legs === 'comet') && speed > 60)))
      boosterFx(S, k, speed, jet);
    // 弱ると煙を吹く（残りが 3 割を切ったら。HP の最大は最初のフレームの値）
    const full = at[0].hp || 1;
    if (S.post === 0 && s.hp > 0 && s.hp / full < 0.3)
      for (let n = 0; n < 3; n++) {
        const ph = (t * 0.8 + n / 3) % 1;
        X.puff(x, y, R * 1.2 + lift, R * 0.3, ph, n * 3.7 + Math.floor(t * 0.8 + n / 3) * 1.3 + k, '#6A6E7C', R * 1.6);
      }
  }
}

const PAPER_COLORS = SIDE.map((side) => [side, '#FFF0C9', side, GLOW, side]);
const PAPER_LIFE = 4.3;
const PAPER_GAP = 0.2;

/**
 * 決着の演出。チーム戦は試合途中でも倒れた時刻から数える（ADR-196）。
 * 祝うのは決着後、勝った側で残っているマシンだけ。返り値は画面の揺れ（0〜1）。
 */
export function finaleFx(S: FxScene): number {
  const team = S.rigs.length > 2;
  let shake = 0;
  if (team)
    for (let k = 0; k < S.rigs.length; k++)
      if (S.down[k] <= S.pos) shake = Math.max(shake, koBurst(S, k, (S.pos - S.down[k]) / FPS + S.post));

  if (S.post <= 0 || (S.win !== 0 && S.win !== 1)) return shake;
  const loser = 1 - S.win;
  if (!team && S.snaps[loser].hp <= 0) shake = koBurst(S, loser, S.post);

  // 歯車が飛び出し、場外では机に落ちた所を見せてから、左右で少しずらして色紙を打ち上げる。
  const t = S.post - CONFETTI_AT;
  if (fxMotion.calm || t < 0 || t >= PAPER_LIFE + PAPER_GAP) return shake;
  const X = S.fx,
    side = SIDE[S.win],
    party = PAPER_COLORS[S.win];
  for (let k = S.win; k < S.rigs.length; k += 2) {
    const w = S.snaps[k],
      R = S.rigs[k].R;
    if (team && w.hp <= 0) continue;
    for (let n = 0; n < 2; n++) {
      const tt = t - n * PAPER_GAP;
      if (tt < 0 || tt >= PAPER_LIFE) continue;
      const x = w.x + (n ? 1 : -1) * R * 2.1,
        y = w.y + R * 0.45,
        seed = 31 + n * 57 + k;
      // 最大 2 台 × 左右 × 36 枚。両方のマシンに同じだけ回るようにする。
      X.confetti(x, y, R * 0.9, tt, PAPER_LIFE, seed, team ? 36 : 48, party, 0.87);
      if (tt < 0.23) {
        X.star(x, y, R, R * 0.65, tt / 0.23, seed, side);
        X.ring(x, y, R * 1.25, tt / 0.23, side, 1.5, 0.7);
      }
    }
  }
  return shake;
}

/** k 番のマシンが倒れた演出。t = 倒れてからの秒数。返り値は画面の揺れ */
function koBurst(S: FxScene, k: number, t: number): number {
  const X = S.fx,
    { x, y } = S.snaps[k],
    fell = S.fell[k] >= 0,
    R = S.rigs[k].R;
  if (!fell) X.scorchMark(x, y, R * 1.45, fxMotion.calm ? 0.5 : Math.min(0.69, t / 3), 99 + k);
  if (fxMotion.calm) return 0;

  // 場外では壊れない。箱の端で小さなほこり、着地した机の高さで大きなほこりの輪。
  if (fell) {
    const tl = t - FALL_LAND;
    if (t < 0.3) X.sparkBurst(x, y, 5, 0, 0, t / 0.3, 515 + k, 6, '#EDE3CF');
    if (tl < 0 || tl >= 0.72) return 0;
    const p = fallPose(t, x, y, R),
      desk = DESK_Y - FALL_DROP,
      age = tl / 0.72,
      d = R * (0.6 + 1.2 * (1 - (1 - age) ** 3));
    X.ring(p.x, p.y, R * 2.6, tl / 0.44, '#EDE3CF', desk + 1.2);
    for (let n = 0; n < 6; n++) {
      const a = (n * Math.PI) / 3;
      X.puff(p.x + Math.cos(a) * d, p.y + Math.sin(a) * d, desk + 2, R * 0.4, age, n * 7.1, '#EDE3CF', 20);
    }
    return Math.max(0, 1 - tl / 0.24) ** 2 * 0.38;
  }

  // 色の星を主役にして、発光は中心の一瞬だけ。長短の筋が外へ抜けてから中身が見える。
  if (t < 0.18) {
    tmp.set(x - 300, R * 1.35, y - 300);
    X.flash(tmp, R * 0.58, t / 0.18, '#FFB366');
    X.flare(x, y, R * 2.1, '#FFD195', 0.65 * (1 - t / 0.18));
  }
  if (t < 0.58) {
    X.ring(x, y, R * 4.5, t / 0.58, GLOW);
    X.star(x, y, R * 1.55, R * 2.05, t / 0.32, 4242 + k, GLOW);
    X.sparkBurst(x, y, R, 0, 0, t / 0.58, 977 + k, 12, '#FFAD55');
  }
  if (t < 0.36) {
    const u = t / 0.36,
      open = 1 - (1 - u) ** 3;
    for (let n = 0; n < 10; n++) {
      const a = (n * Math.PI) / 5 + 0.2 + k * 0.45,
        long = n % 2 === 0,
        d = R * (1 + (long ? 3.8 : 2.4) * open),
        len = R * (long ? 2.6 : 1.6) * open * (1 - u);
      X.streak(x + Math.cos(a) * d, y + Math.sin(a) * d, R, a, len, R * 0.21 * (1 - u), long ? GLOW : '#FF9561');
    }
  }

  const chipAge = (t - 0.04) / 1.6,
    partTime = t - KO_PARTS_AT;
  if (chipAge >= 0 && chipAge < 1) X.debris(x, y, R, chipAge, 4242 + k, 14, paintsOf(S.builds[k]), R * 0.25, 0.85);
  if (partTime >= 0 && partTime < 3.8) X.parts(x, y, R, partTime, 3.8, 808 + k, 10, R * 0.3, 0.95);
  // 残った機体を隠さないよう、煙は短く立ちのぼって消える。
  if (t < 1.8)
    for (let n = 0; n < 5; n++) {
      const age = (t - 0.17 - n * 0.16) / 0.95;
      if (age >= 0 && age < 1)
        X.puff(x, y, R, R * (0.48 - n * 0.045), age, n + k * 13, n % 2 ? '#A6A6AF' : '#71748A', R * 2.35);
    }
  return Math.max(0, 1 - t / 0.46) ** 2 * 0.68;
}

/** 決着からパーツが散るまでと、紙吹雪が出るまでの秒数。効果音と共有する。 */
export const KO_PARTS_AT = 0.11;
export const CONFETTI_AT = 0.56;
