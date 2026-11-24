/**
 * 記録の出来事を演出に振り分ける（どの出来事に、どの演出を、どれだけ出すか）。
 * 粒の描き方は fx.ts、ここは「何が起きたらどう見せるか」だけを持つ。
 *
 * 決まりごと（ADR-111）:
 * - 記録（フレームと出来事）と再生位置だけから決める。状態を持たないので、巻き戻し・スロー・観戦で同じ絵
 * - 大きいことほど大きく: 小さな命中は火花だけ、大きな命中は星・破片・揺れ、KO は閃光・大爆発・破片の山
 * - 色は陣営の色・溜めの黄・読みの紫・白と、マシンの塗りの色（破片）だけ
 */
import * as THREE from 'three';
import type { Build, FrameRecord } from '@toybot/types';
import { readMachine, type MachineSnapshot } from '@toybot/record';
import { Effects, hash01, sparkColor } from './fx';
import { GLOW, SIDE } from './look';
import type { VehicleRig } from './vehicle';

/** 記録のフレームの速さ（エンジンの 1 フレーム = 1/30 秒） */
const FPS = 30;
const READ = '#9B8CFF';

/** 演出が読む出来事の項目 */
export type FxEvent = {
  f: number;
  from?: number;
  fire?: boolean;
  hit?: boolean;
  beam?: boolean;
  boom?: boolean;
  read?: boolean;
  launch?: boolean;
  finish?: boolean;
  dmg?: number;
  g?: boolean;
  kind?: string;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  tx: number;
  ty: number;
  rad: number;
};

/** 演出に渡すもの（view.ts が持っている再生の状態） */
export interface FxScene {
  fx: Effects;
  frames: FrameRecord[];
  builds: [Build, Build];
  win: number;
  rigs: VehicleRig[];
  /** 各フレームの向き（エンジンの角度） */
  head: number[][];
  /** f フレーム目の出来事 */
  evAt: FxEvent[][];
  snaps: MachineSnapshot[];
  i: number;
  pos: number;
  post: number;
}

const tmp = new THREE.Vector3();
const paintsOf = (b: Build): string[] => [b.paint?.c1 ?? '#3C7BD9', b.paint?.c2 ?? '#F1EDE2', '#3A3F55'];

/** i までの最近 span フレームの出来事を、何フレーム前か（小数）つきで回す */
function recent(S: FxScene, span: number, fn: (e: FxEvent, ago: number) => void): void {
  const frac = S.pos - S.i;
  for (let f = Math.max(0, S.i - span + 1); f <= S.i; f++) for (const e of S.evAt[f] ?? []) fn(e, S.i - f + frac);
}

