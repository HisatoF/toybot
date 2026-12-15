/**
 * 近接の主武器の動き（ぶんぶんハンマー・くいうちバンカー・うちあげアーム）。ADR-243。
 * 当たりの届く長さ（射程 × 大きさの倍率）は、ふだんの見た目の武器よりずっと長い。ふだんは短いまま、振る瞬間だけ
 * 武器そのものが相手の体まで伸びて、当たった瞬間に「物として」触れているように見せる（hisato 2026-12-12:
 * 「ハンマーなどは特にパーツそのものの動きと、エフェクトも大事」）。
 * - ハンマー: 振りかぶり（頭が上・後ろへ）→ 柄を伸ばしながら弧を描いて振り下ろす → 当たった所で止まり、少し跳ね返って戻る
 * - くいうちバンカー: 杭が後ろへ引かれ（赤い尻が砲塔の後ろに出る）→ 一気に飛び出して刺さる → 少し残って、再使用が明けるまで刻みながら戻る
 * - うちあげアーム: 振りかぶりで腕を下げて相手の足もとへ伸ばし → 下から上へ振り上げる → 上で止まってから戻る
 * 記録（出来事・溜めと突進の状態・再使用の残り）と再生位置だけから決める（ADR-111）。先のフレームがあれば振りかぶりを
 * 先に見せ、ないとき（自分で動かす試合は 1 フレーム先までしかない）は、その 1 フレームで振る。
 * 打ち上げられて宙にいる間も、エンジンは近接を当てる。そのときは車体ごと前へ傾けて（dive）、上から振り下ろす・打ち下ろす。
 * 長さの単位は「自分の車体の半径の何倍か」（中心から）、角度はラジアン（上が正）。当たる瞬間はエンジンの出来事のフレームからずらさない。
 * 振りの並び（いつ・どこへ当たったか）は melee-track.ts、部品を実際に動かすのは melee-move.ts。
 */
import type { MachineSnapshot } from '@toybot/record';
import { AIR, LOW, clamp, diveMax, reachTo, type ArmPose, type ArmTrack, type Strike } from './melee-track';

/** ハンマー: 振りかぶりの角度、先読みで振りかぶり始めるフレーム数、振りかぶりにかけるフレーム数、振り下ろしのフレーム数 */
const RAISE = 1.75,
  H_PRE = 9,
  H_RISE = 4.5;
export const H_DOWN = 2.5;
/** くいうちバンカー: 引く量、先読みで引き始めるフレーム数、打ってから刺さったままのフレーム数、戻りきらない量 */
const COCK = 0.5,
  P_PRE = 10,
  P_STICK = 5,
  P_LEFT = 0.32;
/** うちあげアーム: 振り上げた角度、振り上げのフレーム数 */
const HIGH = 1.05;
export const U_UP = 3;

const sm = (x: number) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const mix = (a: number, b: number, k: number) => a + (b - a) * k;

/** f フレーム目に、踏み込みの溜めか突進の最中か */
const lunging = (s: MachineSnapshot | undefined) => !!s && (s.lunging || (s.windingUp && s.attackPose === 'lunge'));

/**
 * f フレーム目の「構え」の度合い（0〜1）。構え（on）が続くと span フレームかけて上がり、終わると fall フレームで下がる
 */
function held(on: (f: number) => boolean, f: number, span: number, fall: number): number {
  let run = 0;
  while (run < span && on(f - run)) run++;
  if (run) return Math.min(1, run / span);
  for (let b = 1; b <= fall; b++) if (on(f - b)) return (1 - b / fall) * held(on, f - b, span, 0);
  return 0;
}

