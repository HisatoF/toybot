/**
 * リーグに着いたときの場面（ADR-312）。最後の相手が空から場へ降ってきて、観客の人形が逃げ出し、相手は本の山に居すわる。
 * ここから、勝つたびに人形が席へ戻ってくる（crowd.ts）。終わりの構図は、左に自分・右にこの試合の相手。
 *
 * 試合の画面（BattleView）の机・マシン・観客をそのまま使う。いつ何が起きるかは秒だけで決まる。せりふは app の league-story.ts。
 */
import * as THREE from 'three';
import { Actor, Dolly, Thud, clamp, lerp, turnTo } from './actor';
import { ease } from './camera-track';
import { FAN_TALL, Fans, hopping } from './fans';
import { faceOff } from './boss-in';
import type { AfterView, DeskSet } from './first-win';
import { disposeTree } from './look';
import { fxMotion } from './motion';
import { WATCH } from './story-set';
import type { VehicleRig } from './vehicle';

/** 場面の区切り（秒）: 相手が落ちてくる・着地して人形が逃げる・話す・本の山へ跳ぶ・居すわる・2 つ目のせりふ・VS の札へ */
export const ARRIVE = { drop: 0.75, land: 1.3, say: 2.1, up: 4.35, sit: 5.15, turn: 5.3, end: 7.7 } as const;

/** 着地する所 */
const SPOT = { x: 46, z: -56 };
/** 場で遊んでいる人形（番号 0 が旗の人形。自分のとなり） */
const DOLLS: [x: number, z: number][] = [
  [-128, 44],
  [-86, -52],
  [-18, 22],
  [34, -14],
  [96, 30],
  [118, -70],
  [20, 96],
];
const EDGE = 440;

export class ArriveView implements AfterView {
  readonly group = new THREE.Group();
  t = 0;
  readonly head = new THREE.Vector3();
  private readonly fans = new Fans(DOLLS.length);
  private readonly thud = new Thud();
  private readonly cam = new Dolly();
  private me?: Actor;
  private foe?: Actor;
  private desk: DeskSet | null = null;
  private readonly spot = new THREE.Vector3();

  constructor() {
    this.group.add(this.fans.group, this.thud.ring);
  }

  enter(desk: DeskSet): void {
    this.desk = desk;
    desk.crowd.fled = 0;
    desk.crowd.settled = true;
  }

  frame(camera: THREE.PerspectiveCamera, rigs: readonly VehicleRig[]): void {
    const calm = fxMotion.calm,
      t = this.t;
    const mine = rigs[0].root.position.clone(),
      far = rigs[1].root.position.clone();
    const heads = rigs.map((r) => -r.body.rotation.y);
    this.me ??= new Actor(rigs[0]);
    this.foe ??= new Actor(rigs[1]);
    const { desk, me, foe, thud } = this;
    const { story, crowd } = desk!;
    const { drop, land, up, sit, turn } = ARRIVE;
    const s = t - land;
    crowd.fled = Math.max(0, s);
    crowd.update(t, calm || s > 0 ? 0 : 0.45);

    // 居すわる相手: 空から落ちる → 場を見回す → 本の山へ
    const boss = story.boss;
    if (boss) {
      const fall = calm ? Number(t >= drop) : clamp((t - drop) / (land - drop));
      const u = calm ? Number(t >= up) : clamp((t - up) / (sit - up));
      const back = t - sit;
      const { seat } = story;
      const squash =
        calm || s < 0
          ? 0
          : Math.exp(-s * 7) * Math.cos(s * 19) * 0.3 +
            (back > 0 ? Math.exp(-back * 8) * Math.cos(back * 20) * 0.2 : 0);
      const arc = Math.sin(u * Math.PI);
      const head = turnTo(Math.PI * 0.72, WATCH, ease(u));
      boss.put(
        lerp(SPOT.x, seat.x, u),
        lerp(0, seat.y, u),
        lerp(SPOT.z, seat.z, u),
        head,
        (1 - fall * fall) * 420 + arc * 90,
        calm ? 0 : Math.cos(u * Math.PI) * 0.35 * Math.min(1, arc * 3),
        squash,
      );
      boss.rig.root.visible = fall > 0;
      boss.rig.turret.rotation.y = calm || s < 0.4 || u > 0 ? 0 : Math.sin((s - 0.4) * 2.6) * 0.7;
      thud.set(s, SPOT.x, 0, SPOT.z, boss.rig.R * 5.4);
      boss.rig.body.getWorldPosition(this.spot);
    }

    // 自分は、降ってきた相手を見て、本の山を目で追い、終わりに試合の向きへ
    const at = Math.atan2(SPOT.z - mine.z, SPOT.x - mine.x);
    const high = Math.atan2(story.seat.z - mine.z, story.seat.x - mine.x);
    const go = (from: number, long: number) => (calm ? Number(t >= from) : ease((t - from) / long));
    const head = turnTo(turnTo(turnTo(heads[0], at, go(land, 0.3)), high + 0.6, go(up, 0.7)), heads[0], go(turn, 0.7));
    me.put(mine.x, mine.y, mine.z, head, calm ? 0 : hopping(s / 0.4, 1, 13) + hopping((t - turn - 0.5) / 0.8, 2, 10));
    me.rig.turret.rotation.y = 0;

    // この試合の相手は、終わりに右から走ってくる
    const drive = calm ? Number(t >= turn) : ease((t - turn - 0.2) / 1.5);
    foe.put(far.x + (1 - drive) * 330, far.y, far.z, heads[1]);
    foe.rig.root.visible = drive > 0;
    for (const w of foe.rig.wheels) w.rotation.y = ((1 - drive) * 330) / w.radius;

    this.dolls(t, calm);
    this.film(camera, t);
    thud.shake(camera, s);
  }

