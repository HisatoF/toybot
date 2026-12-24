/**
 * 初勝利の後の場面（ADR-310）。始まりで荒らされていた人形たちが、勝ったマシンのもとへ跳ねてきて、
 * 旗の人形が声をかける。それから机の奥の金のカップへカメラを向け、「ナンバーワン」が何かを見せる。
 *
 * 試合の画面（BattleView）の机・マシン・明かりをそのまま使い、足すのは人形とカップの光だけ。
 * いつ何が起きるかは app の first-win.ts、ここは秒だけで決まる絵。勝ったマシンがどこにいても、同じ見え方になるように組む。
 */
import * as THREE from 'three';
import { ease } from './camera-track';
import { FAN_TALL, Fans, hopping } from './fans';
import { LAMP, disposeTree } from './look';
import { fxMotion } from './motion';
import { DESK_Y } from './room';
import { CUP_AT } from './room-cup';
import { glowTex, paint } from './tex';
import type { VehicleRig } from './vehicle';

/** 場面の区切り（秒）: 人形が着いて話す・カップのほうを向いて誘う・カップへ寄る・結果の札へ */
export const FIRST_WIN = { say: 1.45, goal: 3.9, cup: 5.9, end: 8.1 } as const;

/** 決着の後に挟む場面。BattleView が毎フレーム、いつものカメラを決めた後に呼ぶ */
export interface AfterView {
  readonly group: THREE.Group;
  /** flare = 画面の照り返しに使う点の光。場面の明かりに借りる（光の数は増やさない） */
  frame(camera: THREE.PerspectiveCamera, rigs: readonly VehicleRig[], flare: THREE.PointLight): void;
  /** 机から外して片付ける。材質は later に入れて、次の描画のあとで捨てる */
  dispose(later: THREE.Material[]): void;
}

