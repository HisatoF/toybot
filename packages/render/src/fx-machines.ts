/**
 * マシンごとの演出（溜めの光・回避の線・砂ぼこり・ホバーとブースターの光・弱ったときの煙）と、決着の演出。
 * fx-director.ts から呼ぶ。ほかの演出と同じく、記録と再生位置だけから描く（状態を持たない）。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import type { FxScene } from './fx-event';
import { GLOW, SIDE } from './look';
import { FALL_LAND, fallPose } from './fall';
import { fxMotion } from './motion';
import { FX_COLOR, specialFxOf } from './special-looks';
import { specialsAtFrames } from './special-spans';

const FPS = 30;
const WHITE = '#FFFFFF';
const tmp = new THREE.Vector3();
export const paintsOf = (b: Build): string[] => [b.paint?.c1 ?? '#3C7BD9', b.paint?.c2 ?? '#F1EDE2', '#3A3F55'];

/** タイヤ痕が消えるまでのフレーム数 */
const DRIFT_TRAIL = 45;
/**
 * クイックドリフト（サイズの技、ADR-216）: 回り込んだ道筋に左右のタイヤ痕が残って薄れ、後ろから白い煙が上がる。
 * hisato:「ドリフトのエフェクトほしいね」
 */
function driftFx(S: FxScene, k: number, R: number): void {
  const X = S.fx,
    at = S.snapAt[k];
  for (let j = S.i; j > Math.max(0, S.i - DRIFT_TRAIL); j--) {
    if (specialsAtFrames(S.evAt, k, j).main !== 'drift') continue;
    const m = at[j],
      p = at[j - 1],
      hd = S.head[k][j],
      age = (S.pos - j) / DRIFT_TRAIL;
    // 速く回るので、1 フレームの間を 3 つに分けて痕をつなげる
    for (let u = 1; u <= 3; u++) {
      const x = p.x + ((m.x - p.x) * u) / 3,
        y = p.y + ((m.y - p.y) * u) / 3;
      for (const side of [-1, 1])
        X.scorchMark(
          x - Math.sin(hd) * R * 0.55 * side,
          y + Math.cos(hd) * R * 0.55 * side,
          R * 0.2,
          age,
          j * 6 + u * 2 + side,
        );
    }
    if (j % 2 === 0)
      X.puff(
        m.x - Math.cos(hd) * R,
        m.y - Math.sin(hd) * R,
        1.5,
        R * 0.42,
        (S.pos - j) / 20,
        j * 5.3 + k,
        '#F4F1EA',
        16,
      );
  }
}