  /** 場の人形: 自分のまわりで喜んでいる → 着地に驚いて跳ねる → 場の外へ逃げる。旗の人形だけが、自分のとなりに残る */
  private dolls(t: number, calm: boolean): void {
    const { land, say, turn, end } = ARRIVE;
    const s = t - land;
    DOLLS.forEach(([x, z], i) => {
      const dx = x - SPOT.x,
        dz = z - SPOT.z,
        far = Math.hypot(dx, dz);
      const startle = 0.06 + far / 900;
      const run = calm ? Number(s >= 0) : clamp((s - startle - 0.3) / 1.25);
      const away = Math.atan2(dx, dz);
      const jump = hopping((s - startle) / 0.32, 1, 15);
      if (i) {
        if (run >= 1) return this.fans.hide(i);
        const out = run * EDGE;
        const joy = s < 0 ? Math.abs(Math.sin(t * 6 + i * 1.9)) * 8 : Math.max(jump, hopping(run, 6, 13));
        const look = s < startle ? Math.atan2(-190 - x, -z) : away;
        this.fans.stand(
          i,
          x + Math.sin(away) * out,
          0,
          z + Math.cos(away) * out,
          look,
          calm ? 0 : joy,
          0,
          run ? 0.18 : 0,
        );
        return;
      }
      // 旗の人形: 自分のかげへ下がり、話すときはこちらを向く
      const hide = calm ? Number(s >= 0) : ease((s - startle - 0.2) / 0.45);
      const off = calm ? 0 : clamp((t - end + 0.5) / 0.45);
      const px = lerp(x, -140, hide) - off * 60,
        pz = lerp(z, 58, hide) + off * 190;
      const see = Math.atan2(SPOT.x - px, SPOT.z - pz);
      const talk = calm ? Number(t >= turn) : ease((t - turn) / 0.35);
      const yaw = off > 0 ? 0 : turnTo(turnTo(Math.PI * 0.6, see * 0.45, hide), 0.12, talk);
      const cheer = Math.max(jump, hopping((t - say) / 0.5, 1, 9), hopping((t - turn - 0.15) / 0.9, 2, 14));
      const hop = calm
        ? 0
        : off > 0
          ? hopping(off, 2, 14)
          : Math.max(cheer, Math.abs(Math.sin(t * 5)) * (s < 0 ? 8 : 1.5));
      this.fans.stand(0, px, 0, pz, yaw, hop, calm ? 0 : Math.sin(t * 4) * 0.05);
      this.head.set(px, hop + FAN_TALL * 1.12 + 5, pz);
    });
    this.fans.flush();
  }

  /** カメラ: 遊んでいる場ぜんたい → 旗の人形と、奥の相手 → 本の山へ跳ぶのを追う → 向かい合う 2 台 */
  private film(camera: THREE.PerspectiveCamera, t: number): void {
    const wide = Math.max(1, 1.5 / camera.aspect);
    const { land, up, sit, turn } = ARRIVE;
    const cam = this.cam
      .start([-20, 150, 372 * wide], [6, 8, -40])
      .move(t, land + 0.25, 0.9, [-160, 64, 238 * wide], [-66, 24, -40])
      .move(t, up - 0.05, 0.95, [-126, 84, 262 * wide], [-146, 34, -210])
      .follow(this.spot, Math.sin(clamp((t - up) / (sit - up)) * Math.PI) * 0.7);
    faceOff(cam, t, turn + 0.25, camera.aspect).apply(camera);
  }

  dispose(later: THREE.Material[]): void {
    this.me?.release();
    this.foe?.release();
    if (this.desk) this.desk.crowd.fled = null;
    this.group.removeFromParent();
    disposeTree(this.group, later);
  }
}
