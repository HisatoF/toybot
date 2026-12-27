/**
 * リーグの最後の試合の前（ADR-312〜314）。居すわって見張っていたいたずら団の 1 台が、バッジを付けたまま場へ出てくる。
 * 出てき方はリーグごとに違う（entrance.ts）。終わりの構図は、左に自分・右に相手。そのまま VS の札へ続く。
 *
 * 試合の画面（BattleView）の机・マシン・観客をそのまま使う。いつ何が起きるかは秒だけで決まる。せりふは app の league-story.ts。
 */
import * as THREE from 'three';
import { Actor, Dolly, Thud, clamp, lerp, turnTo } from './actor';
import { ease } from './camera-track';
import { BOSS_IN, THROWS, Trail, roll, walk, type BossMarks, type Pose, type Way } from './entrance';
import { FAN_TALL, Fans, hopping } from './fans';
import type { AfterView, DeskSet } from './first-win';
import { Headlights } from './headlights';
import { disposeTree } from './look';
import { fxMotion } from './motion';
import { WATCH } from './story-set';
import type { VehicleRig } from './vehicle';

/** 旗の人形が立つ所。ふつうは場のまん中の手前。障害物や、奥で止まる相手に合わせてずらす */
const LEAD = { x: 34, z: 92 };
const LEADS: Partial<Record<Way, typeof LEAD>> = {
  fire: { x: 78, z: 36 },
  wall: { x: 30, z: -66 },
  edge: { x: -48, z: -36 },
  belt: { x: 62, z: 16 },
};
/** 1 周して戻る親分に合わせて、旗の人形もカップの前へ寄る */
const FOLLOW: Partial<Record<Way, typeof LEAD>> = { edge: { x: -26, z: -150 } };
/**
 * 向かい合う構図。大きいマシンどうしでも両端が切れない所まで、画面が細いほど引く。
 * 背の高い色鉛筆が手前に並ぶ通路では、その上から見下ろす
 */
export const faceOff = (cam: Dolly, t: number, from: number, aspect: number, way: Way = 'drop'): Dolly => {
  const far = 432 * Math.max(1, 1.74 / aspect);
  const high = way === 'wall';
  return cam.move(t, from, 1.45, [0, 40 + far * (high ? 0.33 : 0.176), far], [0, high ? 32 : 30, -20]);
};

/** 相手が居すわっている間の試合: VS の寄りを、本の山と客席が 2 台の後ろに入る低い構図から始める */
export function watched(camera: THREE.PerspectiveCamera, way?: Way): THREE.PerspectiveCamera {
  faceOff(new Dolly().start([0, 0, 1], [0, 0, 0]), 1, -9, camera.aspect, way).apply(camera);
  return camera;
}

