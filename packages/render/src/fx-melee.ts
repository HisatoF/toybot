/**
 * 近接の主武器の「発動」の演出（hisato 指摘 2026-12-08: くいうちバンカーなど発動が見えづらい）。
 * 弾や光の出ない近接は、当たっても外れても振った瞬間が分かりにくい。振った・打ち込んだ瞬間に、武器ごとの形で一瞬だけ見せる。
 * - くいうちバンカー: 砲口から相手へ白い杭の光が突き抜け、先で衝撃の輪が二重に開く（盾も貫く一撃らしく大きく）
 * - ぶんぶんハンマー: 砲口から相手までの光と、腕が届いた所に弧を描く光、床に広がる輪
 * - ぐりぐりドリル: 砲口から先までの光と、先で回る火花の渦
 * - そのほか（うちあげアームなど）: 砲口から相手までの光
 * どれも光は砲口から相手まで届く長さ（近接の射程は見た目の腕より長いので、届いた分が見えるように。hisato 2026-12-11）
 * 記録の出来事（近接の主武器の当たり・外れ）と再生位置だけから決める（ADR-111）。形は主武器の見た目の表（MAIN_LOOKS の strike）で引く。
 */
import * as THREE from 'three';
import { hash01 } from './fx';
import type { FxEvent, FxScene } from './fx-event';
import { muzzleAt } from './shots';
import { MAIN_LOOKS } from './vehicle-arms';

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
        // 先で回る火花の渦。砲口から先まで、ドリルが伸びた跡の光（射程ぶん見える）
        if (ago < 5)
          X.streak(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, h, ang, d, R * 0.18 * (1 - ago / 5), DRILL);
        if (ago < 8)
          for (let k = 0; k < 3; k++) {
            const an = ago * 0.9 + k * 2.09 + hash01(seed) * 6;
            X.sparkBurst(e.tx, e.ty, h, Math.cos(an), Math.sin(an), a, seed + k, 4, DRILL);
          }
        X.glow(e.tx, e.ty, h, R * 2.6, DRILL, Math.max(0, 1 - ago / 8) * 0.7);
      } else if (ago < 6) {
        // そのほかの近接: 砲口から相手まで、腕が届いた長さの光（射程ぶん見える）
        X.streak(mx + Math.cos(ang) * d, my + Math.sin(ang) * d, h, ang, d, R * 0.2 * (1 - ago / 6), HAMMER);
      }
    }
  return shake;
}