/**
 * 特殊チップが効いている間の演出。効き目とイメージが連動するよう、チップごとに種類を変える（special-looks.ts）。
 * hisato:「演出はオーラとかのVFXで見れると良い」
 *        「VFXにもオーラ以外のバリエーションがあると思う。（チップの効果とイメージが連動するような見せ方だと良い。
 *          例えば攻撃力アップなら炎のオーラや剣のアイコンがVFXとして浮いているなど）
 *          敵と味方で色分ける必要はない（視覚的に効果が見えればよい）」
 * - 炎（与える傷が増える）・赤い炎ときらめき（クリティカル）・守りの殻（受ける傷が減る）・渦を巻く風（再使用が速くなる）・
 *   緑の光（回復）
 * - チップの絵が、光をまとってマシンのまわりをゆっくり回る（主は大きく、副は小さく逆回り）
 * - 色は陣営で分けない。演出の種類ごとの色（FX_COLOR）。黄そのもの（溜め）と紫（読み）は使わない
 * big = 主（大きく）、そうでなければ副（内側に小さく）。lift は床からの浮き（ジャンプ中は一緒に上がる）
 * 動きを減らす設定（fxMotion.calm）では、形を止めて出す（揺れ・立ちのぼる筋・きらめき・広がる輪なし。チップの絵は回らない）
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
): void {
  const X = S.fx,
    fx = specialFxOf(key),
    col = FX_COLOR[fx],
    seed = k * 3.1 + (big ? 0 : 1.7),
    sc = big ? 1 : 0.72,
    pw = (big ? 1 : 0.65) * power,
    calm = fxMotion.calm,
    // 動きを減らすときは時刻を止める（炎や風は、止まった形のまま見える）
    T = calm ? 0 : S.t;
  // ゆっくり息をするように強さが揺れる
  const breath = calm ? 1 : 0.86 + 0.14 * Math.sin(T * 4.2 + seed);
  /** 立ちのぼる光の筋を n 本（細くなりながら上へ） */
  const rise = (n: number, rad: number, top: number, w: number, speed: number) => {
    for (let j = 0; j < n; j++) {
      const ph = (T * speed + j / n) % 1;
      const an = j * 2.4 + Math.floor(T * speed + j / n) * 1.3 + seed;
      const rr = rad * (1 + 0.2 * Math.sin(j * 2.1 + seed));
      X.streak(
        x + Math.cos(an) * rr,
        y + Math.sin(an) * rr,
        lift + top * ph,
        0,
        top * (0.35 * (1 - ph) + 0.08),
        (w * (1 - ph) + 0.4) * pw,
        col,
        true,
      );
    }
  };
  /** まわりで、ぱっと開いて消える光の粒を n 個 */
  const twinkle = (n: number, rad: number, size: number, speed: number, color: string) => {
    for (let j = 0; j < n; j++) {
      const ph = (T * speed + j / n) % 1;
      const an = j * 1.9 + Math.floor(T * speed + j / n) * 2.3 + seed;
      X.star(x + Math.cos(an) * rad, y + Math.sin(an) * rad, lift + R * (0.6 + 2.4 * ph), size, ph, j + seed, color);
    }
  };
  if (fx === 'flame' || fx === 'spark') {
    X.aura('flame', x, y, lift + 0.6, R * 1.3 * sc, R * 3.2 * sc, col, pw * breath, T, seed);
    X.glow(x, y, lift + R * 1.1, R * 5.4 * sc, col, (0.3 + 0.08 * breath) * pw);
    if (big && !calm) {
      X.ring(x, y, R * 2.7, (T * 1.1 + seed) % 1, col, 1.3, 0.5 * power);
      rise(7, R * 1.25, R * 3, 2, 1.1);
    }
    // クリティカル: 白いきらめきが、まわりで鋭くはじける
    if (fx === 'spark' && !calm) twinkle(big ? 5 : 3, R * 1.5 * sc, R * 0.32 * sc, 1.7, WHITE);
  } else if (fx === 'shield') {
    X.aura('shield', x, y, lift + 0.4, R * 1.6 * sc, R * 1.5 * sc, col, pw * (0.75 + 0.25 * breath), T, seed);
    X.glow(x, y, 1.4, R * 4.6 * sc, col, 0.14 * pw, true);
    if (big && !calm) X.ring(x, y, R * 2.3, (T * 0.7 + seed) % 1, col, 1.3, 0.4 * power);
  } else {
    // 風（再使用が速くなる）と、回復の光: 渦を巻いて巻き上がる筋
    X.aura('wind', x, y, lift + 0.6, R * 1.25 * sc, R * 2.9 * sc, col, pw * breath, T, seed);
    X.glow(x, y, lift + R, R * 4.6 * sc, col, 0.2 * pw);
    if (big && !calm) rise(5, R * 1.2, R * 2.6, 1.6, 1.6);
    if (fx === 'heal' && !calm) twinkle(big ? 5 : 3, R * 1.1 * sc, R * 0.26 * sc, 1.2, col);
  }
  if (big) X.flare(x, y, R * 2, col, 0.16 * power);
  // チップの絵: 光をまとって、マシンのまわりをゆっくり回る（主と副は逆回り・高さ違い）
  const th = T * (big ? 1.1 : -1.4) + seed * 2,
    ix = x + Math.cos(th) * R * (big ? 1.8 : 1.45),
    iy = y + Math.sin(th) * R * (big ? 1.8 : 1.45),
    ih = lift + R * (big ? 2.1 : 1.5) + Math.sin(T * 3 + seed) * R * 0.12,
    size = R * (big ? 1.45 : 0.95);
  X.glow(ix, iy, ih, size * 1.7, col, 0.4 * power);
  X.icon(key, ix, iy, ih, size, Math.min(1, power * 1.5), Math.sin(T * 2 + seed) * 0.12);
}

