/**
 * マシンごとの演出（溜めの光・回避の線・砂ぼこり・ホバーとブースターの光・弱ったときの煙）と、決着の演出。
 * fx-director.ts から呼ぶ。ほかの演出と同じく、記録と再生位置だけから描く（状態を持たない）。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import type { FxScene } from './fx-event';
import { GLOW, SIDE } from './look';
import { FALL_LAND, fallPose } from './fall';
import { specialsAtFrames } from './special-spans';

const FPS = 30;
const WHITE = '#FFFFFF';
const tmp = new THREE.Vector3();
export const paintsOf = (b: Build): string[] => [b.paint?.c1 ?? '#3C7BD9', b.paint?.c2 ?? '#F1EDE2', '#3A3F55'];

/**
 * 特殊チップが効いている間のオーラ: マシンを包んで光の炎が立ちのぼる。
 * hisato:「特殊チップ効果中はエフェクトなどが出るとよさそう。」「演出はオーラとかのVFXで見れると良い」
 * - 主が効いている間: 陣営の色の大きなオーラ（足元の輪と同じ色なので、どちらのマシンの力かが分かる）。
 *   床の照り返しと、立ちのぼる光の粒を添える
 * - 副が効いている間: 内側に、低くて淡いオーラ（同じ陣営の色）
 * - 黄は溜め・紫は読みの合図に取ってあるので使わない（読み合いの合図と紛れないように）
 * lift は床からの浮き（ジャンプ・打ち上げの間は、オーラも一緒に上がる）
 */
function specialAura(
  S: FxScene,
  k: number,
  x: number,
  y: number,
  lift: number,
  R: number,
  main: boolean,
  sub: boolean,
): void {
  const X = S.fx,
    side = SIDE[k],
    seed = k * 3.1;
  // ゆっくり息をするように強さが揺れる
  const breath = 0.86 + 0.14 * Math.sin(S.t * 4.2 + seed);
  /** 立ちのぼる光の筋を n 本（細くなりながら上へ） */
  const rise = (n: number, rad: number, top: number, w: number, speed: number) => {
    for (let j = 0; j < n; j++) {
      const ph = (S.t * speed + j / n) % 1;
      const an = j * 2.4 + Math.floor(S.t * speed + j / n) * 1.3 + seed;
      const rr = rad * (1 + 0.2 * Math.sin(j * 2.1 + seed));
      X.streak(
        x + Math.cos(an) * rr,
        y + Math.sin(an) * rr,
        lift + top * ph,
        0,
        top * (0.35 * (1 - ph) + 0.08),
        w * (1 - ph) + 0.4,
        side,
        true,
      );
    }
  };
  if (main) {
    X.aura(x, y, lift + 0.6, R * 1.3, R * 3.2, side, breath, S.t, seed);
    // 体のまわりのにじみ・床の照り返し・足もとから広がる輪・立ちのぼる筋と光の粒
    X.glow(x, y, lift + R * 1.1, R * 5.4, side, 0.3 + 0.08 * breath);
    X.glow(x, y, 1.4, R * 4.6, side, 0.12 + 0.05 * breath, true);
    X.ring(x, y, R * 2.7, (S.t * 1.1 + seed) % 1, side, 1.3, 0.5);
    X.flare(x, y, R * 2, side, 0.16);
    rise(7, R * 1.25, R * 3, 2, 1.1);
    for (let n = 0; n < 4; n++) {
      const ph = (S.t * 0.9 + n / 4) % 1;
      const an = n * 1.9 + Math.floor(S.t * 0.9 + n / 4) * 2.3 + seed;
      X.star(
        x + Math.cos(an) * R * 1.3,
        y + Math.sin(an) * R * 1.3,
        lift + R * (0.6 + 2.6 * ph),
        R * 0.17,
        ph,
        n + seed,
        WHITE,
      );
    }
  }
  // 副: 主の内側に、低くて淡いオーラ（副だけが効いている間は、これだけが出る）
  if (sub) {
    X.aura(x, y, lift + 0.6, R * 1.08, R * 1.5, side, (main ? 0.5 : 0.7) * breath, S.t * 1.25, seed + 1.7);
    if (!main) {
      X.glow(x, y, lift + R, R * 3.6, side, 0.16 + 0.05 * breath);
      rise(3, R * 1.1, R * 1.6, 1.5, 1.3);
    }
  }
}

