/**
 * リーグの最後の試合の前（ADR-312）。本の山に居すわって見張っていた最後の相手が、バッジを付けたまま場へ飛び降りてくる。
 * 終わりの構図は、左に自分・右に相手。そのまま VS の札へ続く。
 *
 * 試合の画面（BattleView）の机・マシン・観客をそのまま使う。いつ何が起きるかは秒だけで決まる。せりふは app の league-story.ts。
 */
import * as THREE from 'three';
import { Actor, Dolly, Thud, clamp, lerp, turnTo } from './actor';
import { ease } from './camera-track';
import { FAN_TALL, Fans, hopping } from './fans';
import type { AfterView, DeskSet } from './first-win';
import { Headlights } from './headlights';
import { disposeTree } from './look';
import { fxMotion } from './motion';
import { WATCH } from './story-set';
import type { VehicleRig } from './vehicle';

/** 場面の区切り（秒）: 目が光る・飛ぶ・着地する・話す・向かい合う・VS の札へ */
export const BOSS_IN = { glare: 0.75, leap: 1.55, land: 2.35, say: 2.75, turn: 5, end: 7.2 } as const;

/** 旗の人形が立つ所（場のまん中の手前） */
const LEAD = { x: 34, z: 92 };
const HIGH = 78;
/** 向かい合う構図。大きいマシンどうしでも両端が切れない所まで、画面が細いほど引く */
export const faceOff = (cam: Dolly, t: number, from: number, aspect: number): Dolly => {
  const far = 432 * Math.max(1, 1.74 / aspect);
  return cam.move(t, from, 1.45, [0, 40 + far * 0.176, far], [0, 30, -20]);
};

/** 相手が居すわっている間の試合: VS の寄りを、本の山と客席が 2 台の後ろに入る低い構図から始める */
export function watched(camera: THREE.PerspectiveCamera): THREE.PerspectiveCamera {
  faceOff(new Dolly().start([0, 0, 1], [0, 0, 0]), 1, -9, camera.aspect).apply(camera);
  return camera;
}

export class BossInView implements AfterView {
  readonly group = new THREE.Group();
  t = 0;
  readonly head = new THREE.Vector3();
  private readonly fans = new Fans(1);
  private readonly thud = new Thud();
  private readonly cam = new Dolly();
  private boss?: Actor;
  private me?: Actor;
  private eyes?: Headlights;
  private desk: DeskSet | null = null;
  private readonly spot = new THREE.Vector3();

  constructor() {
    this.group.add(this.fans.group, this.thud.ring);
  }

  enter(desk: DeskSet): void {
    this.desk = desk;
    desk.crowd.settled = true;
  }

  frame(camera: THREE.PerspectiveCamera, rigs: readonly VehicleRig[]): void {
    const calm = fxMotion.calm,
      t = this.t;
    // 試合の始まりの姿（描画が毎フレーム置き直す）。場面の終わりに、ここへ戻る
    const foe = rigs[1].root.position.clone(),
      mine = rigs[0].root.position.clone();
    const heads = rigs.map((r) => -r.body.rotation.y);
    this.boss ??= new Actor(rigs[1]);
    this.me ??= new Actor(rigs[0]);
    this.eyes ??= new Headlights(rigs[1]);
    const { boss, me, eyes, thud, desk } = this;
    const { seat } = desk!.story;

    // 相手: 本の上 → 沈んで目が光る → 場へひと跳び → 着地 → 向かい合う
    const { glare, leap, land, turn } = BOSS_IN;
    const u = calm ? Number(t >= leap) : clamp((t - leap) / (land - leap));
    const s = t - land;
    const crouch = calm ? 0 : ease((t - leap + 0.42) / 0.3) * (u > 0 ? 0 : 0.2);
    const squash = calm || s < 0 ? crouch : Math.exp(-s * 8) * Math.cos(s * 20) * 0.26;
    const face = turnTo(WATCH, heads[1] - 0.62, ease(u));
    const head = turnTo(face, heads[1], calm ? Number(t >= turn) : ease((t - turn) / 0.8));
    const arc = Math.sin(u * Math.PI);
    boss.put(
      lerp(seat.x, foe.x, u),
      lerp(seat.y, foe.y, u),
      lerp(seat.z, foe.z, u),
      head,
      arc * HIGH,
      calm ? 0 : Math.cos(u * Math.PI) * 0.4 * Math.min(1, arc * 3),
      squash,
    );
    boss.rig.turret.rotation.y = 0;
    const open = calm ? Number(t >= glare) : clamp((t - glare) * 5) * (t > glare + 0.16 && t < glare + 0.27 ? 0.2 : 1);
    eyes.set(open * (1 - (calm ? 0 : ease((t - turn - 0.6) / 0.6))), head);
    thud.set(s, foe.x, 0, foe.z, boss.rig.R * 4.6);

    // 自分: 本の上を見上げ、着地で少し跳ね、相手へ向き直る
    const up = Math.atan2(seat.z - mine.z, seat.x - mine.x);
    const look = turnTo(up + 0.5, heads[0], calm ? Number(t >= leap) : ease((t - leap) / 0.7));
    const jump = hopping(s / 0.36, 1, 9) + hopping((t - turn - 0.5) / 0.8, 2, 11);
    me.put(mine.x, mine.y, mine.z, look, calm ? 0 : jump);
    me.rig.turret.rotation.y = 0;

    // 客席は、相手が降りてくると盛り上がる
    desk!.crowd.update(t, calm ? 0 : s < 0 ? 0.25 : Math.max(0.3, 1 - s * 0.3));
    this.cheer(t, calm);
    this.film(camera, t, u);
    thud.shake(camera, s);
  }

