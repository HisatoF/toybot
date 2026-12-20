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
import { hash01 } from './fx';
import {
  blastFx,
  bounceFx,
  chaffFx,
  contactFx,
  expireFx,
  guardArc,
  hitFx,
  hitHeight,
  hitRing,
  HIT_RING_FRAMES,
} from './fx-impact';
import { cheerOf, impactOf, sameHit } from './impact';
import { FPS } from './track';
import { finaleFx, machineFx, paintsOf, specialFx } from './fx-machines';
import { fxMotion } from './motion';
import { quirkFx } from './fx-quirks';
import { meleeFx } from './fx-melee';
import { MAIN_LOOKS } from './vehicle-arms';
import { READ, type FxEvent, type FxOut, type FxScene } from './fx-event';
import { GLOW, SIDE } from './look';
import { bodyHeight, hasExhaust, muzzleAt, portAt } from './shots';
import { foeOf, hitOf, nearFoe } from './team';
import { specialFxOf } from './special-looks';
import { TOY_COLORS } from './stationery';

/** 回復の特殊チップの演出を出しておく長さ（フレーム。1.2 秒） */
const HEAL_SHOW = 36;

export type { FxEvent, FxScene } from './fx-event';

const tmp = new THREE.Vector3();
const forward = new THREE.Vector3();
/** 返す入れ物（毎フレーム作らない） */
const result: FxOut = { shake: 0, cheer: 0 };
const guards: FxEvent[] = [];
const rings: FxEvent[] = [];
const visible: FxEvent[] = [];

/** 同時に重なる火花や輪には最も強い実際の 1 発を使う。合計で重さを判定しない。 */
function strongestHits(frame: FxEvent[]): FxEvent[] {
  if (frame.length < 2) return frame;
  visible.length = 0;
  for (const e of frame) {
    let i = visible.length;
    if (e.hit && !e.boom) {
      for (i = 0; i < visible.length; i++) if (sameHit(e, visible[i])) break;
    }
    if (i === visible.length || (e.dmg ?? 0) > (visible[i].dmg ?? 0)) visible[i] = e;
  }
  return visible;
}

/** i までの最近 span フレームの出来事を、何フレーム前か（小数）つきで回す */
function recent(S: FxScene, span: number, fn: (e: FxEvent, ago: number) => void, select?: typeof strongestHits): void {
  const clock = S.pos + S.post * FPS;
  for (let f = Math.max(0, Math.floor(clock) - span + 1); f <= S.i; f++) {
    const frame = S.evAt[f];
    if (!frame?.length) continue;
    for (const e of select ? select(frame) : frame) fn(e, clock - f);
  }
}