/** マシンごと: 溜めの光の集まり、回避の線、走った後の砂ぼこり、足回りの光、弱ったときの煙、特殊チップが効いている間のオーラ */
export function machineFx(S: FxScene): void {
  const X = S.fx;
  for (let k = 0; k < 2; k++) {
    const s = S.snaps[k],
      rig = S.rigs[k],
      R = rig.R,
      b = S.builds[k];
    const alive = S.post === 0 || s.hp > 0;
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
      const pulse = 0.5 + 0.5 * Math.sin(S.t * 30);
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
      if (now.main || now.sub) specialAura(S, k, s.x, s.y, s.height * R * 3, R, !!now.main, !!now.sub);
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
 * 勝った方には陣営の色の紙吹雪。返り値は画面の揺れ（0〜1）
 */
export function finaleFx(S: FxScene): number {
  if (S.post <= 0 || (S.win !== 0 && S.win !== 1)) return 0;
  const X = S.fx,
    t = S.post,
    loser = 1 - S.win;
  // 勝った方: 左右から紙吹雪（少し遅れて2発）
  const w = S.snaps[S.win],
    Rw = S.rigs[S.win].R;
  const party = [SIDE[S.win], '#FFFFFF', GLOW, SIDE[S.win]];
  for (let n = 0; n < 2; n++) {
    const tt = t - 0.35 - n * 0.3,
      ox = (n ? 1 : -1) * Rw * 2.2;
    X.confetti(w.x + ox, w.y, Rw * 1.2, tt, 5.5, 31 + n * 57, 60, party, 0.9);
    if (tt > 0 && tt < 0.3) {
      X.glow(w.x + ox, w.y, Rw * 1.2, Rw * 4 * (1 - tt / 0.3), '#FFFFFF', 1 - tt / 0.3);
      X.sparkBurst(w.x + ox, w.y, Rw * 1.2, 0, 0, tt / 0.3, 77 + n, 8, SIDE[S.win]);
    }
  }
  const s = S.snaps[loser];
  if (s.hp > 0) return 0;
  const R = S.rigs[loser].R;
  // 場外で負けた: 壊れてはいないので爆発はなし。端で土ぼこり、机に落ちた所でほこりの輪
  if (S.evAt[S.frames.length - 1]?.some((e) => e.out && e.from === loser)) {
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
  for (let k = 0; k < 4; k++) {
    const an = k * 1.57 + 0.4;
    tmp.set(s.x - 300 + Math.cos(an) * R * 0.8, R * (0.6 + k * 0.3), s.y - 300 + Math.sin(an) * R * 0.8);
    X.flash(tmp, R * (0.9 - k * 0.12), (t - k * 0.07) / 0.6, k % 2 ? '#FF9A3C' : '#FFE08A');
  }
  X.glow(s.x, s.y, 1.6, R * 14, '#FFD9A0', Math.max(0, 1 - t / 0.7), true);
  X.star(s.x, s.y, R * 1.4, R * 3, t / 0.42, 4242, GLOW);
  X.flare(s.x, s.y, R * 2.5, '#FFE6B0', Math.max(0, 1 - t / 0.6) * 1.6);
  X.sparkBurst(s.x, s.y, 12, 0, 0, t / 0.9, 977, 30, GLOW);
  X.ring(s.x, s.y, R * 6, t / 0.8, '#FFFFFF');
  X.ring(s.x, s.y, R * 3.6, t / 0.6, GLOW, 1.6);
  for (let k = 0; k < 8; k++) {
    const an = k * 0.785;
    const L = R * 4 * Math.min(1, t / 0.2) * Math.max(0, 1 - t / 0.5);
    X.streak(s.x + Math.cos(an) * (R + L), s.y + Math.sin(an) * (R + L), R * 0.8, an, L, 3, GLOW);
  }
  // 塗りの破片と、飛び出す歯車とばね
  X.debris(s.x, s.y, R, t / 1.8, 4242 + loser, 18, paintsOf(S.builds[loser as 0 | 1]), R * 0.2, 0.85);
  X.parts(s.x, s.y, R, t, 4.2, 808 + loser, 12, R * 0.26, 0.95);
  X.scorchMark(s.x, s.y, R * 1.6, Math.min(0.69, t / 6), 99);
  for (let n = 0; n < 10; n++) {
    const ph = t * 0.9 + n / 10;
    X.puff(s.x, s.y, R * 0.8, R * 0.42, ph % 1, n + Math.floor(ph) * 17, n % 3 ? '#4A4E5C' : '#6A6E7C', 46);
  }
  return Math.max(0, 1 - t / 0.8) ** 2;
}
