/**
 * 近接の主武器の演出。振りの跡と、当たった所の手応えを、武器ごとの形で見せる
 * （hisato 2026-12-08: くいうちバンカーなど発動が見えづらい／2026-12-12:「ハンマーなどは特にパーツそのものの動きと、エフェクトも大事」）。
 * 武器そのものが相手の体まで動く（melee-pose.ts）ので、演出は「武器が触れた所」に出す。相手の中心に出るふつうの命中の星・光は、
 * この武器の当たりでは出さない（fx-director.ts。二重にしない）。クリティカルの輪・盾の輪・横や背後の輪・破片など、意味のある物はそのまま。
 * - ぶんぶんハンマー: 振り下ろす頭の残像 → 叩いた所の星と左右へ散る火花。上から載ったら、床に広がる二重の輪とほこり（相手は一瞬つぶれる）
 * - くいうちバンカー（いちばん重い）: 杭に沿う白い光 → 刺さった所の星、背中へ突き抜ける光と出口の火花、二重の輪。
 *   盾を貫いたら紫の破片。打った後は筒の口から煙
 * - うちあげアーム: 掬い上げる爪の残像 → 掬った所の星とほこり（浮き上がりの輪と光の柱は fx-director.ts の launch）
 * - ぐりぐりドリル: 刃先が食い込む相手の体の縁で、回る光の渦と左右へ削り散る火花（刃そのものも回る）
 * 外れは小さく: ハンマーは床を叩く輪とほこり、バンカーは杭に沿う光と煙だけ、アームは爪の残像だけ。
 * 記録の出来事と再生位置だけから決める（ADR-111）。振りの並びと姿は melee-track.ts・melee-pose.ts（S.arms）、ドリルは出来事から引く。
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { hash01, sparkColor } from './fx';
import { CRIT, READ, type FxScene } from './fx-event';
import { H_DOWN, U_UP, armPoint, armPose, lastStrike, riseAt } from './melee-pose';
import { HEAD, type ArmPose, type ArmTrack, type Strike } from './melee-track';
import { muzzleAt } from './shots';
import { MAIN_LOOKS } from './vehicle-arms';
import { hitOf } from './team';

const FPS = 30;
/** ドリルの演出を出しておく長さ（フレーム） */
const SPAN = 12;
const PILE = '#FFF3C4';
const HAMMER = '#FFE08A';
const DRILL = '#FFB061';
/** うちあげアームの水色（浮き上がりの輪と同じ色） */
const UPPER = '#B8F0FF';
const DUST = '#EFE6D2';
const SMOKE = '#F3F1EA';
/** 割れた盾の破片の色 */
const SHARDS = ['#C9C3FF', READ, '#FFFFFF'];
const tmp = new THREE.Vector3();
const A = { x: 0, y: 0, h: 0 },
  B = { x: 0, y: 0, h: 0 },
  ME = { x: 0, y: 0 },
  POSE: ArmPose = { ang: 0, tip: 0, kick: 0, up: 0, turn: 0, dive: 0, aim: 0 };

/** pos（小数可）でのマシンの位置を ME に入れて返す */
function meAt(at: MachineSnapshot[], pos: number): typeof ME {
  const last = at.length - 1,
    i = Math.min(last, Math.max(0, Math.floor(pos))),
    s = at[i],
    n = at[Math.min(last, i + 1)],
    u = Math.min(1, Math.max(0, pos - i));
  ME.x = s.x + (n.x - s.x) * u;
  ME.y = s.y + (n.y - s.y) * u;
  return ME;
}

/**
 * 武器の先の残像: いまから step フレームおきに n 個さかのぼり、t0〜t1 の間にある姿ごとに draw を呼ぶ。
 * back = 先から測る所までの長さ、k = 新しいほど 1 に近い濃さ
 */
function trail(
  S: FxScene,
  T: ArmTrack,
  s: Strike,
  t0: number,
  t1: number,
  n: number,
  step: number,
  back: number,
  draw: (p: typeof A, k: number) => void,
): void {
  const at = S.snapAt[T.k],
    R = S.rigs[T.k].R;
  for (let j = 1; j <= n; j++) {
    const t = S.pos - step * j;
    if (t < t0 || t > t1) continue;
    const p = armPose(T, at, t, T.rest, POSE);
    draw(armPoint(T, meAt(at, t), s.ang, R, p.tip - back, p.ang, A, riseAt(T, at, t), p.dive), 1 - j / (n + 1));
  }
}

