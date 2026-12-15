/**
 * 近接の主武器（ぶんぶんハンマー・くいうちバンカー・うちあげアーム）の「振りの並び」。その試合で、いつ・どこへ・どんな姿で
 * 当たったか（外れたか）を、記録（出来事・マシンの位置と高さ・再使用の残り）から 1 台ぶん作る。いまの姿は melee-pose.ts が、
 * この並びと再生位置から決める。
 * 長さの単位は「自分の車体の半径の何倍か」（中心から）、角度はラジアン（上が正）。当たる瞬間はエンジンの出来事のフレームからずらさない。
 * - 当たりは、武器の先が相手の体の縁から少し食い込む所（BITE）。地面の相手に外れたら、縁の手前（SHORT）で止まる
 * - 砲撃態勢（特殊チップ）の間は、砲がよそを向いたままでも届く距離なら当たる。そのときは武器の付け根を相手へ回して振る（turn）
 * - 打ち上げられて宙にいる間も、エンジンは近接を当てる。そのときは車体ごと前へ傾けて（dive）、上から届かせる
 */
import type { FrameRecord } from '@toybot/types';
import type { MachineSnapshot } from '@toybot/record';
import { ARM_PIVOT, MAIN_LOOKS } from './vehicle-arms';
import { HEAD_HALF_HEIGHT, HEAD_RADIUS } from './hammer-head';
import type { VehicleRig } from './vehicle';

/** 出来事のうち、振りに使うところ */
export interface StrikeEvent {
  f: number;
  from?: number;
  to?: unknown;
  kind?: string;
  fire?: boolean;
  boom?: boolean;
  hit?: boolean;
  dmg?: number;
  crit?: boolean;
  g?: boolean;
}

export type ArmMove = 'hammer' | 'pile' | 'upper';

/** 1 回の振り（当たり・外れ・出来事のない空振り） */
export interface Strike {
  f: number;
  hit: boolean;
  /** 相手の番号 */
  to: number;
  /** 振った時のマシンの位置と、振った向き（エンジンの角度。ふつうは砲の向き） */
  x: number;
  y: number;
  ang: number;
  /**
   * 砲の向きから、振った向きへのずれ。砲撃態勢（特殊チップ）の間は、砲がよそを向いたままでも届く距離なら当たるので、
   * そのときだけ武器の付け根を相手へ回して振る。ふだんは 0
   */
  turn: number;
  /** 当たる瞬間の姿: 腕の角度と、腕に沿った先の位置（どちらも車体から見て） */
  lift: number;
  len: number;
  /** その時に車体が床から浮いていた高さ（打ち上げ・ホバー）と、宙から振るための車体の前のめりの角度 */
  rise: number;
  dive: number;
  /** 武器の線が相手の体（円）に入る所と出る所。出来事のない空振りは届く長さ */
  edge: number;
  far: number;
  /** 武器が触れた所の高さ */
  h: number;
  /** 上から相手の体に載った（ハンマー。叩かれた側が一瞬つぶれる） */
  top: boolean;
  /** その時に相手が盾を構えていた（くいうちバンカーが貫いた）・宙にいた（下を通った） */
  guard: boolean;
  air: boolean;
  /** 出来事の傷・クリティカル・盾で受けた（演出の色と大きさ） */
  dmg: number;
  crit: boolean;
  g: boolean;
}

/**
 * いまの姿: 腕の角度（バンカーは砲身の傾き）・腕に沿った先の位置・砲身の反動・構えの度合い（0〜1）・武器の付け根を回す角度・
 * 車体の前のめりの角度と、その向き（エンジンの角度）
 */
export interface ArmPose {
  ang: number;
  headTilt: number;
  tip: number;
  kick: number;
  up: number;
  turn: number;
  dive: number;
  aim: number;
}

/** その試合の、1 台ぶんの振りの並びと、いまの姿（描くたびに入れ直す。演出が先の位置を読む） */
export interface ArmTrack {
  move: ArmMove;
  k: number;
  /** ふだんの先・届く長さ・腕（バンカーは砲身）の軸の位置と高さ */
  rest: number;
  reach: number;
  px: number;
  hp: number;
  /** ホバーの車体がいつも浮いている高さ（view.ts と同じ。ほかの脚は 0） */
  float: number;
  strikes: Strike[];
  /** うちあげアームだけ: 主武器の振りかぶりの最中のフレームに 1（サブ武器の溜めは入れない） */
  wind: Uint8Array | null;
  /** 主武器の再使用の残り（0.1 秒刻み）。記録にないときは undefined */
  cd: (f: number) => number | undefined;
  pose: ArmPose;
}