/** マシンごと: 溜めの光の集まり、回避の線、走った後の砂ぼこり、足回りの光、弱ったときの煙、特殊チップが効いている間の演出 */
export function machineFx(S: FxScene): void {
  const X = S.fx;
  const team = S.rigs.length > 2;
  for (let k = 0; k < S.rigs.length; k++) {
    const s = S.snaps[k],
      rig = S.rigs[k],
      R = rig.R,
      b = S.builds[k];
    // チーム戦で倒れたマシンは、試合の途中でも、もう光らない（足回りの光・特殊チップ・弱りの煙）
    const alive = team ? s.hp > 0 : S.post === 0 || s.hp > 0;
    if (s.windingUp && S.post === 0) {
      // 黄の光がまわりから体へ吸い込まれる（溜めは読み合いの合図なので、はっきり見せる）
      for (let n = 0; n < 6; n++) {
        const ph = (S.pos * 0.07 + n / 6) % 1;
        const an = n * 1.047 + Math.floor(S.pos * 0.07 + n / 6) * 0.9;
        const r = R * (0.9 + 1.8 * (1 - ph));
        X.streak(
          s.x + Math.cos(an) * r,
          s.y + Math.sin(an) * r,
          R * 1.1,
          an + Math.PI,
          R * 0.9 * (1 - ph) + 1,
          1.6,
          GLOW,
        );
      }
      X.ring(s.x, s.y, R * 2.4, (S.pos * 0.06) % 1, GLOW, 1.4);
      // 体の芯と足元が黄に脈打つ
      const pulse = fxMotion.calm ? 0.5 : 0.5 + 0.5 * Math.sin(S.t * 30);
      X.glow(s.x, s.y, R * 1.2, R * (3.6 + pulse), GLOW, 0.3 + 0.22 * pulse);
      X.glow(s.x, s.y, 1.4, R * 5.4, GLOW, 0.22 + 0.12 * pulse, true);
      X.flare(s.x, s.y, R * 2.2, GLOW, 0.25 + 0.12 * pulse);
    }
    const at = S.snapAt[k];
    const prev = at[Math.max(0, S.i - 2)];
    const dx = s.x - prev.x,
      dy = s.y - prev.y,
      moved = Math.hypot(dx, dy);
    if ((s.dodging || s.lunging) && moved > 2) {
      const ang = Math.atan2(dy, dx);
      for (let n = -1; n <= 1; n++) {
        const ox = -Math.sin(ang) * n * R * 0.6,
          oy = Math.cos(ang) * n * R * 0.6;
        X.streak(
          s.x - Math.cos(ang) * R + ox,
          s.y - Math.sin(ang) * R + oy,
          R * (0.6 + 0.3 * (n & 1)),
          ang,
          R * 2.2,
          1.4,
          s.lunging ? GLOW : '#FFFFFF',
        );
      }
    }
    // 走った後の砂ぼこり
    for (let n = 0; n < 6; n++) {
      const j = S.i - (S.i % 3) - 3 * n;
      if (j < 1) break;
      const m = at[j],
        q = at[j - 1];
      if (m.height > 0.01 || Math.hypot(m.x - q.x, m.y - q.y) * FPS < 70) continue;
      const hd = S.head[k][j];
      const side = n % 2 ? 1 : -1;
      const bx = m.x - Math.cos(hd) * R * 0.9 - Math.sin(hd) * R * 0.45 * side,
        by = m.y - Math.sin(hd) * R * 0.9 + Math.cos(hd) * R * 0.45 * side;
      X.puff(bx, by, 2, R * 0.26, (S.pos - j) / 18, j * 7.1 + k, '#EFE6D2', 10);
    }
    if (!alive) continue;
    if (S.post === 0) {
      const now = specialsAtFrames(S.evAt, k, S.i);
      if (now.main) specialFx(S, k, s.x, s.y, s.height * R * 3, R, now.main, true);
      if (now.sub) specialFx(S, k, s.x, s.y, s.height * R * 3, R, now.sub, false);
      driftFx(S, k, R);
    }
    const hd = S.head[k][S.i];
    // ホバー: 下から漏れる空気の光がゆらぎ、吹き出す風の輪が床を広がる。進むと風が後ろへ流れる
    if (b.legs === 'hover') {
      const lift = s.height * R * 3;
      X.glow(s.x, s.y, 1.2 + lift, R * 4.6, '#8FD3E8', 0.42 + 0.1 * Math.sin(S.t * 31), true);
      for (let n = 0; n < 2; n++) {
        const ph = (S.t * 1.3 + n / 2 + k * 0.3) % 1;
        X.ring(s.x, s.y, R * 2.9, ph, '#E4F7FF', 0.9, 0.45);
      }
      for (let n = 0; n < 4; n++) {
        const ph = (S.t * 1.6 + n / 4) % 1;
        const an = n * 1.57 + Math.floor(S.t * 1.6 + n / 4) * 2.4 + k;
        const r = R * (1.5 + ph * 1.3);
        X.puff(
          s.x + Math.cos(an) * r,
          s.y + Math.sin(an) * r,
          1.5,
          R * 0.2,
          ph,
          n * 5.3 + Math.floor(S.t * 1.6 + n / 4),
          '#F2EDE0',
          5,
        );
      }
    }
    // ブースター: 速く動いている間、後ろの噴射口から火が伸びる
    const speed = (moved / 2) * FPS;
    if (b.legs === 'booster' && speed > 60) {
      const pw = Math.min(1, (speed - 60) / 140);
      const bx = s.x - Math.cos(hd) * R * 1.35,
        by = s.y - Math.sin(hd) * R * 1.35,
        h = R * 0.6 + s.height * R * 3;
      const flick = 0.8 + 0.2 * Math.sin(S.t * 47 + k);
      X.streak(bx, by, h, hd, R * (0.7 + 1.5 * pw) * flick, R * 0.34, '#FFB061');
      X.glow(bx, by, h, R * (1.6 + 1.6 * pw), '#FF9A3C', 0.55 * flick);
    }
    // 弱ると煙を吹く（残りが 3 割を切ったら。HP の最大は最初のフレームの値）
    const full = at[0].hp || 1;
    if (S.post === 0 && s.hp > 0 && s.hp / full < 0.3)
      for (let n = 0; n < 3; n++) {
        const ph = (S.t * 0.8 + n / 3) % 1;
        X.puff(
          s.x,
          s.y,
          R * 1.2 + s.height * R * 3,
          R * 0.3,
          ph,
          n * 3.7 + Math.floor(S.t * 0.8 + n / 3) * 1.3 + k,
          '#6A6E7C',
          R * 1.6,
        );
      }
  }
}

