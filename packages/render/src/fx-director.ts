/**
 * 記録の出来事を演出に振り分ける（どの出来事に、どの演出を、どれだけ出すか）。
 * 粒の描き方は fx.ts と fx-toy.ts、マシンごとと決着の演出は fx-machines.ts、ここは「何が起きたらどう見せるか」を持つ。
 *
 * 決まりごと（ADR-111）:
 * - 記録（フレームと出来事）と再生位置だけから決める。状態を持たないので、巻き戻し・スロー・観戦で同じ絵
 * - 大きいことほど大きく: 小さな命中は火花と小さな星、大きな命中は大きな星・破片・揺れ、KO は閃光・歯車とばね・紙吹雪
 * - 色は陣営の色・溜めの黄・読みの紫・クリティカルの朱・白と、マシンの塗りの色（破片）だけ
 * - 山場では観客（crowd.ts）が跳ねる。盛り上がりもここで出来事から決める
 */
import * as THREE from 'three';
import { hash01, sparkColor } from './fx';
import { fireFx } from './fx-fire';
import { finaleFx, machineFx, paintsOf, specialFx } from './fx-machines';
import { fxMotion } from './motion';
import { quirkFx } from './fx-quirks';
import { meleeFx } from './fx-melee';
import { MAIN_LOOKS } from './vehicle-arms';
import { CRIT, READ, type FxEvent, type FxOut, type FxScene } from './fx-event';
import { GLOW, SIDE } from './look';
import { bodyHeight, muzzleAt, portAt, shotView, type ShotView } from './shots';
import { foeOf, hitOf, nearFoe } from './team';
import { FX_COLOR, specialFxOf } from './special-looks';
import { TOY_COLORS } from './stationery';

/** 横・背後からの当たり（ADR-169）: 体のまわりに、来た向きへ開く白黄の輪 */
const FLANK = '#FFE46A';
/** 回復の特殊チップの演出を出しておく長さ（フレーム。1.2 秒） */
const HEAL_SHOW = 36;

export type { FxEvent, FxScene } from './fx-event';

const tmp = new THREE.Vector3();
const sv: ShotView = { x: 0, y: 0, h: 0, room: 0 };
/** 返す入れ物（毎フレーム作らない） */
const result: FxOut = { shake: 0, cheer: 0 };

/** i までの最近 span フレームの出来事を、何フレーム前か（小数）つきで回す */
function recent(S: FxScene, span: number, fn: (e: FxEvent, ago: number) => void): void {
  const frac = S.pos - S.i;
  for (let f = Math.max(0, S.i - span + 1); f <= S.i; f++) for (const e of S.evAt[f] ?? []) fn(e, S.i - f + frac);
}

