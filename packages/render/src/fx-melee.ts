/**
 * 近接の主武器の「発動」の演出（hisato 指摘 2026-12-08: くいうちバンカーなど発動が見えづらい）。
 * 弾や光の出ない近接は、当たっても外れても振った瞬間が分かりにくい。振った・打ち込んだ瞬間に、武器ごとの形で一瞬だけ見せる。
 * - くいうちバンカー: 砲口から相手へ白い杭の光が突き抜け、先で衝撃の輪が二重に開く（盾も貫く一撃らしく大きく）
 * - ぶんぶんハンマー: 砲口から相手までの光と、腕が届いた所に弧を描く光、床に広がる輪
 * - ぐりぐりドリル: 刃先が食い込む相手の体の縁で、回る光の渦と左右へ削り散る火花（刃そのものも回る。view.ts）
 * - そのほか（うちあげアームなど）: 砲口から相手までの光
 * どれも光は砲口から相手まで届く長さ（近接の射程は見た目の腕より長いので、届いた分が見えるように。hisato 2026-12-11）
 * 記録の出来事（近接の主武器の当たり・外れ）と再生位置だけから決める（ADR-111）。形は主武器の見た目の表（MAIN_LOOKS の strike）で引く。
 */
import * as THREE from 'three';
import { hash01 } from './fx';
import type { FxEvent, FxScene } from './fx-event';
import { muzzleAt } from './shots';
import { MAIN_LOOKS } from './vehicle-arms';
import { hitOf } from './team';
import type { VehicleRig } from './vehicle';

/** 発動の演出を出しておく長さ（フレーム） */
const SPAN = 12;
const PILE = '#FFF3C4';
const HAMMER = '#FFE08A';
const DRILL = '#FFB061';
const tmp = new THREE.Vector3();

/** 近接の主武器が振られた出来事なら、その演出の形（当たり・外れ。命中は hit・dmg、外れは hit:false） */
const strikeOf = (e: FxEvent, S: FxScene) =>
  e.from !== undefined && e.kind === 'main' && !e.boom && !e.fire && S.builds[e.from]
    ? MAIN_LOOKS[S.builds[e.from].main]?.strike
    : undefined;

/** 近接の武器を振った瞬間に砲身を前へ突き出す量（view.ts）。腕の先（砲口）が相手の体に届くまで（当たりは腕の先が触れたとき。ADR-229）。最小でも少し出す */
export const thrustOf = (rig: VehicleRig, d: number, foeR: number): number =>
  Math.max(0.48, (d - foeR - rig.muzzles[0].x) / rig.R) / 0.3;

/** k 番のマシンが、i フレームまでの 0.4 秒に近接の主武器を振ったか（ドリルの刃を速く回す。view.ts） */
export function grinding(evAt: Pick<FxEvent, 'from' | 'kind' | 'fire' | 'boom'>[][], i: number, k: number): boolean {
  for (let f = Math.max(0, i - 23); f <= i; f++)
    for (const e of evAt[f] ?? []) if (e.from === k && e.kind === 'main' && !e.fire && !e.boom) return true;
  return false;
}