/**
 * 決着の演出。倒れた方は白い閃光と大きな「バン！」、塗りの破片、歯車とばねが飛び出して、煙がくすぶる。
 * 勝った方には陣営の色の紙吹雪。返り値は画面の揺れ（0〜1）。
 * チーム戦（ADR-196）: 途中で倒れたマシンは、その場で同じ「バン！」を出す（試合は続く）。紙吹雪は、勝ったチームの残っているマシンに出す
 */
export function finaleFx(S: FxScene): number {
  const X = S.fx,
    team = S.rigs.length > 2;
  let shake = 0;
  if (team)
    for (let k = 0; k < S.rigs.length; k++)
      if (S.down[k] <= S.pos) shake = Math.max(shake, koBurst(S, k, (S.pos - S.down[k]) / FPS + S.post));
  if (S.post <= 0 || (S.win !== 0 && S.win !== 1)) return shake;
  const t = S.post,
    party = [SIDE[S.win], '#FFFFFF', GLOW, SIDE[S.win]];
  // 勝った方: 左右から紙吹雪（少し遅れて2発）。動きを減らす設定では出さない
  for (let k = S.win; k < S.rigs.length; k += 2) {
    const w = S.snaps[k],
      Rw = S.rigs[k].R;
    if (team && w.hp <= 0) continue;
    for (let n = 0; n < 2 && !fxMotion.calm; n++) {
      const tt = t - 0.35 - n * 0.3,
        ox = (n ? 1 : -1) * Rw * 2.2;
      X.confetti(w.x + ox, w.y, Rw * 1.2, tt, 5.5, 31 + n * 57 + k, 60, party, 0.9);
      if (tt > 0 && tt < 0.3) {
        X.glow(w.x + ox, w.y, Rw * 1.2, Rw * 4 * (1 - tt / 0.3), '#FFFFFF', 1 - tt / 0.3);
        X.sparkBurst(w.x + ox, w.y, Rw * 1.2, 0, 0, tt / 0.3, 77 + n, 8, SIDE[S.win]);
      }
    }
  }
  if (team) return shake;
  const loser = 1 - S.win;
  return S.snaps[loser].hp > 0
    ? 0
    : koBurst(S, loser, t, !!S.evAt[S.frames.length - 1]?.some((e) => e.out && e.from === loser));
}