/** 当たった所に食い込む量: ハンマーの頭の前の面・杭の先（砲塔まで刺さる）・爪の先が、相手の体の縁からこれだけ中に入る */
export const BITE: Record<ArmMove, number> = { hammer: 0.3, pile: 0.6, upper: 0.3 };
/** 地面にいる相手に外れたとき、武器の先が相手の体の縁の手前で止まる量 */
const SHORT = 0.2;
/** L と S が密着しても高さを合わせられるよう、くいうちバンカーの模型は最大 30 度まで下げる。 */
const P_DIP = -Math.PI / 6;
/** うちあげアーム: 爪を下げる高さ */
export const LOW = 0.22;
/**
 * 宙から振るとき: 腕（バンカーは砲身）だけで下を向ける角度。これより深く下を狙うぶんは、車体ごと前へ傾ける（限りは DIVE）。
 * 打ち上げの高さは半径の 3 倍まで、ホバーはいつも 0.1 浮く（どちらも view.ts の描き方と同じ）
 */
const SLACK: Record<ArmMove, number> = { hammer: 0.6, pile: 0.12, upper: 0.7 },
  DIVE = 1.1,
  HOVER = 0.1;
export const AIR = 3;

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/** me から ang の向きに見た、相手までの前後の長さと横のずれ（px）を LINE に入れる */
const LINE = { along: 0, off: 0 };
function line(me: MachineSnapshot, foe: MachineSnapshot, ang: number): typeof LINE {
  const dx = foe.x - me.x,
    dy = foe.y - me.y;
  LINE.along = dx * Math.cos(ang) + dy * Math.sin(ang);
  LINE.off = -dx * Math.sin(ang) + dy * Math.cos(ang);
  return LINE;
}

/** 床から rise だけ浮いた車体が、鼻先を床に付けずに前へ傾ける限り */
export const diveMax = (rise: number) => Math.min(DIVE, Math.asin(clamp((rise - 0.15) / 1.05, 0, 0.95)));

/**
 * 武器の先を、前へ tip・床から yc の高さへ持っていく姿（腕の角度 lift・腕に沿った長さ len・車体の前のめり dive）。
 * back = 先から測る所までの長さ（ハンマーは頭の真ん中）、rise = 車体が床から浮いている高さ、slack = 腕だけで下を向ける角度、
 * low = 腕の角度の下の限り（バンカーの砲身）。限りに当たったら、高さは合わせず、前への長さだけ合わせる
 */
export function reachTo(
  T: { px: number; hp: number },
  tip: number,
  yc: number,
  back = 0,
  rise = 0,
  slack = 9,
  low = -9,
): { lift: number; len: number; dive: number } {
  const wx = tip - back,
    wy = yc - rise,
    dive = clamp(Math.atan2(T.hp - wy, wx - T.px) - slack, 0, diveMax(rise)),
    c = Math.cos(dive),
    s = Math.sin(dive),
    // 傾いた車体から見た、先の位置
    bx = wx * c - wy * s - T.px,
    by = wx * s + wy * c - T.hp,
    lift = Math.atan2(by, bx);
  AIM.dive = dive;
  AIM.lift = Math.max(low, lift);
  AIM.len = T.px + back + (lift < low ? (wx - T.px * c - T.hp * s) / Math.cos(low - dive) : Math.hypot(bx, by));
  return AIM;
}
const AIM = { lift: 0, len: 0, dive: 0 };

/**
 * k 番のマシンの主武器が、動きのある近接（MAIN_LOOKS の move）なら、その試合の振りの並びを作る。違えば null。
 * 記録全体を一度に渡す場合。手動戦闘では BattleView のフレーム別の索引を直接使う。
 */