/** ハンマー: 振り下ろす頭の残像（頭の通った所に残る、やわらかい光の弧）。当たる前から出る */
function hammerTrail(S: FxScene, T: ArmTrack, s: Strike): void {
  const R = S.rigs[T.k].R;
  trail(S, T, s, s.f - H_DOWN, s.f, 5, 0.2, HEAD, (p, k) => S.fx.glow(p.x, p.y, p.h, R * 1.7, HAMMER, 0.55 * k));
}

/** ハンマーが叩いた所。返り値は画面の揺れ */
function hammerHit(S: FxScene, T: ArmTrack, s: Strike, v: number): number {
  if (v >= 16) return 0;
  const X = S.fx,
    R = S.rigs[T.k].R,
    foeR = S.rigs[s.to]?.R ?? R,
    // 頭の真ん中の下（頭が載った所）
    c = armPoint(T, s, s.ang, R, s.len - HEAD, s.lift, A, s.rise, s.dive),
    h = s.h * R,
    seed = s.f * 7.3 + T.k * 31,
    sx = -Math.sin(s.ang),
    sy = Math.cos(s.ang);
  if (!s.hit) {
    // 外れ: 床を叩く。小さな輪とほこりだけ（宙で外したら、床には届かない。残像だけ）
    if (s.h > 0.3) return 0;
    X.ring(c.x, c.y, R * 1.9, v / 8, HAMMER, 1.2, 0.8);
    X.flash(tmp.set(c.x - 300, 2, c.y - 300), R * 0.3, v / 4, HAMMER);
    for (let j = 0; j < 3; j++) {
      const an = s.ang + (j - 1) * 1.6;
      X.puff(c.x + Math.cos(an) * R * 0.5, c.y + Math.sin(an) * R * 0.5, 2, R * 0.3, v / 11, seed + j * 3.7, DUST, 9);
    }
    return 0.14 * Math.max(0, 1 - v / 5);
  }
  const col = s.crit ? CRIT : sparkColor(s.g, false),
    n = Math.min(8, 3 + Math.floor(s.dmg / 8));
  X.flash(tmp.set(c.x - 300, h + 1, c.y - 300), R * 0.5, v / 5, HAMMER);
  X.star(c.x, c.y, h + 3, Math.min(30, 9 + s.dmg * 0.45), v / 9, seed, col);
  // 鉄の頭がぶつかった火花は、頭の幅の左右へ散る
  X.sparkBurst(c.x, c.y, h, sx, sy, v / 11, seed, n, col);
  X.sparkBurst(c.x, c.y, h, -sx, -sy, v / 11, seed + 9, n, col);
  X.flare(c.x, c.y, h + 12, col, Math.min(1, 0.25 + s.dmg / 50) * Math.max(0, 1 - v / 5));
  if (s.top) {
    // 上から床へ押し込んだ: 相手の足もとから輪が二重に広がり、ほこりが立つ
    const foe = S.snapAt[s.to][s.f];
    X.ring(foe.x, foe.y, foeR * 2.6, v / 9, HAMMER, 1.4);
    if (v >= 2) X.ring(foe.x, foe.y, foeR * 3.8, (v - 2) / 11, '#FFFFFF', 1.2, 0.6);
    if (v >= 1)
      for (let j = 0; j < 5; j++) {
        const an = s.ang + (j - 2) * 1.15 + hash01(seed + j) * 0.5;
        X.puff(
          foe.x + Math.cos(an) * foeR * 1.05,
          foe.y + Math.sin(an) * foeR * 1.05,
          2,
          foeR * 0.36,
          (v - 1) / 13,
          seed + j * 3.7,
          DUST,
          10,
        );
      }
  } else X.ring(c.x, c.y, R * 2.2, v / 8, HAMMER, h);
  return 0.3 * Math.max(0, 1 - v / 6);
}

