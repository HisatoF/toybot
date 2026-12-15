/**
 * 近接の主武器の演出。振りの跡と、当たった所の手応えを、武器ごとの形で見せる
 * （hisato 2026-12-08: くいうちバンカーなど発動が見えづらい／2026-12-12:「ハンマーなどは特にパーツそのものの動きと、エフェクトも大事」）。
 * 武器そのものが相手の体まで動く（melee-pose.ts）ので、演出は「武器が触れた所」に出す。ふつうの命中の星・光は、
 * この武器の当たりでは出さない（fx-impact.ts。二重にしない）。クリティカルの輪・盾の弧・横や背後の輪・破片など、意味のある物はそのまま。
 * - ぶんぶんハンマー: 太い山吹色の振り下ろし → 叩いた所の星と左右へ散る火花。上から載ったら、床に広がる二重の輪とほこり（相手は一瞬つぶれる）
 * - くいうちバンカー（いちばん重い）: 杭に沿う白い光 → 刺さった所の星、背中へ突き抜ける光と出口の火花、二重の輪。
 *   盾を貫いたら紫の破片。打った後は筒の口から煙
 * - うちあげアーム: 掬った所の星とほこり → 下から跳ね上がる水色の弧（浮き上がりの輪と光の柱は fx-director.ts の launch）
 * - ぐりぐりドリル: 刃先が食い込む相手の体の縁で、回る光の渦と左右へ削り散る火花（刃そのものも回る）
 * 外れは小さく: ハンマーは床を叩く輪とほこり、バンカーは杭に沿う光と煙だけ、アームは爪の残像だけ。
 * 記録の出来事と再生位置だけから決める（ADR-111）。振りの並びと姿は melee-track.ts・melee-pose.ts（S.arms）、ドリルは出来事から引く。
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { hash01, sparkColor } from './fx';
import { CRIT, READ, type FxScene } from './fx-event';
import { hitRadius } from './impact';
import { H_DOWN, U_UP, armPoint, armPose, lastStrike, riseAt } from './melee-pose';
import type { ArmPose, ArmTrack, Strike } from './melee-track';
import { HEAD_RADIUS } from './hammer-head';
import { muzzleAt } from './shots';
import { MAIN_LOOKS } from './vehicle-arms';
import { hitOf } from './team';
import { FPS } from './track';
import { fxMotion } from './motion';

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
  POSE: ArmPose = { ang: 0, headTilt: 0, tip: 0, kick: 0, up: 0, turn: 0, dive: 0, aim: 0 };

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

/** 振り下ろしは頭の中央、振り上げは爪先の通った弧を描く。履歴をためず、姿を取り直すので巻き戻しでも同じ線になる。 */
function swingTrail(S: FxScene, T: ArmTrack, s: Strike): void {
  if (fxMotion.calm) return;
  const hammer = T.move === 'hammer',
    now = S.pos + S.post * FPS,
    span = hammer ? 1.6 : 2,
    start = Math.max(0, hammer ? s.f - H_DOWN : s.f, now - span),
    end = Math.min(now, hammer ? s.f : s.f + U_UP);
  if (start >= end) return;
  const at = S.snapAt[T.k],
    R = S.rigs[T.k].R,
    back = hammer ? HEAD_RADIUS : 0,
    color = hammer ? '#FFAD26' : '#36CEF4',
    // 頭の横幅と爪の縁から、少し短い白い筆跡を引く
    side = R * (hammer ? HEAD_RADIUS : -0.24),
    dx = -Math.sin(s.ang) * side,
    dy = Math.cos(s.ang) * side;
  const steps = 6;
  for (let j = 0; j <= steps; j++) {
    const t = start + ((end - start) * j) / steps,
      p = armPose(T, at, t, T.rest, POSE),
      me = meAt(at, t);
    // 砲がよそを向いている場合も、振りの起点を当たりの絵にそろえる
    me.x += s.x - at[s.f].x;
    me.y += s.y - at[s.f].y;
    const a = j % 2 ? A : B,
      b = armPoint(T, me, s.ang, R, p.tip - back, p.ang, j % 2 ? B : A, riseAt(T, at, t), p.dive);
    if (!j) continue;
    // 尾を細く抜き、振り終えたら頭からも薄くする
    const k = 1 - (now - t) / span,
      w = R * (hammer ? 0.56 : 0.32) * k;
    S.fx.ribbon(a.x, a.y, a.h, b.x, b.y, b.h, w, color, 0.9 * k);
    if (j >= 3) S.fx.ribbon(a.x + dx, a.y + dy, a.h, b.x + dx, b.y + dy, b.h, w * 0.28, hammer ? '#FFF9E7' : UPPER, k);
  }
}