/** 近接の発動の演出を積む。返り値は画面の揺れ（0〜1） */
export function meleeFx(S: FxScene): number {
  const X = S.fx,
    frac = S.pos - S.i;
  let shake = 0;
  for (let f = Math.max(0, S.i - SPAN + 1); f <= S.i; f++)
    for (const e of S.evAt[f] ?? []) {
      const main = strikeOf(e, S);
      if (!main) continue;
      const who = e.from!,
        rig = S.rigs[who],
        me = S.snaps[who];
      if (!rig || !me) continue;
      const ago = S.i - f + frac,
        a = ago / SPAN,
        seed = e.f * 7.3 + who * 31,
        p = muzzleAt(rig, 0, tmp),
        mx = p.x + 300,
        my = p.z + 300,
        h = p.y,
        ang = Math.atan2(e.ty - my, e.tx - mx),
        d = Math.hypot(e.tx - mx, e.ty - my),
        R = rig.R;
      if (main === 'pile') {
        // 杭が突き抜ける: 最初の数フレームで相手の背中の先まで伸びる白い光（盾も貫く一撃）と、先の衝撃
        const grow = Math.min(1, (ago + 1) / 2),
          L = (d + R * 3) * grow;
        if (ago < 9) {
          const w = R * 0.4 * (1 - ago / 9);
          X.streak(mx + Math.cos(ang) * L, my + Math.sin(ang) * L, h, ang, L, w, PILE);
          X.streak(mx + Math.cos(ang) * L, my + Math.sin(ang) * L, h, ang, L, w * 0.45, '#FFFFFF');
        }
        X.ring(e.tx, e.ty, R * 2.6, ago / 8, '#FFFFFF', h);
        if (ago < 8) X.streak(e.tx, e.ty, h, 0, R * 4 * (1 - ago / 8), R * 0.3 * (1 - ago / 8), PILE, true);
        X.ring(e.tx, e.ty, R * 4.2, a, PILE, h * 0.5);
        if (ago < 6) X.flash(p, R * 0.5, ago / 6, PILE);
        X.glow(e.tx, e.ty, h, R * 5, PILE, Math.max(0, 1 - ago / 8) * 0.9);
        X.star(e.tx, e.ty, h + 4, R * 1.6, ago / 9, seed, PILE);
        X.flare(e.tx, e.ty, h + 14, PILE, Math.max(0, 1 - ago / 6) * 1.2);
        shake = Math.max(shake, 0.55 * Math.max(0, 1 - ago / 7));
      } else if (main === 'hammer') {
        // 弧を描いて振り下ろす: 体の前に扇の形の光を、短い光を何本か並べて描く
        // 弧は腕が届いた所（相手の体の手前）に描く。射程が長いと弧も遠くまで振られる（hisato 2026-12-11: 射程ぶん見えること）
        const reach = Math.max(R * 1.6, Math.hypot(e.tx - me.x, e.ty - me.y) - R * 0.6),
          sw = 0.32 * Math.min(1, (R * 1.6) / reach);
        if (ago < 6)
          X.streak(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, h, ang, d, R * 0.22 * (1 - ago / 6), HAMMER);
        if (ago < 8) {
          for (let k = -2; k <= 2; k++) {
            const an = ang + k * sw * (1 - a * 0.5),
              r = reach;
            X.streak(
              me.x + Math.cos(an) * r,
              me.y + Math.sin(an) * r,
              h,
              an + Math.PI / 2,
              R * 0.7,
              R * 0.16 * (1 - ago / 8),
              HAMMER,
            );
          }
        }
        X.ring(e.tx, e.ty, R * 3, ago / 10, HAMMER, 1.6);
        X.flare(e.tx, e.ty, h + 10, HAMMER, Math.max(0, 1 - ago / 6) * 0.8);
        shake = Math.max(shake, 0.3 * Math.max(0, 1 - ago / 6));
      } else if (main === 'drill') {
        // ドリルの刃先が相手の体に食い込む所（体の縁）で、ぐりぐり回る光の渦と、左右へ削り散る火花（hisato 2026-12-12: 見えない）。
        // ふつうの命中の光は相手の中心に出るので、縁に出して見分ける。外れは渦だけ小さく出す
        const from = Math.atan2(e.ty - (e.sy ?? me.y), e.tx - (e.sx ?? me.x)),
          fr = S.rigs[hitOf(e, S.rigs.length)]?.R ?? R,
          cx = e.tx - Math.cos(from) * fr * 0.9,
          cy = e.ty - Math.sin(from) * fr * 0.9,
          hit = !!e.hit,
          k1 = Math.max(0, 1 - ago / 10);
        if (k1 > 0) {
          const arms = 3,
            rr = R * (hit ? 0.9 : 0.55) * (0.6 + 0.4 * k1);
          for (let k = 0; k < arms; k++) {
            const an = ago * 1.4 + (k * Math.PI * 2) / arms + hash01(seed) * 6;
            X.streak(
              cx + Math.cos(an) * rr,
              cy + Math.sin(an) * rr,
              h,
              an + Math.PI / 2,
              rr * 1.3,
              R * 0.16 * k1,
              DRILL,
            );
            X.streak(
              cx + Math.cos(an) * rr,
              cy + Math.sin(an) * rr,
              h,
              an + Math.PI / 2,
              rr * 0.8,
              R * 0.07 * k1,
              '#FFFFFF',
            );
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
      } else if (ago < 6) {
        // そのほかの近接: 砲口から相手まで、腕が届いた長さの光（射程ぶん見える）
        X.streak(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, h, ang, d, R * 0.2 * (1 - ago / 6), HAMMER);
      }
    }
  return shake;
}