/** くいうちバンカー: 打った瞬間の光・刺さった所・打った後の煙。返り値は画面の揺れ（いちばん重い一撃） */
function pileFx(S: FxScene, T: ArmTrack, s: Strike, v: number): number {
  if (v >= 34) return 0;
  const X = S.fx,
    rig = S.rigs[T.k],
    R = rig.R,
    me = s,
    cos = Math.cos(s.ang),
    sin = Math.sin(s.ang),
    seed = s.f * 7.3 + T.k * 31,
    tip = armPoint(T, me, s.ang, R, s.len, s.lift, A, s.rise, s.dive),
    // 筒の口（杭が出る所）
    mouth = armPoint(T, me, s.ang, R, T.px + 1.25, s.lift, B, s.rise, s.dive),
    // 宙から斜め下へ打ち下ろした（杭が床へ向かう）
    down = s.dive > 0.2;
  let shake = 0;
  // 打った瞬間: 筒の口から先まで、杭に沿う白い光。筒の口も光る。斜めの杭は、光の粒を並べる
  if (v < 3 && !down)
    X.streak(
      tip.x,
      tip.y,
      tip.h,
      s.ang,
      Math.hypot(tip.x - mouth.x, tip.y - mouth.y),
      R * 0.22 * (1 - v / 3),
      '#FFFFFF',
    );
  else if (v < 3)
    for (let j = 1; j <= 4; j++) {
      const k = j / 5;
      X.glow(
        mouth.x + (tip.x - mouth.x) * k,
        mouth.y + (tip.y - mouth.y) * k,
        mouth.h + (tip.h - mouth.h) * k,
        R * 1.3,
        '#FFFFFF',
        0.8 * (1 - v / 3),
      );
    }
  X.flash(tmp.set(mouth.x - 300, mouth.h, mouth.y - 300), R * 0.45, v / 5, PILE);
  if (s.hit) {
    const foeR = S.rigs[s.to]?.R ?? R,
      foe = S.snapAt[s.to][s.f],
      h = s.h * R,
      col = s.crit ? CRIT : PILE,
      // 刺さった所（体の縁）と、背中へ抜ける所
      at = Math.max(s.edge, T.px) * R,
      ex = me.x + cos * at,
      ey = me.y + sin * at,
      qx = me.x + cos * s.far * R,
      qy = me.y + sin * s.far * R;
    if (v < 7 && !down) {
      // 背中へ突き抜ける光: 刺さった所から、相手の背中の先まで伸びる（打ち下ろしは床へ抜けるので出さない）
      const out = (s.far + 2.2 * Math.min(1, (v + 1) / 2)) * R,
        w = R * 0.36 * (1 - v / 7);
      X.streak(me.x + cos * out, me.y + sin * out, h, s.ang, out - at, w, PILE);
      X.streak(me.x + cos * out, me.y + sin * out, h, s.ang, out - at, w * 0.45, '#FFFFFF');
    }
    X.flash(tmp.set(ex - 300, h, ey - 300), R * 0.6, v / 5, PILE);
    X.star(ex, ey, h + 3, Math.min(30, 9 + s.dmg * 0.45), v / 9, seed, col);
    if (!down) X.sparkBurst(qx, qy, h, cos, sin, v / 12, seed, 10, PILE);
    X.sparkBurst(ex, ey, h, -cos, -sin, v / 9, seed + 5, 4, col);
    X.ring(ex, ey, foeR * 2.8, v / 8, '#FFFFFF', h);
    if (v >= 1.5) X.ring(foe.x, foe.y, foeR * 4.4, (v - 1.5) / 12, PILE, 1.2);
    X.flare(ex, ey, h + 14, PILE, Math.max(0, 1 - v / 6) * 1.2);
    if (s.guard) {
      // 構えた盾を貫いた: 紫の破片が散り、紫の輪が開く
      X.debris(ex, ey, h, v / 22, seed + 3, 6, SHARDS, 2.4, 1.2);
      X.ring(ex, ey, foeR * 2.4, v / 7, READ, h * 0.6);
    }
    shake = 0.6 * Math.max(0, 1 - v / 8);
  }
  // 打った後: 筒の口から煙（いまの筒の位置から、3 つ続けて）
  if (v >= 3) {
    rig.barrel.localToWorld(tmp.set(1.25 * R, 0.1 * R, 0));
    for (let j = 0; j < 3; j++) {
      const age = (v - 3 - j * 6) / 13;
      if (age >= 0) X.puff(tmp.x + 300, tmp.z + 300, tmp.y, R * 0.3, age, seed + j * 3.3, SMOKE, 16);
    }
  }
  return shake;
}

/** うちあげアーム: 掬い上げる爪の残像と、掬った所。返り値は画面の揺れ */
function upperFx(S: FxScene, T: ArmTrack, s: Strike, v: number): number {
  if (v >= 12) return 0;
  const X = S.fx,
    R = S.rigs[T.k].R,
    seed = s.f * 7.3 + T.k * 31;
  // 爪の残像: 下から上へ、弧に沿って
  trail(S, T, s, s.f, s.f + U_UP + 0.5, 5, 0.25, 0, (p, k) => X.glow(p.x, p.y, p.h, R * 1.5, UPPER, 0.6 * k));
  if (!s.hit) return 0;
  // 掬った所（爪の先が床の近くにあった所）
  const c = armPoint(T, s, s.ang, R, s.len, s.lift, B, s.rise, s.dive);
  const col = s.crit ? CRIT : sparkColor(s.g, false),
    sx = -Math.sin(s.ang) * R * 0.45,
    sy = Math.cos(s.ang) * R * 0.45;
  X.flash(tmp.set(c.x - 300, c.h + 2, c.y - 300), R * 0.5, v / 5, UPPER);
  X.star(c.x, c.y, c.h + 5, Math.min(30, 8 + s.dmg * 0.45), v / 8, seed, col);
  X.sparkBurst(c.x, c.y, c.h, 0, 0, v / 10, seed, 6, col);
  X.puff(c.x + sx, c.y + sy, 2, R * 0.3, v / 11, seed, DUST, 12);
  X.puff(c.x - sx, c.y - sy, 2, R * 0.3, v / 11, seed + 4.1, DUST, 12);
  X.flare(c.x, c.y, c.h + 12, col, Math.min(1, 0.25 + s.dmg / 50) * Math.max(0, 1 - v / 5));
  return 0.2 * Math.max(0, 1 - v / 5);
}