/** 打面の両脇から扇状に走る衝撃。中心が頭に隠れても、打った瞬間を両側に残す。 */
function hammerBurst(
  X: FxScene['fx'],
  s: Strike,
  x: number,
  y: number,
  h: number,
  R: number,
  age: number,
  color: string,
) {
  if (age >= 1) return;
  const open = 1 - (1 - age) ** 3,
    fade = 1 - age * age;
  const size = R * (s.g ? 0.76 : s.crit ? 1.08 : 0.95);
  for (const side of [-1, 1]) {
    for (let j = -1; j <= 1; j++) {
      const a = s.ang + side * (Math.PI / 2 + j * 0.59);
      const dx = Math.cos(a) * size,
        dy = Math.sin(a) * size;
      const tip = (j === 0 ? 1.55 : 1.16) + open * (j === 0 ? 0.92 : 0.8);
      const base = tip - (j === 0 ? 1.22 : 0.82) * (1 - age);
      const lift = R * (j === 0 ? 0.24 : 0.42);
      X.ribbon(
        x + dx * base,
        y + dy * base,
        h + lift * base,
        x + dx * tip,
        y + dy * tip,
        h + lift * tip,
        size * (j === 0 ? 0.32 : 0.18) * fade,
        j === 0 ? color : '#FFF6DC',
        fade,
        0,
      );
    }
  }
}