/** 目が光った後の、出てき方ごとのカメラ。follow = 相手を追う割合 */
const FILMS: Record<Way, (cam: Dolly, t: number, m: BossMarks, wide: number, boss: THREE.Vector3, p: Pose) => void> = {
  drop: (cam, t, m, wide, boss, p) =>
    cam.move(t, m.leap - 0.1, m.land - m.leap + 0.2, [30, 54, 238 * wide], [122, 36, 0]).follow(boss, p.h / 52),
  // 火の玉が落ちる場を見せてから、煙へ寄る
  fire: (cam, t, m, wide, boss, p) =>
    cam
      .move(t, 0.85, 0.7, [40, 96, 300 * wide], [92, 24, -40])
      .move(t, m.leap, 0.9, [70, 62, 248 * wide], [150, 34, -20])
      // 話している人形が下へ外れないように、少しだけ追う
      .follow(boss, p.h / 260),
  // まん中の色鉛筆の上から、壁のうらを走るバッジを横に追う
  wall: (cam, t, m, wide, boss, p) =>
    cam
      .move(t, m.leap, 0.75, [-60, 122, 104 * wide], [-96, 34, -208])
      .move(t, 1.8, 1.1, [66, 126, 118 * wide], [88, 34, -208])
      .follow(boss, t < 2 ? p.h / 110 : 0)
      .move(t, 3.0, 0.7, [84, 176, 348 * wide], [104, 44, -30])
      // 跳び越える所は、話している人形も入るように、少しだけ追う
      .follow(boss, t < 2 ? 0 : p.h / 420),
  // 机ぜんたいを見下ろし、1 周する相手を追ってから、カップの前へ寄る
  edge: (cam, t, m, wide, boss, p) =>
    cam
      .follow(boss, p.h / 26)
      .move(t, m.leap + 0.2, 0.7, [16, 262, 566 * wide], [10, 0, -36])
      .follow(boss, p.rush * 0.4)
      .move(t, m.land - 0.8, 0.9, [10, 70, 110 * wide], [30, 30, -280])
      // 止まった親分へ、旗の人形と一緒に寄る
      .move(t, m.land, 0.95, [14, 58, -290 + 270 * wide], [34, 32, -290]),
  // 運ばれる相手の下に、話している人形と札が来るように、少し高い所から
  belt: (cam, t, m, wide, boss, p) =>
    cam
      .move(t, m.leap, 0.8, [-110, 72, 132 * wide], [-150, 42, -145])
      .move(t, 1.6, 1.05, [66, 112, 200 * wide], [78, 28, -140])
      .move(t, 3.15, 0.8, [40, 70, 268 * wide], [118, 38, 0])
      .follow(boss, p.h / 110),
};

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
  private trail?: Trail;
  private desk: DeskSet | null = null;
  private readonly spot = new THREE.Vector3();
  private readonly muzzle = new THREE.Vector3();

  constructor() {
    this.group.add(this.fans.group, this.thud.ring);
  }

  enter(desk: DeskSet): void {
    this.desk = desk;
    desk.crowd.settled = true;
    const { way } = desk.story;
    if (way === 'drop' || way === 'belt') return;
    this.trail = new Trail(way === 'fire' ? THROWS : []);
    this.group.add(this.trail.group);
  }

  frame(camera: THREE.PerspectiveCamera, rigs: readonly VehicleRig[]): void {
    const calm = fxMotion.calm,
      t = this.t;
    // 試合の始まりの姿（描画が毎フレーム置き直す）。場面の終わりに、ここへ戻る
    const goal = rigs[1].root.position.clone(),
      mine = rigs[0].root.position.clone();
    const heads = rigs.map((r) => -r.body.rotation.y);
    this.boss ??= new Actor(rigs[1]);
    this.me ??= new Actor(rigs[0]);
    this.eyes ??= new Headlights(rigs[1]);
    const { boss, me, eyes, thud } = this;
    const desk = this.desk!,
      { story } = desk,
      { seat, way } = story;
    const m = BOSS_IN[way];
    const go = (at: number) => walk(way, at, seat, goal, WATCH, heads[1]);

    // 相手: 沈んで目が光る → 出てくる → 向かい合う
    const p = go(t);
    boss.put(p.x, p.y, p.z, p.head, p.h, p.pitch, p.squash);
    boss.rig.turret.rotation.y = 0;
    roll(boss, p.run);
    const { glare, leap, land, turn } = m;
    const open = calm ? Number(t >= glare) : clamp((t - glare) * 5) * (t > glare + 0.16 && t < glare + 0.27 ? 0.2 : 1);
    eyes.set(open * (1 - (calm ? 0 : ease((t - turn - 0.6) / 0.6))), p.head);
    thud.set(p.since, p.hit.x, 0, p.hit.z, boss.rig.R * 4.6);
    // カップは、相手が出ていくと台に戻る
    story.hold(boss, 1 - (calm ? Number(t >= leap) : ease((t - leap + 0.3) / 0.35)), t);

    const s = t - land;
    if (this.trail) {
      const { trail } = this;
      trail.begin(camera);
      if (way === 'fire') {
        trail.toss(t, this.muzzle.set(seat.x + 20, seat.y + 26, seat.z + 14), turn + 0.6);
        trail.smoke(t - 1.85, 1.9, goal.x + 18, goal.z - 26, 62);
      } else trail.dust(p.rush, (k) => go(t - k * 0.028));
      trail.end();
    }

    // 自分: 居すわる相手を見上げ、着地で少し跳ね、相手へ向き直る
    const up = Math.atan2(seat.z - mine.z, seat.x - mine.x);
    const see = Math.atan2(p.z - mine.z, p.x - mine.x);
    const look = turnTo(
      turnTo(up + 0.5, see, calm ? Number(t >= leap) : ease((t - leap) / 0.5)),
      heads[0],
      calm ? Number(t >= turn) : ease((t - (way === 'edge' ? turn : land)) / 0.7),
    );
    const jump = hopping(p.since / 0.36, 1, 9) + hopping((t - turn - 0.5) / 0.8, 2, 11);
    me.put(mine.x, mine.y, mine.z, look, calm ? 0 : jump);
    me.rig.turret.rotation.y = 0;

    // 客席は、相手が出てくると盛り上がる
    desk.crowd.update(t, calm ? 0 : s < 0 ? 0.25 + p.rush * 0.4 : Math.max(0.3, 1 - s * 0.3));
    this.cheer(t, m, calm, p);

    // 背中のバッジまで入るように、車体の少し上を追う
    boss.rig.body.getWorldPosition(this.spot);
    this.spot.y += boss.rig.R * 1.1;
    const wide = Math.max(1, 1.5 / camera.aspect);
    this.cam
      .start(
        story.greedy ? [seat.x - 40, 62, -190] : [seat.x + 82, seat.y - 2, 150 * wide],
        story.greedy ? [seat.x, seat.y + 34, seat.z] : [seat.x + 6, seat.y - 16, -240],
      )
      .move(
        t,
        0.1,
        Math.min(1.5, leap),
        [seat.x + 66, seat.y + 40, seat.z + 236 * wide],
        [seat.x + 8, seat.y + 36, seat.z],
      );
    FILMS[way](this.cam, t, m, wide, this.spot, p);
    faceOff(this.cam, t, turn, camera.aspect, way).apply(camera);
    thud.shake(camera, p.since);
  }

  /** 旗の人形: 相手が出てくるのに合わせて左から跳ねてきて、相手を見てから、こちらを向いて応援する */
  private cheer(t: number, m: BossMarks, calm: boolean, p: Pose): void {
    const { doll, say, turn, end } = m;
    const { way } = this.desk!.story;
    const at = LEADS[way] ?? LEAD,
      to = FOLLOW[way] ?? at;
    const come = calm ? Number(t >= m.land) : ease((t - m.land - 0.05) / 0.8);
    const near = { x: lerp(at.x, to.x, come), z: lerp(at.z, to.z, come) };
    const u = calm ? Number(t >= doll) : clamp((t - doll) / 0.8),
      off = calm ? 0 : clamp((t - end + 0.55) / 0.5);
    const z = near.z + off * 190 * Math.sign(near.z),
      x = near.x - (1 - u) * 190 - off * 40;
    if (u <= 0) return this.fans.hide(0);
    // 相手のほうを見ながら、顔はこちらからも見える向き
    const see = Math.atan2(p.x - x, p.z - z) * 0.55;
    const yaw =
      off > 0 ? 0 : turnTo(turnTo(Math.PI / 2, see, u), -0.15, calm ? Number(t >= turn) : ease((t - turn) / 0.4));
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

  dispose(later: THREE.Material[]): void {
    this.boss?.release();
    this.me?.release();
    if (this.eyes) this.eyes.dispose(later);
    this.group.removeFromParent();
    disposeTree(this.group, later);
  }
}