/** 近接の演出を積む。返り値は画面の揺れ（0〜1） */
export function meleeFx(S: FxScene): number {
  const X = S.fx,
    frac = S.pos - S.i;
  let shake = 0;
  // 動きのある近接（ハンマー・バンカー・アーム）: 振りの並びから描く。いちばん新しい振りと、ハンマーは次の振りの残像
  for (const T of S.arms) {
    if (!T) continue;
    const idx = lastStrike(T.strikes, S.pos),
      P = T.strikes[idx] as Strike | undefined,
      N = T.strikes[idx + 1] as Strike | undefined,
      v = P ? S.pos - P.f + S.post * FPS : 0;
    if (T.move === 'hammer') {
      if (N) hammerTrail(S, T, N);
      if (P && !S.post) hammerTrail(S, T, P);
    }
    if (!P) continue;
    const out =
      T.move === 'hammer' ? hammerHit(S, T, P, v) : T.move === 'pile' ? pileFx(S, T, P, v) : upperFx(S, T, P, v);
    shake = Math.max(shake, out);
  }
  // ドリル: 出来事から（最近 SPAN フレーム）
  for (let f = Math.max(0, S.i - SPAN + 1); f <= S.i; f++)
    for (const e of S.evAt[f] ?? []) {
      if (e.from === undefined || e.kind !== 'main' || e.boom || e.fire) continue;
      const who = e.from,
        rig = S.rigs[who],
        me = S.snaps[who];
      if (!rig || !me || MAIN_LOOKS[S.builds[who]?.main]?.strike !== 'drill') continue;
      const ago = S.i - f + frac,
        seed = e.f * 7.3 + who * 31,
        h = muzzleAt(rig, 0, tmp).y,
        R = rig.R,
        // ドリルの刃先が相手の体に食い込む所（体の縁）で、ぐりぐり回る光の渦と、左右へ削り散る火花（hisato 2026-12-12: 見えない）。
        // 外れは渦だけ小さく出す
        from = Math.atan2(e.ty - (e.sy ?? me.y), e.tx - (e.sx ?? me.x)),
        fr = S.rigs[hitOf(e, S.rigs.length)]?.R ?? R,
        cx = e.tx - Math.cos(from) * fr * 0.9,
        cy = e.ty - Math.sin(from) * fr * 0.9,
        hit = !!e.hit,
        k1 = Math.max(0, 1 - ago / 10);
      if (k1 > 0) {
        const rr = R * (hit ? 0.9 : 0.55) * (0.6 + 0.4 * k1);
        for (let k = 0; k < 3; k++) {
          const an = ago * 1.4 + (k * Math.PI * 2) / 3 + hash01(seed) * 6,
            x = cx + Math.cos(an) * rr,
            y = cy + Math.sin(an) * rr;
          X.streak(x, y, h, an + Math.PI / 2, rr * 1.3, R * 0.16 * k1, DRILL);
          X.streak(x, y, h, an + Math.PI / 2, rr * 0.8, R * 0.07 * k1, '#FFFFFF');
        }
      }
      if (hit) {
        // 刃に沿って左右へ削り散る火花（2方向）と、食い込む所の熱い光
        for (const side of [1, -1])
          X.sparkBurst(cx, cy, h, -Math.sin(from) * side, Math.cos(from) * side, ago / 12, seed + side * 5, 7, DRILL);
        X.sparkBurst(cx, cy, h, -Math.cos(from), -Math.sin(from), ago / 10, seed + 17, 4, '#FFF3C4');
        X.glow(cx, cy, h, R * 2.2, DRILL, k1 * 0.95);
        if (ago < 4) X.flash(tmp.set(cx - 300, h, cy - 300), R * 0.6, ago / 4, '#FFF3C4');
      }
    }
  return shake;
}
