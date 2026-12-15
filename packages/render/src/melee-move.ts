/**
 * 近接の主武器の部品を、いまの姿に動かす（view.ts が毎フレーム呼ぶ）。姿そのもの（振りの並び・角度・長さ）は melee-pose.ts が決める。
 * - 動きのある武器（ハンマー・バンカー・アーム）: 振る腕・伸びる柄・杭、武器の付け根の向き直し、宙から振るときの車体の前のめり
 * - ぐりぐりドリル: 砲身ごとの突き出しと、刃の回転
 * - ハンマーに上から叩かれた側の、一瞬のつぶれ
 */
import { Quaternion, Vector3 } from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { armPose, lastStrike } from './melee-pose';
import { BITE, type ArmTrack, type StrikeEvent } from './melee-track';
import type { VehicleRig } from './vehicle';

const Q = new Quaternion(),
  AXIS = new Vector3();

/** k 番のマシンが、ハンマーに上から叩かれて一瞬つぶれる量（view.ts が車体のしゃがみに足す）。叩かれた直後に沈み、すぐ戻る */
export function crushOf(arms: readonly (ArmTrack | null)[], k: number, pos: number): number {
  let out = 0;
  for (const T of arms) {
    if (T?.move !== 'hammer') continue;
    const P = T.strikes[lastStrike(T.strikes, pos)],
      v = P ? pos - P.f : 99;
    if (P?.top && P.to === k && v < 7) out = Math.max(out, 0.7 * (v < 1.5 ? v / 1.5 : (1 - (v - 1.5) / 5.5) ** 2));
  }
  return out;
}

/**
 * k 番のマシンの近接の武器を、pos の姿にする（view.ts が毎フレーム呼ぶ）。返り値は砲身の反動（撃つ武器と同じ単位。負で前へ出る）。
 * - 動きのある武器（T あり）: 振る腕・伸びる柄・杭を動かす。pos は試合の後も進める（振った腕が戻る）。車体の向き（rig.body）を決めた後に呼ぶ
 * - ドリル（T なし・回る刃あり）: 振った瞬間に砲身ごと前へ突き出し、刃を回す（打ち込んでから 0.4 秒は速く）
 * fo = いま狙っている相手の番号、spinT = 刃を回す時刻（負けた方は止まる）
 */
export function meleeMove(
  T: ArmTrack | null,
  rigs: readonly VehicleRig[],
  snapAt: MachineSnapshot[][],
  evAt: StrikeEvent[][],
  k: number,
  fo: number,
  pos: number,
  spinT: number,
): number {
  const rig = rigs[k],
    at = snapAt[k],
    i = Math.min(at.length - 1, Math.floor(pos)),
    me = at[i],
    foe = snapAt[fo]?.[i] ?? me,
    foeR = rigs[fo]?.R ?? rig.R,
    R = rig.R;
  if (T) {
    // いまの相手の体の縁（砲の向きに見て）。うちあげアームが、振りかぶりの間に腕を伸ばす先
    const face = me.face ?? Math.atan2(foe.y - me.y, foe.x - me.x),
      dx = foe.x - me.x,
      dy = foe.y - me.y,
      off = -dx * Math.sin(face) + dy * Math.cos(face),
      edge = dx * Math.cos(face) + dy * Math.sin(face) - Math.sqrt(Math.max(0, foeR * foeR - off * off)),
      p = armPose(T, at, pos, edge / R + BITE[T.move]),
      { swing, slide, slide2, hammerHead, stake } = rig.arm,
      e = (p.tip - T.rest) * R;
    rig.barrel.rotation.y = -p.turn;
    // 宙から振る: 振る向きへ、車体ごと前へ傾ける（view.ts が車体の向きを決めた後に重ねる）
    if (p.dive > 0)
      rig.body.quaternion.premultiply(Q.setFromAxisAngle(AXIS.set(Math.sin(p.aim), 0, -Math.cos(p.aim)), p.dive));
    if (swing) swing.rotation.z = p.ang;
    if (hammerHead) hammerHead.rotation.z = p.headTilt;
    if (slide) slide.position.x = e / 2;
    if (slide2) slide2.position.x = e / 2;
    if (stake) {
      // 杭は砲身の向きへ走る。筒が反動で下がる分は、杭を前へ戻して打ち消す
      rig.barrel.rotation.z = p.ang;
      stake.position.x = e + p.kick * R * 0.3;
    }
    return p.kick;
  }
  if (!rig.spin) return 0;
  // ドリル: 腕の先（砲口）が相手の体に届くまで、砲身ごと前へ突き出す（最小でも少し出す）
  let recoil = 0,
    fast = false;
  const thrust = Math.max(0.48, (Math.hypot(foe.x - me.x, foe.y - me.y) - foeR - rig.muzzles[0].x) / R) / 0.3;
  for (let f = Math.max(0, i - 23); f <= i; f++)
    for (const e of evAt[f] ?? [])
      if (e.from === k && e.kind === 'main' && !e.fire && !e.boom) {
        fast = true;
        if (i - f < 6) recoil = Math.min(recoil, -(1 - (i - f) / 6) * thrust);
      }
  rig.spin.rotation.x = spinT * (fast ? 38 : 3);
  return recoil;
}