/** pos 以前で最後の振りの番号（なければ -1） */
export function lastStrike(S: readonly Strike[], pos: number): number {
  let lo = 0,
    hi = S.length - 1,
    out = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (S[mid].f <= pos) {
      out = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return out;
}

/**
 * pos（小数可）での武器の姿を out（既定は T.pose）に入れて返す。at = そのマシンの全フレームの記録、
 * aim = いまの相手の体の縁から少し入った所までの長さ（うちあげアームが振りかぶりの間に腕を伸ばす先。先の当たりが分かればそちらを使う）
 */
export function armPose(T: ArmTrack, at: MachineSnapshot[], pos: number, aim = T.rest, out = T.pose): ArmPose {
  const S = T.strikes,
    i = Math.floor(pos),
    fr = pos - i,
    idx = lastStrike(S, pos),
    P = S[idx] as Strike | undefined,
    N = S[idx + 1] as Strike | undefined,
    v = P ? pos - P.f : 1e9,
    u = N ? N.f - pos : 1e9,
    // 踏み込みの構えは、最後に振った後の分だけ数える（振った踏み込みは、もう使った）
    since = P ? P.f : -1,
    // 当たった瞬間の姿は崩さない: 続けて振るとき（読み勝ちで待ちが消えた）も、次の構えは当たりの 1 フレーム後から
    free = P ? sm((v - 1) / 2) : 1,
    rest = T.rest;
  out.kick = 0;
  out.headTilt = 0;
  if (T.move === 'hammer') {
    // 踏み込みの溜め・突進の間は大きく振りかぶったまま。その場の一振りは、先が分かれば H_PRE フレーム前から振りかぶり、上で少し止める
    const on = (f: number) => f > since && lunging(at[f]),
      g = mix(held(on, i, 6, 8), held(on, i + 1, 6, 8), fr),
      up = Math.max(u < H_PRE ? sm((H_PRE - u) / H_RISE) : 0, g) * free,
      high = RAISE + 0.25 * g;
    let a = 0,
      len = rest;
    if (P && v < 14) {
      // 当たった所で止まって押し込み（2 フレーム）、少し跳ね返って、柄を縮めながら戻る
      const bounce = v > 2 ? (P.hit ? 0.3 : 0.16) * Math.sin(Math.PI * clamp((v - 2) / 6, 0, 1)) : 0;
      a = P.lift * (1 - sm((v - 2) / 9)) + bounce - (P.top ? 0.05 * Math.sin(Math.PI * clamp(v / 3, 0, 1)) : 0);
      len = mix(P.len, rest, sm((v - 3) / 9));
    }
    if (N && u <= H_DOWN && free > 0) {
      // 振り下ろし: 加速しながら弧を描き、柄が伸びる。先が見えないとき（1 フレーム前）も、上からの弧の途中から入る
      const k = 1 - u / H_DOWN;
      out.ang = mix(high, N.lift, k * k);
      out.tip = mix(rest, N.len, sm(k));
    } else {
      out.ang = mix(a, high, up);
      out.tip = mix(len, rest, up);
    }
    out.up = up;
  } else if (T.move === 'pile') {
    const on = (f: number) => f > since && lunging(at[f]),
      g = mix(held(on, i, 8, 6), held(on, i + 1, 8, 6), fr),
      near = (u < P_PRE ? sm((P_PRE - u) / (P_PRE - 1)) : 0) * free,
      up = Math.max(near, g * free);
    let x = 0,
      dip = 0;
    if (P) {
      const total = T.cd(P.f),
        left = T.cd(i),
        // 再使用の進み（0〜1）。記録に再使用がないときは 3 秒として数える
        q = total && left !== undefined ? 1 - left / total : Math.min(1, v / 90),
        // 刺さったまま少し残り、すばやく引いて、残りは再使用が明けるまで 3 回に刻んで戻る（打てない間が見える）
        back = sm((v - P_STICK) / 9);
      x = mix(P.len - rest, (P_LEFT * Math.ceil((1 - q) * 3 - 1e-6)) / 3, back);
      dip = P.lift * (1 - back);
      // 打った反動で、筒が後ろへ下がる
      out.kick = 0.5 * Math.max(0, 1 - v / 4);
    }
    if (N && u <= 1 && free > 0) {
      // 打つ: 引いた所から 1 フレームで飛び出す
      x = mix(-COCK * Math.max(up, 0.6), N.len - rest, 1 - u * u);
      dip = N.lift;
    } else {
      x = mix(x, -COCK, up);
      if (N) dip = mix(dip, N.lift, near);
      // 引ききった杭は、細かく震える
      if (up > 0.8) x += 0.02 * Math.sin(pos * 4.1);
    }
    out.ang = dip;
    out.tip = rest + x;
    out.up = up;
  } else {
    const W = T.wind!,
      on = (f: number) => W[f] === 1;
    // 振りかぶり（0.2 秒）の間に、腕を下げながら相手の足もとへ伸ばす。振り上げた直後は数えない
    let w = P && v < 4 ? 0 : mix(held(on, i, 5, 3), held(on, i + 1, 5, 3), fr);
    if (N && u <= 1) w = Math.max(w, 1 - u);
    let a = 0,
      len = rest;
    if (P && v < 22) {
      // 下から上へ振り上げ、上で止まってから、腕を縮めながら戻る。空振りは低く、早く戻る
      const hold = P.hit ? 9 : 5,
        rise = 1 - (1 - clamp(v / U_UP, 0, 1)) ** 2;
      a = mix(P.lift, P.hit ? HIGH : 0.8, rise) * (1 - sm((v - hold) / 11));
      len = mix(P.len, rest, sm((v - hold + 2) / 11));
    }
    // 腕を下ろす先: 先の当たりが分かればその姿、分からなければ、いまの相手の足もと
    const goal = N && u <= 9 ? N : reachTo(T, clamp(aim, rest, T.reach), LOW, 0, T.float),
      k = sm(w);
    out.ang = mix(a, goal.lift, k);
    out.tip = mix(len, goal.len, k);
    out.up = w;
  }
  // 砲がよそを向いたまま振るとき（砲撃態勢）: 振る前に武器の付け根が相手へ回り、振った後に戻る
  out.turn = P ? P.turn * (1 - sm((v - 4) / 8)) : 0;
  if (N && u < 6 && free > 0) out.turn = mix(out.turn, N.turn, sm(1 - u / 6));
  // 宙から振るとき（打ち上げられた）: 振る前に車体ごと前へ傾き、振った後に戻る。鼻先が床に付かないよう、いまの高さで抑える
  out.dive = P ? P.dive * (1 - sm((v - 2) / 8)) : 0;
  out.aim = P ? P.ang : 0;
  if (N?.dive && u < 7 && free > 0) {
    out.dive = mix(out.dive, N.dive, sm(1 - u / 7));
    out.aim = N.ang;
  }
  if (out.dive > 0) out.dive = Math.min(out.dive, diveMax(riseAt(T, at, pos)));
  if (T.move === 'hammer') {
    // 振りの終わりにだけ柄の傾きと車体の前傾を相殺し、打面を水平にする。
    const level = Math.max(sm(1 - u / H_DOWN) * free, 1 - sm((v - 2) / 4));
    out.headTilt = (out.dive - out.ang) * level;
  }
  return out;
}

/** pos（小数可）で、車体が床から浮いている高さ */
export function riseAt(T: ArmTrack, at: MachineSnapshot[], pos: number): number {
  const last = at.length - 1,
    i = clamp(Math.floor(pos), 0, last),
    a = at[i].height,
    b = at[Math.min(last, i + 1)].height;
  return (a + (b - a) * clamp(pos - i, 0, 1)) * AIR + T.float;
}

/**
 * 腕に沿った位置 len・角度 lift の点の、場の座標と高さ（px）を out に入れて返す。s = マシンの位置（振りそのものでもよい）、ang = 振る向き、
 * R = 体の半径、rise・dive = 車体が浮いている高さと前のめりの角度
 */
export function armPoint(
  T: ArmTrack,
  s: { x: number; y: number },
  ang: number,
  R: number,
  len: number,
  lift: number,
  out: { x: number; y: number; h: number },
  rise = 0,
  dive = 0,
): { x: number; y: number; h: number } {
  const bx = T.px + (len - T.px) * Math.cos(lift),
    by = T.hp + (len - T.px) * Math.sin(lift),
    L = (bx * Math.cos(dive) + by * Math.sin(dive)) * R;
  out.x = s.x + Math.cos(ang) * L;
  out.y = s.y + Math.sin(ang) * L;
  out.h = (rise - bx * Math.sin(dive) + by * Math.cos(dive)) * R;
  return out;
}