/** 1フレームぶんの演出を積む。返り値は画面の揺れ（0〜1） */
export function drawEffects(S: FxScene): number {
  const X = S.fx;
  X.begin();
  let shake = 0;
  const bump = (v: number) => (shake = Math.max(shake, v));

  // ---- 命中・爆発・読み勝ちなど（最近 16 フレーム）
  recent(S, 16, (e, ago) => {
    const seed = e.f * 13.7 + (e.from ?? 0) * 101 + (e.tx ?? 0) * 0.37;
    const tgt = e.from === 0 ? 1 : 0;
    if (e.hit && !e.boom && e.dmg) {
      const R = S.rigs[tgt]?.R ?? 17,
        h = R * 1.3;
      const col = sparkColor(!!e.g, e.kind === 'reflected');
      const big = e.dmg >= 20;
      X.sparkBurst(
        e.tx,
        e.ty,
        h,
        e.tx - e.sx,
        e.ty - e.sy,
        ago / 11,
        seed,
        Math.min(18, 4 + Math.floor(e.dmg / 3)),
        col,
      );
      // 命中の星: 交差する光が一瞬ひらく
      const a = ago / (big ? 6 : 4);
      if (a < 1) {
        const L = (10 + e.dmg * 0.9) * (1 - a) * (big ? 1.4 : 1);
        const rot = hash01(seed) * Math.PI;
        for (let k = 0; k < (big ? 4 : 2); k++) {
          const an = rot + (k * Math.PI) / (big ? 4 : 2);
          X.streak(e.tx + (Math.cos(an) * L) / 2, e.ty + (Math.sin(an) * L) / 2, h, an, L, 2.6 * (1 - a), col);
        }
        tmp.set(e.tx - 300, h, e.ty - 300);
        X.flash(tmp, R * (big ? 0.7 : 0.45), a, '#FFFFFF');
      }
      // 盾で受けた: 紫の輪が体の前に立つ
      if (e.g) X.ring(e.tx, e.ty, R * 2.2, ago / 8, READ, h * 0.6);
      if (big) {
        X.ring(e.tx, e.ty, 26 + e.dmg * 0.7, ago / 9, '#FFFFFF');
        X.debris(e.tx, e.ty, h, ago / 26, seed, Math.min(6, 2 + Math.floor(e.dmg / 12)), paintsOf(S.builds[tgt]), 2.6);
      }
      bump(Math.min(1, e.dmg / 50) * Math.max(0, 1 - ago / 8) ** 2);
    } else if (e.boom) {
      const r = e.rad || 18;
      X.ring(e.tx, e.ty, r * 1.5, ago / 12, GLOW);
      X.ring(e.tx, e.ty, r * 0.9, ago / 7, '#FFFFFF', 1.6);
      X.sparkBurst(e.tx, e.ty, 6, 0, 0, ago / 13, seed, Math.min(16, 5 + r / 4), GLOW);
      // 火の玉: 光る玉がふくらんで消える
      for (let k = 0; k < (r >= 24 ? 3 : 1); k++) {
        const an = hash01(seed + k) * 6.28,
          d = k ? r * 0.35 : 0;
        tmp.set(e.tx - 300 + Math.cos(an) * d, 6 + k * 3, e.ty - 300 + Math.sin(an) * d);
        X.flash(tmp, r * (0.55 - k * 0.1), ago / (7 + k * 2), k ? '#FF9A3C' : '#FFE08A');
      }
      for (let k = 0; k < 4; k++) X.puff(e.tx, e.ty, 4, r * 0.38, ago / 16, seed + k * 3.3, '#EDE3CF', 16);
      bump(Math.min(1, r / 45) * Math.max(0, 1 - ago / 9) ** 2);
    } else if (e.read) {
      // 読み勝ち: 紫の輪が二重に広がり、光の柱が立つ
      X.ring(e.tx, e.ty, 70, ago / 14, READ, 2);
      X.ring(e.tx, e.ty, 40, ago / 9, '#FFFFFF', 2.4);
      if (ago < 10) X.streak(e.tx, e.ty, 0, 0, 90 * (1 - ago / 10), 6 * (1 - ago / 10), READ, true);
    } else if (e.launch) {
      X.ring(e.tx, e.ty, 44, ago / 12, '#B8F0FF', 2);
      if (ago < 9) X.streak(e.tx, e.ty, 0, 0, 70 * (1 - ago / 9), 5 * (1 - ago / 9), '#B8F0FF', true);
    } else if (e.finish) {
      X.ring(e.tx, e.ty, 100, ago / 14, GLOW, 2);
      X.ring(e.tx, e.ty, 60, ago / 10, '#FFFFFF', 2.4);
      bump(0.5 * Math.max(0, 1 - ago / 8));
    }
  });

  // ---- 爆発の焦げ跡（3 秒ほど床に残る）
  recent(S, 90, (e, ago) => {
    if (e.boom && (e.rad || 0) >= 12 && e.kind !== 'chaff' && e.kind !== 'absorb')
      X.scorchMark(e.tx, e.ty, (e.rad || 18) * 0.5, ago / 90, e.f * 3.1 + e.tx);
  });

  // ---- 発射: 砲口の光と、前へ伸びる短い光、白い煙
  recent(S, 6, (e, ago) => {
    if (!e.fire || (e.from !== 0 && e.from !== 1)) return;
    const rig = S.rigs[e.from];
    rig.root.updateMatrixWorld(true);
    const p = rig.barrel.localToWorld(tmp.set(rig.R * 1.55, 0, 0));
    const a = ago / 4;
    if (a < 1) {
      X.flash(p, rig.R * 0.34, a);
      const s = S.snaps[e.from],
        o = S.snaps[1 - e.from];
      const ang = Math.atan2(o.y - s.y, o.x - s.x);
      const L = rig.R * 1.4 * (1 - a);
      X.streak(p.x + 300 + Math.cos(ang) * L, p.z + 300 + Math.sin(ang) * L, p.y, ang, L, rig.R * 0.22 * (1 - a), GLOW);
    }
    X.puff(p.x + 300, p.z + 300, p.y, rig.R * 0.16, ago / 6, e.f + e.from * 7, '#F3F1EA', 8);
  });

  // ---- 弾の尾: 向きの後ろへ伸ばす。ロケット・ミサイルは煙を引く
  for (const q of S.frames[S.i].pr as unknown[][]) {
    const [x, y, o, size, shape, ang] = q as [number, number, number, number, string, number];
    const col = SIDE[o] ?? GLOW;
    const sz = Math.max(2, size);
    if (shape === 'rocket' || shape === 'shell') {
      for (let k = 1; k <= 4; k++) {
        const d = k * 6;
        X.puff(x - Math.cos(ang) * d, y - Math.sin(ang) * d, 8, sz * 0.7, k / 5, x * 0.13 + y * 0.07 + k, '#F3F1EA', 4);
      }
      X.streak(x, y, 8, ang, sz * 3, sz * 0.7, '#FFB061');
    } else if (shape !== 'net' && shape !== 'hook' && shape !== 'ball') {
      X.streak(x, y, 8, ang, sz * 5 + 8, sz * 0.9, col);
    }
  }

  // ---- マシンごと: 溜めの光の集まり、回避の線、走った後の砂ぼこり
  for (let k = 0; k < 2; k++) {
    const s = S.snaps[k],
      rig = S.rigs[k],
      R = rig.R;
    const key = k === 0 ? 'a' : 'b';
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
    }
    if (s.dodging || s.lunging) {
      const prev = readMachine(S.frames[Math.max(0, S.i - 2)][key] as unknown[]);
      const dx = s.x - prev.x,
        dy = s.y - prev.y;
      if (Math.hypot(dx, dy) > 2) {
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
    }
    for (let n = 0; n < 6; n++) {
      const j = S.i - (S.i % 3) - 3 * n;
      if (j < 1) break;
      const m = readMachine(S.frames[j][key] as unknown[]),
        q = readMachine(S.frames[j - 1][key] as unknown[]);
      if (m.height > 0.01 || Math.hypot(m.x - q.x, m.y - q.y) * FPS < 70) continue;
      const hd = S.head[k][j];
      const side = n % 2 ? 1 : -1;
      const bx = m.x - Math.cos(hd) * R * 0.9 - Math.sin(hd) * R * 0.45 * side,
        by = m.y - Math.sin(hd) * R * 0.9 + Math.cos(hd) * R * 0.45 * side;
      X.puff(bx, by, 2, R * 0.26, (S.pos - j) / 18, j * 7.1 + k, '#EFE6D2', 10);
    }
  }

  // ---- 決着: 白い閃光と大爆発、塗りの破片の山、その後はくすぶる煙
  const loser = S.win === 0 ? 1 : S.win === 1 ? 0 : -1;
  if (S.post > 0 && loser >= 0 && S.snaps[loser].hp <= 0) {
    const s = S.snaps[loser],
      R = S.rigs[loser].R,
      t = S.post;
    tmp.set(s.x - 300, R, s.y - 300);
    X.flash(tmp, R * 1.8, t / 0.25, '#FFFFFF');
    for (let k = 0; k < 4; k++) {
      const an = k * 1.57 + 0.4;
      tmp.set(s.x - 300 + Math.cos(an) * R * 0.8, R * (0.6 + k * 0.3), s.y - 300 + Math.sin(an) * R * 0.8);
      X.flash(tmp, R * (0.9 - k * 0.12), (t - k * 0.07) / 0.6, k % 2 ? '#FF9A3C' : '#FFE08A');
    }
    X.sparkBurst(s.x, s.y, 12, 0, 0, t / 0.9, 977, 30, GLOW);
    X.ring(s.x, s.y, R * 6, t / 0.8, '#FFFFFF');
    X.ring(s.x, s.y, R * 3.6, t / 0.6, GLOW, 1.6);
    for (let k = 0; k < 8; k++) {
      const an = k * 0.785;
      const L = R * 4 * Math.min(1, t / 0.2) * Math.max(0, 1 - t / 0.5);
      X.streak(s.x + Math.cos(an) * (R + L), s.y + Math.sin(an) * (R + L), R * 0.8, an, L, 3, GLOW);
    }
    X.debris(s.x, s.y, R, t / 1.8, 4242 + loser, 18, paintsOf(S.builds[loser as 0 | 1]), R * 0.2, 0.85);
    X.scorchMark(s.x, s.y, R * 1.6, Math.min(0.69, t / 6), 99);
    for (let n = 0; n < 10; n++) {
      const ph = t * 0.9 + n / 10;
      X.puff(s.x, s.y, R * 0.8, R * 0.42, ph % 1, n + Math.floor(ph) * 17, n % 3 ? '#4A4E5C' : '#6A6E7C', 46);
    }
    bump(Math.max(0, 1 - t / 0.8) ** 2);
  }
  X.end();
  return shake;
}