/** 1フレームぶんの演出を積む。返り値は画面の揺れと観客の盛り上がり（0〜1） */
export function drawEffects(S: FxScene): FxOut {
  const X = S.fx;
  X.begin(S.camera);
  let shake = 0,
    cheer = 0;
  const bump = (v: number) => (shake = Math.max(shake, v));

  // ---- 命中・爆発・読み勝ちなど（最近 16 フレーム）
  recent(S, 16, (e, ago) => {
    const seed = e.f * 13.7 + (e.from ?? 0) * 101 + (e.tx ?? 0) * 0.37;
    const tgt = Math.max(0, hitOf(e, S.rigs.length));
    if (quirkFx(X, e, ago, seed, bump)) return;
    if (e.hit && !e.boom && e.dmg) {
      const R = S.rigs[tgt]?.R ?? 17,
        h = R * 1.3;
      const col = e.crit ? CRIT : sparkColor(!!e.g, e.kind === 'reflected');
      const big = e.dmg >= 20 || !!e.crit;
      // 近接の主武器の命中は、武器が触れた所の演出（fx-melee.ts）で見せるので、中心の星と光は出さない（二重にしない）。
      // 腕や杭が相手の体まで動く武器（move）は、火花と白い輪も触れた所に出す
      const melee = e.kind === 'main' && e.from !== undefined ? MAIN_LOOKS[S.builds[e.from]?.main] : undefined,
        own = !!melee?.move;
      if (!own)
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
      // 命中の星: 「バン！」と開いて縮む。大きいほど大きく長く
      if (!melee?.strike) {
        X.star(e.tx, e.ty, h + 2, Math.min(30, 7 + e.dmg * 0.45), ago / (big ? 9 : 6), seed, col);
        const a = ago / (big ? 6 : 4);
        if (a < 1) X.glow(e.tx, e.ty, h, R * (big ? 4.6 : 2.8), col, (1 - a) * 0.9);
        X.flare(e.tx, e.ty, h + 12, col, Math.min(1, 0.25 + e.dmg / 50) * Math.max(0, 1 - ago / 5));
      }
      // からめ取る弾（網と綱そのものは props-snare.ts）: 網は白い輪が体へ縮んで閉じる。
      // ワイヤーは引かれている間、体の後ろから引く側へ速い線が流れる
      if (e.kind === 'net') X.ring(e.tx, e.ty, R * (3.4 - 2 * Math.min(1, ago / 5)), ago / 8, '#F6F0DC', h * 0.4);
      const by = S.snaps[e.from ?? 0],
        me = S.snaps[tgt];
      if (e.kind === 'wire' && ago < 9 && by && me) {
        const an = Math.atan2(by.y - me.y, by.x - me.x),
          L = R * 1.6 * (1 - ago / 9);
        for (const off of [-0.6, 0, 0.6])
          X.streak(
            me.x - Math.cos(an) * R * 1.3 - Math.sin(an) * off * R,
            me.y - Math.sin(an) * R * 1.3 + Math.cos(an) * off * R,
            h * 0.7,
            an,
            L * (off ? 0.7 : 1),
            R * 0.08,
            '#FFFFFF',
          );
      }
      // 盾で受けた: 紫の輪が体の前に立つ
      if (e.g) X.ring(e.tx, e.ty, R * 2.2, ago / 8, READ, h * 0.6);
      // クリティカル: 装甲を抜いた印に、赤みのある輪を二重に開く
      if (e.crit) X.ring(e.tx, e.ty, 20 + e.dmg * 0.5, ago / 6, CRIT, 1.8);
      // 壁ばさみ（ADR-171）: 挟まれた側に、壁へ押し付ける白い輪を 2 つ重ねて縮める
      if (e.kind === 'pin') {
        X.ring(e.tx, e.ty, R * 3 * (1 - Math.min(1, ago / 8)) + R, ago / 8, '#FFFFFF', h * 0.5);
        bump(0.25 * Math.max(0, 1 - ago / 6));
      }
      // 横・背後から入った: 黄色の輪を開く（背後は二重で大きく、画面も少し揺らす）
      if (e.fc) {
        X.ring(e.tx, e.ty, R * (e.fc === 2 ? 3.2 : 2.4), ago / 7, FLANK, h * 0.4);
        if (e.fc === 2) {
          X.ring(e.tx, e.ty, R * 4.4, ago / 10, FLANK, h * 0.4);
          bump(0.35 * Math.max(0, 1 - ago / 6));
        }
      }
      if (big) {
        if (!own) X.ring(e.tx, e.ty, 26 + e.dmg * 0.7, ago / 9, '#FFFFFF');
        X.debris(e.tx, e.ty, h, ago / 26, seed, Math.min(6, 2 + Math.floor(e.dmg / 12)), paintsOf(S.builds[tgt]), 2.6);
        // とても大きな当たりは、ねじが飛ぶ
        if (e.dmg >= 32) X.parts(e.tx, e.ty, h, ago / 30, 0.53, seed + 9, 2, R * 0.16, 0.7);
      }
      bump(Math.min(1, e.dmg / 50) * Math.max(0, 1 - ago / 8) ** 2);
    } else if (e.brk !== undefined) {
      // 積み木の塔が崩れた: 積み木の色の破片が散り、ほこりが立つ（ADR-181）
      const r = e.rad || 26;
      X.debris(e.tx, e.ty, r * 1.2, ago / 16, seed, 10, TOY_COLORS, r * 0.22, 1.1);
      X.ring(e.tx, e.ty, r * 1.8, ago / 10, '#FFFFFF', 1.4);
      for (let k = 0; k < 4; k++) {
        const an = k * 1.57 + hash01(seed) * 6;
        X.puff(
          e.tx + Math.cos(an) * r * 0.5,
          e.ty + Math.sin(an) * r * 0.5,
          3,
          r * 0.4,
          ago / 14,
          seed + k * 2.1,
          '#EDE3CF',
          10,
        );
      }
      bump(0.3 * Math.max(0, 1 - ago / 8));
    } else if (e.boom) {
      const r = e.rad || 18;
      X.ring(e.tx, e.ty, r * 1.5, ago / 12, GLOW);
      X.ring(e.tx, e.ty, r * 0.9, ago / 7, '#FFFFFF', 1.6);
      X.sparkBurst(e.tx, e.ty, 6, 0, 0, ago / 13, seed, Math.min(16, 5 + r / 4), GLOW);
      // 火の玉: 白い芯と橙の光、床の照り返し、「ドン！」の星
      for (let k = 0; k < (r >= 24 ? 3 : 1); k++) {
        const an = hash01(seed + k) * 6.28,
          d = k ? r * 0.35 : 0;
        tmp.set(e.tx - 300 + Math.cos(an) * d, 6 + k * 3, e.ty - 300 + Math.sin(an) * d);
        X.flash(tmp, r * (0.5 - k * 0.1), ago / (7 + k * 2), k ? '#FF9A3C' : '#FFE08A');
      }
      X.glow(e.tx, e.ty, 1.5, r * 5, '#FFC27A', Math.max(0, 1 - ago / 10) * 0.8, true);
      if (r >= 14) X.star(e.tx, e.ty, 9, r * 0.95, ago / 9, seed + 3, GLOW);
      X.flare(e.tx, e.ty, 24, '#FFD08A', Math.min(1.4, r / 28) * Math.max(0, 1 - ago / 7));
      for (let k = 0; k < 5; k++) {
        const an = k * 1.26 + hash01(seed) * 6;
        X.puff(
          e.tx + Math.cos(an) * r * 0.3,
          e.ty + Math.sin(an) * r * 0.3,
          4,
          r * 0.36,
          ago / 16,
          seed + k * 3.3,
          '#EDE3CF',
          16,
        );
      }
      bump(Math.min(1, r / 45) * Math.max(0, 1 - ago / 9) ** 2);
    } else if (e.read) {
      // 読み勝ち: 紫の輪が二重に広がり、光の柱が立つ
      X.ring(e.tx, e.ty, 70, ago / 14, READ, 2);
      X.ring(e.tx, e.ty, 40, ago / 9, '#FFFFFF', 2.4);
      if (ago < 10) X.streak(e.tx, e.ty, 0, 0, 90 * (1 - ago / 10), 6 * (1 - ago / 10), READ, true);
      X.glow(e.tx, e.ty, 24, 80, READ, Math.max(0, 1 - ago / 10) * 0.7);
      X.glow(e.tx, e.ty, 1.6, 150, READ, Math.max(0, 1 - ago / 12) * 0.5, true);
      X.flare(e.tx, e.ty, 30, READ, Math.max(0, 1 - ago / 8) * 0.8);
    } else if (e.counter && e.from !== undefined && S.snaps[e.from]) {
      // 撃ち返し（読み勝ちで武器の待ちが消えた）: 読み勝った側の足もとに、白い輪と紫の光
      const m = S.snaps[e.from];
      X.ring(m.x, m.y, 30, ago / 10, '#FFFFFF', 2.4);
      X.glow(m.x, m.y, 1.6, 90, READ, Math.max(0, 1 - ago / 12) * 0.4, true);
    } else if (e.launch) {
      X.ring(e.tx, e.ty, 44, ago / 12, '#B8F0FF', 2);
      if (ago < 9) X.streak(e.tx, e.ty, 0, 0, 70 * (1 - ago / 9), 5 * (1 - ago / 9), '#B8F0FF', true);
      X.glow(e.tx, e.ty, 1.6, 110, '#B8F0FF', Math.max(0, 1 - ago / 9) * 0.5, true);
    } else if (e.finish) {
      X.ring(e.tx, e.ty, 100, ago / 14, GLOW, 2);
      X.ring(e.tx, e.ty, 60, ago / 10, '#FFFFFF', 2.4);
      X.star(e.tx, e.ty, 22, 34, ago / 10, seed + 5, GLOW);
      X.glow(e.tx, e.ty, 1.6, 220, GLOW, Math.max(0, 1 - ago / 10) * 0.6, true);
      X.flare(e.tx, e.ty, 34, GLOW, Math.max(0, 1 - ago / 8));
      bump(0.5 * Math.max(0, 1 - ago / 8));
    } else if (e.special !== undefined && e.from !== undefined && !e.quiet) {
      // 特殊チップが効き始めた: 付けたマシンの足もとから輪が開き、光の柱が立つ（副は小さく）。
      // 色は、効いている間の演出（fx-machines.ts）と同じ、チップの種類の色
      const m = S.snaps[e.from],
        k = e.sub ? 0.6 : 1,
        col = FX_COLOR[specialFxOf(e.special)];
      X.ring(m.x, m.y, 56 * k, ago / 14, col, 2);
      X.ring(m.x, m.y, 34 * k, ago / 9, '#FFFFFF', 2.2);
      if (ago < 10) X.streak(m.x, m.y, 0, 0, 80 * k * (1 - ago / 10), 5 * k * (1 - ago / 10), col, true);
      X.glow(m.x, m.y, 1.6, 130 * k, col, Math.max(0, 1 - ago / 12) * 0.45, true);
    }
  });

  // ---- 回復の特殊チップ（効くのは一瞬）: 効き始めから 1.2 秒、緑の光と絵を出して、何が起きたかを見せる
  recent(S, HEAL_SHOW, (e, ago) => {
    const who = e.from ?? -1;
    if (e.special === undefined || e.quiet || !S.snaps[who] || specialFxOf(e.special) !== 'heal') return;
    const m = S.snaps[who],
      R = S.rigs[who]?.R ?? 17;
    specialFx(S, who, m.x, m.y, m.height * R * 3, R, e.special, !e.sub, Math.max(0, 1 - ago / HEAL_SHOW));
  });

  // ---- 観客の盛り上がり（山場のあと 1.5 秒ほど跳ねる）と、爆発の焦げ跡（3 秒ほど床に残る）
  recent(S, 90, (e, ago) => {
    const big = e.finish
      ? 1
      : e.read
        ? 0.8
        : e.launch
          ? 0.6
          : e.boom && (e.rad || 0) >= 24
            ? 0.5
            : e.hit && (e.dmg ?? 0) >= 20
              ? 0.55
              : 0;
    if (big && ago < 44) cheer = Math.max(cheer, big * Math.min(1, ago / 3) * (1 - ago / 44));
    if (e.boom && (e.rad || 0) >= 12 && e.kind !== 'chaff' && e.kind !== 'absorb' && e.kind !== 'spring')
      X.scorchMark(e.tx, e.ty, (e.rad || 18) * 0.5, ago / 90, e.f * 3.1 + e.tx);
  });

  // ---- 発射: 光と煙を、撃った口から出す（主武器は砲口、サブ武器は背負い物の発射口、置き砲台はその砲台）
  recent(S, 8, (e, ago) => {
    if (e.from === undefined || !S.rigs[e.from]) return;
    const rig = S.rigs[e.from],
      s = S.snaps[e.from],
      fo = foeOf(S.snaps, e.from),
      o = S.snaps[fo];
    if (e.beam) {
      // 光線: 砲口と届いた先が赤く光る（帯と白い芯は props.ts）
      const a = ago / 8;
      const p = muzzleAt(rig, 0, tmp);
      X.glow(p.x + 300, p.z + 300, p.y, 30, '#FF8A8A', (1 - a) * 0.8);
      X.glow(e.ex, e.ey, bodyHeight(S.rigs[fo], o), 46 * (1 - a * 0.5), '#FF8A8A', 1 - a);
      X.flare(e.ex, e.ey, 22, '#FF7A7A', (1 - a) * 0.7);
    }
    if (!e.fire || ago >= 6) return;
    const a = ago / 4;
    if (e.kind === 'turret') {
      // 置き砲台が撃った: その持ち主の砲台の先で小さく光る
      for (const tu of S.frames[S.i].tu as number[][]) {
        if (tu[2] !== e.from) continue;
        const near = nearFoe(S.snaps, e.from, tu[0], tu[1]);
        const an = tu[3] ?? Math.atan2(near.y - tu[1], near.x - tu[0]);
        const gx = tu[0] + Math.cos(an) * 15,
          gy = tu[1] + Math.sin(an) * 15;
        if (a < 1) X.glow(gx, gy, 12, 20 * (1 - a * 0.5), '#FFF6C8', 1 - a);
        X.puff(gx, gy, 12, 2.4, ago / 6, e.f + tu[0], '#F3F1EA', 6);
      }
      return;
    }
    const ang = Math.atan2(o.y - s.y, o.x - s.x);
    if (e.kind === 'main' || !rig.port) {
      // 主武器: 砲口の光と、前へ伸びる短い光、白い煙。口が2つある武器は交互に光る
      const p = muzzleAt(rig, e.f, tmp);
      if (a < 1) {
        const L = rig.R * 1.4 * (1 - a);
        X.streak(
          p.x + 300 + Math.cos(ang) * L,
          p.z + 300 + Math.sin(ang) * L,
          p.y,
          ang,
          L,
          rig.R * 0.22 * (1 - a),
          GLOW,
        );
        X.flare(p.x + 300, p.z + 300, p.y + 8, '#FFE9A8', 0.3 * (1 - a));
        X.flash(p, rig.R * 0.3, a);
      }
      X.puff(p.x + 300, p.z + 300, p.y, rig.R * 0.16, ago / 6, e.f + e.from * 7, '#F3F1EA', 8);
    } else {
      // サブ武器: 背負い物の発射口から、小さな光と後ろへ吹く煙
      const p = portAt(rig, tmp);
      if (a < 1) X.flash(p, rig.R * 0.2, a, '#FFD9A0');
      for (let k = 0; k < 2; k++)
        X.puff(
          p.x + 300 - Math.cos(ang) * k * 5,
          p.z + 300 - Math.sin(ang) * k * 5,
          p.y,
          rig.R * 0.22,
          ago / 6,
          e.f + k * 3.1,
          '#F3F1EA',
          10,
        );
    }
  });

  // ---- 弾: 向きの後ろへ尾を伸ばし、頭に陣営の色の光。ロケット・砲弾は煙と火を引く。
  // 位置と高さは shots.ts（砲口・発射口から出たように寄せた位置。まだ砲身の中の弾は描かない）
  for (const q of S.frames[S.i].pr as unknown[][]) {
    const v = shotView(q, S.snaps, S.rigs, sv);
    if (!v) continue;
    const [, , o, size, shape, ang] = q as [number, number, number, number, string, number];
    const { x, y, h, room } = v;
    const col = SIDE[o < 0 ? -1 : o & 1] ?? GLOW;
    const sz = Math.max(2, size);
    if (shape === 'rocket' || shape === 'shell' || shape === 'fireball') {
      for (let k = 1; k <= 4; k++) {
        const d = k * 6;
        if (d > room) break;
        X.puff(
          x - Math.cos(ang) * d,
          y - Math.sin(ang) * d,
          h - 2,
          sz * 0.7,
          k / 5,
          x * 0.13 + y * 0.07 + k,
          '#F3F1EA',
          4,
        );
      }
      X.streak(x, y, h - 2, ang, Math.min(sz * 3, room), sz * 0.7, '#FFB061');
      X.glow(x - Math.cos(ang) * sz * 1.4, y - Math.sin(ang) * sz * 1.4, h - 1, sz * 4.5, '#FF9A3C', 0.7);
    } else if (shape !== 'net' && shape !== 'hook' && shape !== 'ball') {
      X.streak(x, y, h - 2, ang, Math.min(sz * 5 + 8, room), sz * 0.9, col);
      X.glow(x, y, h, sz * 5.5 + 6, col, 0.6);
    }
  }

  fireFx(S);
  bump(meleeFx(S));
  machineFx(S);
  const fin = finaleFx(S);
  if (S.post > 0 && (S.win === 0 || S.win === 1)) cheer = Math.max(cheer, S.post < 4 ? 1 : 0.5);
  X.end();
  result.shake = Math.max(shake, fin);
  result.cheer = fxMotion.calm ? 0 : cheer;
  return result;
}