/** ハンマーが叩いた所。返り値は画面の揺れ */
function hammerHit(S: FxScene, T: ArmTrack, s: Strike, v: number): number {
  if (v >= 16) return 0;
  const X = S.fx,
    R = S.rigs[T.k].R,
    // 頭の真ん中の下（頭が載った所）
    c = armPoint(T, s, s.ang, R, s.len - HEAD_RADIUS, s.lift, A, s.rise, s.dive),
    h = s.h * R,
    seed = s.f * 7.3 + T.k * 31,
    sx = -Math.sin(s.ang),
    sy = Math.cos(s.ang);
  if (!s.hit) {
    // 外れ: 床を叩く。小さな輪とほこりだけ（宙で外したら、床には届かない。残像だけ）
    if (s.h > 0.3) return 0;
    X.ring(c.x, c.y, R * 1.9, v / 8, HAMMER, 1.2, 0.8);
    if (fxMotion.calm) return 0;
    X.flash(tmp.set(c.x - 300, 2, c.y - 300), R * 0.3, v / 4, HAMMER);
    for (let j = 0; j < 3; j++) {
      const an = s.ang + (j - 1) * 1.6;
      X.puff(c.x + Math.cos(an) * R * 0.5, c.y + Math.sin(an) * R * 0.5, 2, R * 0.3, v / 11, seed + j * 3.7, DUST, 9);
    }
    return 0.14 * Math.max(0, 1 - v / 5);
  }
  const col = s.crit ? CRIT : sparkColor(s.g, false),
    n = Math.min(5, 2 + Math.floor(s.dmg / 10));
  X.star(c.x, c.y, h + 3, Math.min(30, 9 + s.dmg * 0.45), v / 9, seed, col);
  if (fxMotion.calm) return 0;
  hammerBurst(X, s, c.x, c.y, h + 3, R, v / 8, col);
  X.flash(tmp.set(c.x - 300, h + 1, c.y - 300), R * 0.42, v / 4, col);
  // 鉄の頭がぶつかった火花は、頭の幅の左右へ散る
  const edge = HEAD_RADIUS * R;
  X.sparkBurst(c.x + sx * edge, c.y + sy * edge, h, sx, sy, v / 11, seed, n, col);
  X.sparkBurst(c.x - sx * edge, c.y - sy * edge, h, -sx, -sy, v / 11, seed + 9, n, col);
  X.flare(c.x, c.y, h + 12, col, Math.min(1, 0.25 + s.dmg / 50) * Math.max(0, 1 - v / 5));
  const radius = hitRadius(s.dmg);
  if (s.top) {
    // ほこりの出る位置は相手の足もと。輪とほこりの大きさは一撃の重さでそろえる。
    const foe = S.snapAt[s.to][s.f],
      rim = (S.rigs[s.to]?.R ?? R) * 1.05;
    X.ring(foe.x, foe.y, radius * 0.8, v / 9, s.g ? READ : HAMMER, 1.4);
    if (v >= 2) X.ring(foe.x, foe.y, radius, (v - 2) / 11, '#FFFFFF', 1.2, 0.6);
    if (v >= 1)
      for (let j = 0; j < 5; j++) {
        const an = s.ang + (j - 2) * 1.15 + hash01(seed + j) * 0.5;
        X.puff(
          foe.x + Math.cos(an) * rim,
          foe.y + Math.sin(an) * rim,
          2,
          radius * 0.18,
          (v - 1) / 13,
          seed + j * 3.7,
          DUST,
          10,
        );
      }
  } else X.ring(c.x, c.y, radius, v / 8, s.g ? READ : HAMMER, h);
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
  // 杭の高さの差も含めて一直線に抜く。打ち下ろしも同じ描き方
  if (v < 3 && !fxMotion.calm) {
    const k = 1 - v / 3;
    X.ribbon(mouth.x, mouth.y, mouth.h, tip.x, tip.y, tip.h, R * 0.38 * k, '#FFAD26', k);
    X.ribbon(mouth.x, mouth.y, mouth.h, tip.x, tip.y, tip.h, R * 0.17 * k, '#FFFFFF', k);
  }
  if (!fxMotion.calm) X.flash(tmp.set(mouth.x - 300, mouth.h, mouth.y - 300), R * 0.32, v / 4, PILE);
  if (s.hit) {
    const radius = hitRadius(s.dmg),
      foe = S.snapAt[s.to][s.f],
      h = s.h * R,
      col = s.crit ? CRIT : PILE,
      // 刺さった所（体の縁）と、背中へ抜ける所
      at = Math.max(s.edge, T.px) * R,
      ex = me.x + cos * at,
      ey = me.y + sin * at,
      qx = me.x + cos * s.far * R,
      qy = me.y + sin * s.far * R;
    X.star(ex, ey, h + 3, Math.min(30, 9 + s.dmg * 0.45), v / 9, seed, col);
    if (s.guard) X.ring(ex, ey, radius * 0.65, v / 7, READ, h * 0.6);
    if (fxMotion.calm) return 0;
    if (v < 7 && !down) {
      // 背中へ突き抜ける光: 刺さった所から、相手の背中の先まで伸びる（打ち下ろしは床へ抜けるので出さない）
      const out = (s.far + 2.2 * Math.min(1, (v + 1) / 2)) * R,
        w = R * 0.36 * (1 - v / 7);
      X.ribbon(ex, ey, h, me.x + cos * out, me.y + sin * out, h, w, '#FFC54D', 1 - v / 7);
      X.streak(me.x + cos * out, me.y + sin * out, h, s.ang, out - at, w * 0.5, '#FFFFFF');
    }
    if (!down) X.sparkBurst(qx, qy, h, cos, sin, v / 12, seed, 6, PILE);
    X.sparkBurst(ex, ey, h, -cos, -sin, v / 9, seed + 5, 3, col);
    X.ring(ex, ey, radius * 0.8, v / 8, '#FFFFFF', h);
    if (v >= 1.5) X.ring(foe.x, foe.y, radius, (v - 1.5) / 12, PILE, 1.2);
    X.flare(ex, ey, h + 14, PILE, Math.max(0, 1 - v / 6) * 1.2);
    if (s.guard) X.debris(ex, ey, h, v / 22, seed + 3, 6, SHARDS, 2.4, 1.2);
    shake = 0.6 * Math.max(0, 1 - v / 8);
  }
  // 打った後: 筒の口から煙（いまの筒の位置から、3 つ続けて）
  if (v >= 3 && !fxMotion.calm) {
    tmp.set(1.25 * R, 0.1 * R, 0).applyMatrix4(rig.barrel.matrixWorld);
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
  swingTrail(S, T, s);
  if (!s.hit) return 0;
  // 掬った所（爪の先が床の近くにあった所）
  const c = armPoint(T, s, s.ang, R, s.len, s.lift, B, s.rise, s.dive);
  const col = s.crit ? CRIT : sparkColor(s.g, false),
    sx = -Math.sin(s.ang) * R * 0.45,
    sy = Math.cos(s.ang) * R * 0.45;
  X.star(c.x, c.y, c.h + 5, Math.min(30, 8 + s.dmg * 0.45), v / 8, seed, col);
  if (fxMotion.calm) return 0;
  X.sparkBurst(c.x, c.y, c.h, 0, 0, v / 10, seed, 4, col);
  X.puff(c.x + sx, c.y + sy, 2, R * 0.3, v / 11, seed, DUST, 12);
  X.puff(c.x - sx, c.y - sy, 2, R * 0.3, v / 11, seed + 4.1, DUST, 12);
  X.flare(c.x, c.y, c.h + 12, col, Math.min(1, 0.25 + s.dmg / 50) * Math.max(0, 1 - v / 5));
  return 0.2 * Math.max(0, 1 - v / 5);
}

/** 刃先を軸に巻きつく 2 本の短いらせん。根元は細く、先端にだけ白を差す。 */
function drillSpiral(
  X: FxScene['fx'],
  x: number,
  y: number,
  h: number,
  ang: number,
  r: number,
  phase: number,
  k: number,
): void {
  const dx = Math.cos(ang),
    dy = Math.sin(ang);
  for (let side = 0; side < 2; side++) {
    for (let j = 0; j <= 5; j++) {
      const u = j / 5,
        a = phase + side * Math.PI + u * 2.35,
        radius = r * (0.52 + 0.48 * u),
        along = (u - 0.5) * r,
        across = Math.cos(a) * radius,
        bx = x + dx * along - dy * across,
        by = y + dy * along + dx * across,
        bh = h + Math.sin(a) * radius;
      if (j) X.ribbon(A.x, A.y, A.h, bx, by, bh, r * 0.26 * u, j === 5 ? PILE : DRILL, k * (0.4 + 0.6 * u));
      A.x = bx;
      A.y = by;
      A.h = bh;
    }
  }
}

/** 近接の演出を積む。返り値は画面の揺れ（0〜1） */
export function meleeFx(S: FxScene): number {
  const X = S.fx,
    now = S.pos + S.post * FPS;
  let shake = 0;
  // 動きのある近接（ハンマー・バンカー・アーム）: 振りの並びから描く。いちばん新しい振りと、ハンマーは次の振りの残像
  for (const T of S.arms) {
    if (!T) continue;
    const idx = lastStrike(T.strikes, S.pos),
      P = T.strikes[idx] as Strike | undefined,
      N = T.strikes[idx + 1] as Strike | undefined,
      v = P ? now - P.f : 0;
    if (T.move === 'hammer') {
      if (N) swingTrail(S, T, N);
      if (P) swingTrail(S, T, P);
    }
    if (!P) continue;
    const out =
      T.move === 'hammer' ? hammerHit(S, T, P, v) : T.move === 'pile' ? pileFx(S, T, P, v) : upperFx(S, T, P, v);
    shake = Math.max(shake, out);
  }
  // ドリル: 出来事から（最近 SPAN フレーム）
  for (let f = Math.max(0, Math.floor(now) - SPAN + 1); f <= S.i; f++)
    for (const e of S.evAt[f] ?? []) {
      if (e.from === undefined || e.kind !== 'main' || e.boom || e.fire) continue;
      const who = e.from,
        rig = S.rigs[who],
        me = S.snaps[who];
      if (!rig || !me || MAIN_LOOKS[S.builds[who]?.main]?.strike !== 'drill') continue;
      const ago = now - f,
        seed = e.f * 7.3 + who * 31,
        h = muzzleAt(rig, 0, tmp).y,
        R = rig.R,
        // ドリルの刃先が相手の体に食い込む所（体の縁）で、ぐりぐり回る光の渦と、左右へ削り散る火花（hisato 2026-12-12: 見えない）。
        // 外れは渦だけ小さく出す
        from = Math.atan2(e.ty - (e.sy ?? me.y), e.tx - (e.sx ?? me.x)),
        fr = S.rigs[hitOf(e, S.rigs.length)]?.R ?? R,
        cx = e.tx - Math.cos(from) * fr * 0.9,
        cy = e.ty - Math.sin(from) * fr * 0.9,
        // 装甲で弾かれたら刃の軌跡だけを残し、接触は fx-impact の火花に任せる。
        hit = !!e.hit && !e.ar,
        k1 = Math.max(0, 1 - ago / 10);
      if (fxMotion.calm) {
        if (hit) X.star(cx, cy, h, R * 0.72, ago / 8, seed, e.crit ? CRIT : e.g ? READ : DRILL);
        continue;
      }
      if (k1 > 0) {
        const rr = R * (hit ? 0.95 : 0.52) * (0.6 + 0.4 * k1);
        drillSpiral(X, cx, cy, h, from, rr, ago * 0.86 + hash01(seed) * 6, k1);
      }
      if (hit) {
        // 刃に沿って左右へ削り散る火花（2方向）と、食い込む所の熱い光
        for (const side of [1, -1])
          X.sparkBurst(cx, cy, h, -Math.sin(from) * side, Math.cos(from) * side, ago / 12, seed + side * 5, 4, DRILL);
        X.glow(cx, cy, h, R * 1.7, DRILL, k1 * 0.65);
        if (ago < 4) X.flash(tmp.set(cx - 300, h, cy - 300), R * 0.38, ago / 4, PILE);
      }
    }
  return shake;
}