const CUP = new THREE.Vector3(CUP_AT.x, DESK_Y + CUP_AT.foot + 36, CUP_AT.z);
/** 人形の立つ所: 旗の人形のいる側を正とした横と、カップのほうへの奥行き。番号 0 が旗の人形 */
const SPOTS: [number, number][] = [
  [38, -10],
  [-40, 12],
  [70, 26],
  [-22, 46],
  [26, 48],
  [-74, 34],
];
/** 旗の人形の場所の候補（はじめから順に、空いている所） */
const LEAD: [number, number][] = [SPOTS[0], [36, -30], [22, -42]];
const EDGE = 284;
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const turnTo = (a: number, b: number, u: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;

export class FirstWinView implements AfterView {
  readonly group = new THREE.Group();
  /** 今の秒。app が進める */
  t = 0;
  private readonly fans = new Fans(SPOTS.length);
  private readonly halo: THREE.Sprite;
  private readonly cone: THREE.Mesh<THREE.CylinderGeometry, THREE.MeshBasicMaterial>;
  private readonly fade: THREE.Texture;
  private readonly spots: THREE.Vector3[] = [];
  private side = 1;
  private readonly to = new THREE.Vector3();
  private readonly across = new THREE.Vector3();
  private readonly at = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly next = { at: new THREE.Vector3(), look: new THREE.Vector3() };
  /** はじめの寄りの場所。勝ったマシンの場所が分かったときに決める */
  private readonly meet = { at: new THREE.Vector3(), look: new THREE.Vector3() };
  private readonly base = { at: new THREE.Vector3(), turn: new THREE.Quaternion() };
  /** 旗の人形の頭の上（世界の座標。せりふの札を出す所） */
  readonly head = new THREE.Vector3();

  constructor() {
    this.fade = paint(4, 64, (c) => {
      const g = c.createLinearGradient(0, 0, 0, 64);
      g.addColorStop(0, 'rgba(255,255,255,0.9)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = g;
      c.fillRect(0, 0, 4, 64);
    });
    const soft = { transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false };
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ ...soft, map: glowTex(), color: LAMP }));
    this.halo.position.copy(CUP).z -= 24;
    this.halo.scale.setScalar(190);
    this.cone = new THREE.Mesh(
      new THREE.CylinderGeometry(16, 84, 300, 28, 1, true),
      new THREE.MeshBasicMaterial({ ...soft, map: this.fade, color: LAMP, side: THREE.DoubleSide }),
    );
    this.cone.position.set(CUP.x, DESK_Y + 150, CUP.z);
    this.group.add(this.fans.group, this.halo, this.cone);
  }

  /** 人形の立つ所を決める。負けたマシンと場の外を避ける */
  private place(me: THREE.Vector3, foe: THREE.Vector3, wide: number): void {
    this.to.copy(CUP).sub(me).setY(0).normalize();
    this.across.set(-this.to.z, 0, this.to.x);
    const spot = (x: number, z: number) =>
      me
        .clone()
        .addScaledVector(this.across, x * this.side)
        .addScaledVector(this.to, z);
    const clear = (p: THREE.Vector3) =>
      Math.max(Math.abs(p.x), Math.abs(p.z)) <= EDGE && Math.hypot(p.x - foe.x, p.z - foe.z) > 38;
    // 旗の人形は、場のまん中に近い側に立つ。負けたマシンが転がっていれば反対側、それもだめなら手前へ
    const inner = this.across.x * me.x + this.across.z * me.z > 0 ? -1 : 1;
    const tries = LEAD.flatMap((at) => [inner, -inner].map((side) => ({ at, side })));
    const best = tries.find(({ at, side }) => ((this.side = side), clear(spot(...at)))) ?? tries[0];
    this.side = best.side;
    for (const [x, z] of [best.at, ...SPOTS.slice(1)]) {
      const p = spot(x, z);
      for (let k = 0; k < 3 && !clear(p); k++) p.addScaledVector(this.to, 24);
      this.spots.push(p.set(clamp(p.x, -EDGE, EDGE), 0, clamp(p.z, -EDGE, EDGE)));
    }
    const { at, look } = this.meet;
    at.copy(me)
      .addScaledVector(this.to, -124 * wide)
      .addScaledVector(this.across, 30 * this.side)
      .setY(44 * wide);
    // 観客の列の外へは出ない（人形の頭が手前をふさぐ）。はみ出す分は手前へ引く
    const over = Math.max(0, Math.abs(at.x) - 312);
    at.x -= Math.sign(at.x) * over;
    at.z += over * 1.4;
    look
      .copy(me)
      .addScaledVector(this.across, 16 * this.side)
      .setY(21);
  }

  frame(camera: THREE.PerspectiveCamera, rigs: readonly VehicleRig[], flare: THREE.PointLight): void {
    const calm = fxMotion.calm,
      t = this.t;
    const me = rigs[0].root.position;
    const wide = Math.max(1, 1.5 / camera.aspect);
    if (!this.spots.length) this.place(me, rigs[1].root.position, wide);
    this.cheer(t, calm);
    this.winner(rigs[0], t, calm);
    const lit = calm ? Number(t > FIRST_WIN.goal) : ease((t - FIRST_WIN.goal - 0.5) / 0.9);
    this.halo.material.opacity = lit * (calm ? 0.6 : 0.6 + Math.sin(t * 3.1) * 0.08);
    this.cone.material.opacity = lit * 0.2;
    if (lit > 0) {
      flare.color.set(LAMP);
      flare.position.set(CUP.x - 46, CUP.y + 40, CUP.z + 74);
      flare.intensity = 4200 * lit;
    }
    this.film(camera, me, t, wide, calm);
  }

  private cheer(t: number, calm: boolean): void {
    const cup = Math.atan2(this.to.x, this.to.z);
    this.spots.forEach((p, i) => {
      const from = calm ? 0 : 0.1 + i * 0.13,
        u = calm ? 1 : clamp((t - from) / 1.1);
      // 場の外から跳ねてくる: 旗の人形は横から、ほかは奥から
      const [x] = SPOTS[i];
      const far = (1 - u) * 180,
        way = Math.sign(x) * this.side;
      const px = p.x + this.across.x * way * far + this.to.x * far * (i ? 0.7 : -0.2),
        pz = p.z + this.across.z * way * far + this.to.z * far * (i ? 0.7 : -0.2);
      // 着いたら、旗の人形はこちらへ、ほかは勝ったマシンのほうへ向く。誘うときに、みんなカップを向く
      const eye = i ? this.spots[0] : this.meet.at;
      const come = Math.atan2(p.x - px, p.z - pz);
      const talk = i ? Math.atan2(eye.x - p.x, eye.z - p.z) * 0.5 : Math.atan2(eye.x - p.x, eye.z - p.z);
      let yaw = u < 1 ? come : talk;
      const back = calm ? Number(t > FIRST_WIN.goal) : ease((t - FIRST_WIN.goal - 0.15 - i * 0.07) / 0.4);
      yaw = turnTo(yaw, cup, back);
      // 話し始めに 2 回、誘うときに 1 回、大きく跳ねる
      const joy = Math.max(
        hopping((t - FIRST_WIN.say - i * 0.09) / 0.9, 2, i ? 9 : 14),
        hopping((t - FIRST_WIN.goal - 0.1 - i * 0.06) / 0.5, 1, 12),
      );
      const hop = calm ? 0 : u < 1 ? hopping(u, 5, 13) : Math.max(joy, Math.abs(Math.sin(t * 5 + i * 1.7)) * 1.5);
      const sway = calm ? 0 : Math.sin(t * 4 + i) * 0.05;
      this.fans.stand(i, px, 0, pz, yaw, hop, sway, u < 1 && !calm ? 0.14 : 0);
      if (!i) this.head.set(px, hop + FAN_TALL * 1.12 + 5, pz);
    });
    this.fans.flush();
  }

  /** 勝ったマシンは旗の人形を見て、誘われると一緒にカップを向く */
  private winner(rig: VehicleRig, t: number, calm: boolean): void {
    const u = calm ? 1 : ease((t - 0.2) / 0.9),
      v = calm ? Number(t > FIRST_WIN.goal) : ease((t - FIRST_WIN.goal - 0.3) / 0.6);
    const lead = this.spots[0],
      me = rig.root.position;
    const see = Math.atan2(lead.z - me.z, lead.x - me.x);
    const head = turnTo(turnTo(-rig.body.rotation.y, see - 0.5 * this.side, u), Math.atan2(this.to.z, this.to.x), v);
    rig.body.rotation.y = -head;
    rig.turret.rotation.y *= 1 - u;
    const hop = hopping((t - FIRST_WIN.say - 0.5) / 0.4, 1, 8) + hopping((t - FIRST_WIN.goal - 0.7) / 0.4, 1, 10);
    rig.body.position.y = rig.body.position.y * (1 - u) + (calm ? 0 : hop);
  }

  /** カメラ: 決着の引きの絵 → マシンと人形のそば → 肩ごしにカップ → カップへ寄る */
  private film(camera: THREE.PerspectiveCamera, me: THREE.Vector3, t: number, wide: number, calm: boolean): void {
    this.base.at.copy(camera.position);
    this.base.turn.copy(camera.quaternion);
    const { at, look, next, meet, to, across, side } = this;
    at.copy(meet.at);
    look.copy(meet.look);
    const step = (u: number) => {
      at.lerp(next.at, u);
      look.lerp(next.look, u);
    };
    next.at
      .copy(me)
      .addScaledVector(to, -150 * wide)
      .addScaledVector(across, 12 * side)
      .setY(78 * wide);
    next.look.copy(me).lerp(CUP, 0.3).setY(12);
    step(calm ? Number(t > FIRST_WIN.goal) : ease((t - FIRST_WIN.goal - 0.2) / 1.5));
    next.at.set(CUP.x - 16, 92 * wide, CUP.z + 238 * wide);
    next.look.set(CUP.x, CUP.y - 20, CUP.z);
    step(calm ? Number(t > FIRST_WIN.cup) : ease((t - FIRST_WIN.cup) / 1.7));
    camera.position.copy(at);
    camera.lookAt(look);
    const u = calm ? 1 : ease(t / 1.35);
    if (u >= 1) return;
    camera.position.lerp(this.base.at, 1 - u);
    camera.quaternion.slerp(this.base.turn, 1 - u);
  }

  dispose(later: THREE.Material[]): void {
    this.group.removeFromParent();
    disposeTree(this.group, later);
    this.fade.dispose();
  }
}