/** k 番のマシンが倒れた演出。t = 倒れてからの秒数、fell = 場外に落ちて負けたか。返り値は画面の揺れ */
function koBurst(S: FxScene, k: number, t: number, fell = S.fell[k] >= 0): number {
  const X = S.fx,
    s = S.snaps[k],
    R = S.rigs[k].R;
  // 場外で負けた: 壊れてはいないので爆発はなし。端で土ぼこり、机に落ちた所でほこりの輪
  if (fell) {
    X.sparkBurst(s.x, s.y, 6, 0, 0, t / 0.5, 515, 10, '#EDE3CF');
    const p = fallPose(t, s.x, s.y, R),
      tl = t - FALL_LAND;
    if (tl > 0) {
      X.ring(p.x, p.y, R * 2.4, tl / 0.5, '#EDE3CF', 1.4);
      for (let n = 0; n < 6; n++)
        X.puff(p.x + Math.cos(n) * R, p.y + Math.sin(n) * R, 2, R * 0.4, tl / 0.9, n * 7.1, '#EDE3CF', 30);
    }
    return tl > 0 ? Math.max(0, 1 - tl / 0.3) ** 2 * 0.6 : 0;
  }
  // 白い閃光と火の玉
  tmp.set(s.x - 300, R, s.y - 300);
  X.flash(tmp, R * 1.8, t / 0.25, '#FFFFFF');
  for (let n = 0; n < 4; n++) {
    const an = n * 1.57 + 0.4;
    tmp.set(s.x - 300 + Math.cos(an) * R * 0.8, R * (0.6 + n * 0.3), s.y - 300 + Math.sin(an) * R * 0.8);
    X.flash(tmp, R * (0.9 - n * 0.12), (t - n * 0.07) / 0.6, n % 2 ? '#FF9A3C' : '#FFE08A');
  }
  X.glow(s.x, s.y, 1.6, R * 14, '#FFD9A0', Math.max(0, 1 - t / 0.7), true);
  X.star(s.x, s.y, R * 1.4, R * 3, t / 0.42, 4242, GLOW);
  X.flare(s.x, s.y, R * 2.5, '#FFE6B0', Math.max(0, 1 - t / 0.6) * 1.6);
  X.sparkBurst(s.x, s.y, 12, 0, 0, t / 0.9, 977, 30, GLOW);
  X.ring(s.x, s.y, R * 6, t / 0.8, '#FFFFFF');
  X.ring(s.x, s.y, R * 3.6, t / 0.6, GLOW, 1.6);
  for (let n = 0; n < 8; n++) {
    const an = n * 0.785;
    const L = R * 4 * Math.min(1, t / 0.2) * Math.max(0, 1 - t / 0.5);
    X.streak(s.x + Math.cos(an) * (R + L), s.y + Math.sin(an) * (R + L), R * 0.8, an, L, 3, GLOW);
  }
  // 塗りの破片と、飛び出す歯車とばね
  X.debris(s.x, s.y, R, t / 1.8, 4242 + k, 18, paintsOf(S.builds[k]), R * 0.2, 0.85);
  X.parts(s.x, s.y, R, t, 4.2, 808 + k, 12, R * 0.26, 0.95);
  X.scorchMark(s.x, s.y, R * 1.6, Math.min(0.69, t / 6), 99 + k);
  for (let n = 0; n < 10; n++) {
    const ph = t * 0.9 + n / 10;
    X.puff(s.x, s.y, R * 0.8, R * 0.42, ph % 1, n + Math.floor(ph) * 17, n % 3 ? '#4A4E5C' : '#6A6E7C', 46);
  }
  return Math.max(0, 1 - t / 0.8) ** 2;
}