/** 1フレームぶんの演出を積む。返り値は画面の揺れと観客の盛り上がり（0〜1） */
export function drawEffects(S: FxScene): FxOut {
  const X = S.fx;
  X.begin(S.camera);
  let shake = 0,
    cheer = 0;
  const bump = (v: number) => (shake = Math.max(shake, v));

  // ---- 命中・爆発・読み勝ちなど。破片は 26 フレーム、ほかは最長 16 フレーム。
  guards.length = 0;
  rings.length = 0;
  recent(S, 26, drawImpact, strongestHits);
  function drawImpact(e: FxEvent, ago: number) {
    const seed = e.f * 13.7 + (e.from ?? 0) * 101 + (e.tx ?? 0) * 0.37;
    if (e.blockedAt) return contactFx(X, e, ago, seed);
    if (e.bounceAt) return bounceFx(X, e, ago, seed);
    if (e.kind === 'chaff') return chaffFx(X, e, ago, seed);
    if (e.expired) return expireFx(X, e, ago, seed);
    const tgt = Math.max(0, hitOf(e, S.rigs.length));
    const impact = impactOf(e);
    const big = impact === 'solid' || impact === 'heavy' || !!e.crit;
    if (ago >= 16 && !big) return;
    if (e.g && e.hit && ago < 10) guards[tgt] = e;
    if (quirkFx(X, e, ago, seed, bump)) return;
    if (e.hit && !e.boom && e.dmg) {
      const R = S.rigs[tgt]?.R ?? 17,
        h = hitHeight(S, e, tgt, R);
      // 近接の主武器の命中は、武器が触れた所の演出（fx-melee.ts）で見せるので、中心の星と光は出さない（二重にしない）。
      // 腕や杭が相手の体まで動く武器（move）には専用の火花と衝撃がある。
      const melee = e.kind === 'main' && e.from !== undefined ? MAIN_LOOKS[S.builds[e.from]?.main] : undefined,
        own = !!melee?.move;
      if (!own) hitFx(S, e, ago, seed, R, h, !!melee?.strike);
      // 直近の 1 発を優先し、同じコマなら最大の 1 発にする。近接でも読みや方向の印は残す。
      if (ago < HIT_RING_FRAMES && (e.crit || (!e.g && !e.ar && (e.fc || (big && !own))))) {
        const last = rings[tgt];
        if (!last || e.f > last.f || e.dmg > (last.dmg ?? 0)) rings[tgt] = e;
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
      // 壁ばさみ（ADR-171）: 車体を囲む白い輪を縮める
      if (e.kind === 'pin') {
        X.ring(e.tx, e.ty, R * 3 * (1 - Math.min(1, ago / 8)) + R, ago / 8, '#FFFFFF', h * 0.5);
        bump(0.25 * Math.max(0, 1 - ago / 6));
      }
      if (e.fc === 2) bump(0.35 * Math.max(0, 1 - ago / 6));
      if (big) {
        X.debris(e.tx, e.ty, h, ago / 26, seed, Math.min(6, 2 + Math.floor(e.dmg / 12)), paintsOf(S.builds[tgt]), 2.6);
        // とても大きな当たりは、ねじが飛ぶ
        if (impact === 'heavy') X.parts(e.tx, e.ty, h, ago / 30, 0.53, seed + 9, 2, 2.8, 0.7);
      }
      // 小さな連続ヒットは車体で受ける。画面全体を揺らすのは強打から。
      if (big && impact !== 'guard') {
        const heavy = impact === 'heavy';
        bump((heavy ? 0.88 : 0.36) * Math.max(0, 1 - ago / (heavy ? 7 : 4)) ** 2);
      }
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
      blastFx(X, e, ago, seed);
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
    }
  }

  // 連続で受けても被撃の輪と盾の弧は 1 台につき各 1 本だけ。
  for (let k = 0; k < rings.length; k++) {
    const e = rings[k];
    if (e) hitRing(S, e, k, S.pos + S.post * FPS - e.f);
  }
  for (let k = 0; k < guards.length; k++) {
    const e = guards[k];
    if (e && S.rigs[k]) guardArc(S, e, k, (S.pos + S.post * FPS - e.f) / 10);
  }

  // ---- 回復の特殊チップ（効くのは一瞬）: 効き始めから 1.2 秒、緑の光と絵を出して、何が起きたかを見せる
  recent(S, HEAL_SHOW, (e, ago) => {
    const who = e.from ?? -1;
    if (e.special === undefined || e.quiet || !S.snaps[who] || specialFxOf(e.special) !== 'heal') return;
    const m = S.snaps[who],
      next = S.snapAt[who][S.i + 1] ?? m,
      u = S.pos - S.i,
      R = S.rigs[who]?.R ?? 17;
    if (m.hp <= 0 || S.post > 0) return;
    specialFx(
      S,
      who,
      m.x + (next.x - m.x) * u,
      m.y + (next.y - m.y) * u,
      (m.height + (next.height - m.height) * u) * R * 3,
      R,
      e.special,
      !e.sub,
      Math.max(0, 1 - (ago / HEAL_SHOW) ** 2),
      ago / FPS,
    );
  });

  // ---- 観客の盛り上がり（山場のあと 1.5 秒ほど跳ねる）と、爆発の焦げ跡（3 秒ほど床に残る）
  recent(S, 90, (e, ago) => {
    const big = cheerOf(e);
    if (big && ago < 44) cheer = Math.max(cheer, big * Math.min(1, ago / 3) * (1 - ago / 44));
    if (
      e.boom &&
      (e.rad || 0) >= 12 &&
      e.kind !== 'chaff' &&
      e.kind !== 'absorb' &&
      e.kind !== 'spring' &&
      e.kind !== 'quake'
    )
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
      // ふたごニードルは一つの発射記録で左右を同時に光らせる。連射の口は従来どおり交互。
      const pair = rig.paired && e.kind === 'main';
      const size = rig.R * (pair ? 0.68 : 1);
      if (a < 1) forward.set(1, 0, 0).transformDirection(rig.barrel.matrixWorld);
      for (let n = 0; n < (pair ? 2 : 1); n++) {
        const p = muzzleAt(rig, pair ? n : e.f, tmp),
          x = p.x + 300,
          y = p.z + 300;
        if (a < 1) {
          const L = size * (fxMotion.calm ? 0.72 : 1.45) * (1 - a);
          const ex = x + forward.x * L,
            ey = y + forward.z * L,
            eh = p.y + forward.y * L;
          X.ribbon(x, y, p.y, ex, ey, eh, size * 0.32 * (1 - a), GLOW, 1 - a);
          X.ribbon(x, y, p.y, ex, ey, eh, size * 0.14 * (1 - a), '#FFFFFF', 1 - a);
          X.flare(x, y, p.y + 8, '#FFE9A8', 0.3 * (1 - a));
          X.flash(p, size * 0.3, a);
        }
        X.puff(x, y, p.y, size * 0.16, ago / 6, e.f + e.from * 7 + n, '#F3F1EA', 8);
      }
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
  for (const { q, x, y, h, room } of S.shots) {
    const [, , o, size, shape, ang] = q;
    const col = SIDE[o < 0 ? -1 : o & 1] ?? GLOW;
    const sz = Math.max(2, size);
    if (hasExhaust(shape)) {
      for (let k = 1; k <= (fxMotion.calm ? 1 : 4); k++) {
        const d = k * 6;
        if (d > room) break;
        X.puff(x - Math.cos(ang) * d, y - Math.sin(ang) * d, h - 2, sz * 0.7, k / 5, o * 13.7 + k * 4.3, '#F3F1EA', 4);
      }
      X.streak(x, y, h - 2, ang, Math.min(sz * 3, room), sz * 0.7, '#FFB061');
      X.glow(x - Math.cos(ang) * sz * 1.4, y - Math.sin(ang) * sz * 1.4, h - 1, sz * 4.5, '#FF9A3C', 0.7);
    } else if (shape !== 'net' && shape !== 'hook' && shape !== 'ball') {
      const len = Math.min(sz * (fxMotion.calm ? 2 : 5) + 6, room);
      if (len > 0.2) X.ribbon(x - Math.cos(ang) * len, y - Math.sin(ang) * len, h, x, y, h, sz * 0.65, col, 0.68);
      X.streak(x, y, h, ang, len, sz * 0.48, '#FFFFFF');
      X.glow(x, y, h, sz * 4 + 5, col, 0.48);
    }
  }

  // 炎そのものは FireField がまとめて描く。最も強い光を選ぶ照り返しだけに参加させる。
  const fires = S.frames[S.i].fr as number[][] | undefined;
  if (fires) for (const [x, y, , life] of fires) X.flare(x, y, 22, '#FF8A3D', 0.25 * Math.min(1, life / 0.5));
  bump(meleeFx(S));
  machineFx(S);
  const fin = finaleFx(S);
  if (S.post > 0 && (S.win === 0 || S.win === 1)) cheer = Math.max(cheer, S.post < 4 ? 1 : 0.5);
  X.end();
  result.shake = fxMotion.calm ? 0 : Math.max(shake, fin);
  result.cheer = fxMotion.calm ? 0 : cheer;
  return result;
}