  /** 旗の人形: 着地に合わせて左から跳ねてきて、相手を見てから、こちらを向いて応援する */
  private cheer(t: number, calm: boolean): void {
    const { land, say, turn, end } = BOSS_IN;
    const u = calm ? Number(t >= land) : clamp((t - land + 0.35) / 0.8),
      off = calm ? 0 : clamp((t - end + 0.55) / 0.5);
    const z = LEAD.z + off * 190,
      x = LEAD.x - (1 - u) * 190 - off * 40;
    if (u <= 0) return this.fans.hide(0);
    // 相手のほうを見ながら、顔はこちらからも見える向き
    const yaw =
      off > 0 ? 0 : turnTo(turnTo(Math.PI / 2, 0.95, u), -0.15, calm ? Number(t >= turn) : ease((t - turn) / 0.4));
    const joy = Math.max(hopping((t - say) / 0.5, 1, 10), hopping((t - turn - 0.2) / 0.9, 2, 14));
    const hop = calm
      ? 0
      : off > 0
        ? hopping(off, 2, 14)
        : u < 1
          ? hopping(u, 3, 13)
          : Math.max(joy, Math.abs(Math.sin(t * 5)) * 1.5);
    this.fans.stand(0, x, 0, z, yaw, hop, calm ? 0 : Math.sin(t * 4) * 0.05);
    this.fans.flush();
    this.head.set(x, hop + FAN_TALL * 1.12 + 5, z);
  }

  /** カメラ: 自分の肩ごしに本の山 → 相手へ寄る → 飛んだ相手を追って場へ → 向かい合う 2 台 */
  private film(camera: THREE.PerspectiveCamera, t: number, u: number): void {
    const { seat } = this.desk!.story;
    const wide = Math.max(1, 1.5 / camera.aspect);
    const { leap, land, turn } = BOSS_IN;
    // 背中のバッジまで入るように、車体の少し上を追う
    const high = this.boss!.rig.body.getWorldPosition(this.spot);
    high.y += this.boss!.rig.R * 1.1;
    const cam = this.cam
      .start([-96, 66, 150 * wide], [-172, 52, -240])
      .move(t, 0.1, 1.5, [seat.x + 66, seat.y + 40, seat.z + 236 * wide], [seat.x + 8, seat.y + 30, seat.z])
      .move(t, leap - 0.1, land - leap + 0.2, [30, 54, 238 * wide], [122, 36, 0])
      .follow(high, Math.sin(u * Math.PI) * 1.5);
    faceOff(cam, t, turn, camera.aspect).apply(camera);
  }

  dispose(later: THREE.Material[]): void {
    this.boss?.release();
    this.me?.release();
    if (this.eyes) this.eyes.dispose(later);
    this.group.removeFromParent();
    disposeTree(this.group, later);
  }
}