export function armTrack(
  main: string,
  frame: 'S' | 'M' | 'L',
  k: number,
  snapAt: MachineSnapshot[][],
  events: readonly StrikeEvent[],
  rigs: readonly VehicleRig[],
  frames: readonly FrameRecord[],
): ArmTrack | null {
  if (!MAIN_LOOKS[main]?.move || !snapAt[k]?.length) return null;
  const evAt: StrikeEvent[][] = [];
  for (const e of events) if (e.f >= 0 && e.f < snapAt[k].length) (evAt[e.f] ??= []).push(e);
  return indexedArmTrack(main, frame, k, snapAt, evAt, rigs, frames);
}

export interface IndexedArmTrack extends ArmTrack {
  /** 記録とフレーム別の索引に追加された分を反映する。 */
  extend(): void;
}

export function indexedArmTrack(
  main: string,
  frame: 'S' | 'M' | 'L',
  k: number,
  snapAt: MachineSnapshot[][],
  evAt: readonly (readonly StrikeEvent[])[],
  rigs: readonly VehicleRig[],
  frames: readonly FrameRecord[],
): IndexedArmTrack | null {
  const look = MAIN_LOOKS[main],
    at = snapAt[k],
    rig = rigs[k];
  if (!look?.move || !look.reach || !at?.length || !rig) return null;
  const move = look.move,
    R = rig.R,
    // 砲塔は車体の中心から少しずれて載っている（大きさごと）。長さは中心から測る
    ox = rig.turret.position.x / R,
    rest = look.muzzle.x + ox,
    reach = look.reach[frame],
    px = (move === 'pile' ? 0 : ARM_PIVOT) + ox,
    hp = (rig.turret.position.y + rig.barrel.position.y) / R,
    float = rig.hover ? HOVER : 0,
    cd = (f: number) => frames[clamp(f, 0, at.length - 1)]?.cd?.[k * 4],
    strikes: Strike[] = [],
    isMain = (e: StrikeEvent) => e.from === k && e.kind === 'main' && !e.fire && !e.boom,
    foeOf = (f: number) => at[f].target ?? k ^ 1;
  const add = (f: number, e: StrikeEvent | null, to: number) => {
    const me = at[f],
      foe = snapAt[to]?.[f] ?? me,
      body = rigs[to] ?? rig,
      hit = !!e?.hit,
      face = me.face ?? Math.atan2(foe.y - me.y, foe.x - me.x),
      L = line(me, foe, face);
    let { along, off } = L,
      ang = face,
      x = me.x,
      y = me.y;
    if (e && Math.hypot(along - clamp(along, R, reach * R), off) > body.R + 0.5) {
      // 腕が相手に触れていないのに振った（砲撃態勢）: 砲塔の真ん中から相手へ向けて振る
      const cx = me.x + Math.cos(face) * ox * R,
        cy = me.y + Math.sin(face) * ox * R;
      ang = Math.atan2(foe.y - cy, foe.x - cx);
      x = cx - Math.cos(ang) * ox * R;
      y = cy - Math.sin(ang) * ox * R;
      along = Math.hypot(foe.x - cx, foe.y - cy) + ox * R;
      off = 0;
    }
    const turn = Math.atan2(Math.sin(ang - face), Math.cos(ang - face)),
      half = Math.sqrt(Math.max(0, body.R * body.R - off * off)),
      edge = e ? (along - half) / R : reach,
      far = e ? (along + half) / R : reach,
      air = !!e && !hit && foe.height > 0,
      // 当たり（と、宙にいる相手の下）は体の縁から少し食い込む所まで（かすめた当たりは、体を通る線の真ん中まで）。
      // 地面の相手に外れたら、縁の手前で止まる。届く長さまで（砲を回して振るときは、砲塔のずれのぶんだけ先まで）
      bite = hit || air ? Math.min(BITE[move], half / R) : e ? -SHORT : 0,
      tip = clamp(edge + bite, rest, reach + (turn ? 0.15 : 0)),
      // 相手の車体の上の面の高さと、自分の車体が浮いている高さ（打ち上げられて宙にいる間も、エンジンは近接を当てる）
      deck = (body.turret.position.y + (body.hover ? HOVER * body.R : 0)) / R,
      rise = me.height * AIR + float,
      arm = { px, hp },
      own = hp + rise,
      // 宙で外した: 床までは届かせず、宙を切る
      whiff = !hit && rise > 0.5;
    let h = own,
      top = false,
      A: typeof AIM;
    if (move === 'hammer') {
      // 打面の高さを先に決める。頭を大きくしても、従来の押し込みと上から叩く判定は変えない。
      h = hit ? Math.min(deck, own - 0.25) : whiff ? own - 0.9 - HEAD_HALF_HEIGHT : 0.02;
      A = reachTo(arm, tip, h + HEAD_HALF_HEIGHT, HEAD_RADIUS, rise, SLACK.hammer);
      top = hit && h >= deck - 0.2;
    } else if (move === 'pile') {
      // 杭は砲身の向きへまっすぐ。相手が低いときだけ、砲塔のあたりへ砲身ごと下げる
      const yc = hit ? Math.min(own, deck + (0.17 * body.R) / R) : own;
      A = reachTo(arm, tip, yc, 0, rise, SLACK.pile, P_DIP);
      // 杭が相手の体の縁を通る高さ
      const sx = px * Math.cos(A.dive) + hp * Math.sin(A.dive);
      h =
        own +
        (hp * (Math.cos(A.dive) - 1) - px * Math.sin(A.dive)) +
        (clamp(edge, sx, tip) - sx) * Math.tan(A.lift - A.dive);
    } else {
      h = whiff ? own - 0.9 : LOW;
      A = reachTo(arm, tip, h, 0, rise, SLACK.upper);
    }
    strikes.push({
      f,
      hit,
      to,
      x,
      y,
      ang,
      turn,
      lift: A.lift,
      len: A.len,
      rise,
      dive: A.dive,
      edge,
      far,
      h,
      top,
      guard: hit && foe.guard,
      air,
      dmg: (hit && e?.dmg) || 0,
      crit: !!e?.crit,
      g: !!e?.g,
    });
  };
  let next = 0,
    winding: 'main' | 'sub' | null = null,
    pendingMiss = false,
    wind = move === 'upper' ? new Uint8Array(at.length) : null;
  const pose = { ang: 0, headTilt: 0, tip: rest, kick: 0, up: 0, turn: 0, dive: 0, aim: 0 };
  const track: IndexedArmTrack = { move, k, rest, reach, px, hp, float, strikes, wind, cd, pose, extend };
  function extend(): void {
    const n = at.length;
    if (next === n) return;
    if (wind) {
      // 追記ごとに過去の振りかぶりをコピーしない。外からは記録の長さだけ見せる。
      if (wind.length < n) {
        const grown = new Uint8Array(Math.max(n, wind.length * 2));
        grown.set(wind);
        wind = grown;
      }
      track.wind = wind.length === n ? wind : wind.subarray(0, n);
    }
    for (let f = next; f < n; f++) {
      const e = evAt[f]?.find(isMain);
      // 振りかぶり終了の前後 1 フレームに実際の振りがあれば、空振りを重ねない。
      // 翌フレームが届くまでは最後の空振りだけが仮の値。
      if (pendingMiss && e) strikes.pop();
      pendingMiss = false;
      if (e) add(f, e, typeof e.to === 'number' ? e.to : foeOf(f));
      if (!wind) continue;

      // うちあげアーム: 再使用が明け、相手に届く距離で始めた溜めだけが主武器の振りかぶり。
      // それ以外はサブ武器なので腕は動かさない。
      const s = at[f];
      if (!s.windingUp || s.attackPose !== null) {
        // 出来事のない空振り: 振りかぶりの終わりに腕が届いていなかった（再使用だけが半分かかる）
        if (winding === 'main' && !e && strikes.at(-1)?.f !== f - 1 && (cd(f) ?? 0) > 0) {
          add(f, null, foeOf(f));
          pendingMiss = true;
        }
        winding = null;
        continue;
      }
      if (!winding) {
        const foe = snapAt[foeOf(f)]?.[f],
          L = foe && line(s, foe, s.face ?? Math.atan2(foe.y - s.y, foe.x - s.x)),
          t = L ? clamp(L.along, R, reach * R) : 0;
        winding =
          L && (cd(f) ?? 0) === 0 && Math.hypot(L.along - t, L.off) <= (rigs[foeOf(f)]?.R ?? R) + 3 ? 'main' : 'sub';
      }
      if (winding === 'main') wind[f] = 1;
    }
    next = n;
  }
  extend();
  return track;
}
