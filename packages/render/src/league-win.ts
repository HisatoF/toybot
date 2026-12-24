/**
 * リーグに優勝したときの場面（ADR-311）。勝ったマシンが闘技場から机の奥の表彰台へ跳び、リーグごとに 1 段ずつ登る。
 * 1 の台へ立つと、金のカップが頭の上に上がる。いつ何が起きるかは秒だけで決まり、だれが・どの段に立つかは app の league-show.ts が渡す。
 *
 * 試合の画面（BattleView）の机・マシン・カップ・明かりをそのまま使う。足すのは人形・次の強敵・お祝いの相手・紙ふぶき。
 */
import * as THREE from 'three';
import type { Build } from '@toybot/types';
import { ease } from './camera-track';
import { FAN_TALL, Fans, hopping } from './fans';
import type { AfterView } from './first-win';
import { Headlights } from './headlights';
import { blobTex, disposeTree, hue } from './look';
import { fxMotion } from './motion';
import { CUP_AT, CupLight, GOLD, STEPS, type Step } from './room-cup';
import { hash01 } from './tex';
import { buildVehicle, type VehicleRig } from './vehicle';

/** 場面の区切り（秒）: 台に着く・話す・2 つ目のせりふ（カップや強敵へ目を向ける）・優勝の札の構図へ引く・札を出す */
export const LEAGUE_WIN = { land: 1.5, say: 2, turn: 4.2, frame: 6.3, end: 7.3 } as const;

/** 場面に出てくるマシン。r = 体の半径 */
export interface Guest {
  build: Build;
  r: number;
}
export interface LeagueShow {
  /** 勝ったマシンが立つ段 */
  step: Step;
  /** カップを受け取る（頭の上に掲げる）。1 の台に立つときだけ */
  crown: boolean;
  /** 2 つ目のせりふで 1 の台に現れる、次のリーグの最後の相手 */
  guard?: Guest;
  /** お祝いに来る、これまでに倒した相手（最後が、今倒した相手） */
  guests: Guest[];
}

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = THREE.MathUtils.lerp;
const turnTo = (a: number, b: number, u: number) => a + Math.atan2(Math.sin(b - a), Math.cos(b - a)) * u;

const LEAP = { from: 0.25, high: 90 };
/** 台の上での向き: 少し斜めに、手前を向く */
const FRONT = Math.PI / 2;
/** お祝いの相手が立つ所（台のまん中から。y は机の面から） */
const SEATS: [x: number, y: number, z: number, turn: number][] = [
  [98, 0, 44, 0.75],
  [STEPS[2].x, STEPS[2].h, 0, -0.5],
  [-98, 0, 44, -0.75],
  [STEPS[3].x, STEPS[3].h, 0, 0.5],
];
/** 持ち上げたカップの大きさ。いちばん小さいマシンの上でも、重く見えないように縮める */
const HELD = 0.78;
/** 人形の立つ所（まん中から）。番号 0 の旗の人形は、段によって替わる */
const CROWD: [number, number][] = [
  [-86, 90],
  [66, 96],
  [-26, 104],
  [96, 104],
  [-98, 106],
];
const LEAD: Record<Step, [x: number, y: number, z: number]> = {
  1: [STEPS[3].x + 14, STEPS[3].h, 12],
  2: [30, 0, 54],
  3: [-26, 0, 54],
};
const FLAKES = 90;
const PAPERS = [GOLD, '#F6F1E4', '#F2B9A0', '#8FD3C8'];

/** 影つきの 1 台。場の明かりの影は表彰台まで届かないので、足もとに置く */
class Actor {
  /** いちばん高い所（カップを、この上に掲げる） */
  readonly top: number;
  private readonly shadow: THREE.Mesh<THREE.PlaneGeometry, THREE.MeshBasicMaterial>;

  constructor(readonly rig: VehicleRig) {
    const R = rig.R;
    this.shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.min(56, R * 3.4), Math.min(58, R * 3)),
      new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, opacity: 0, depthWrite: false }),
    );
    this.shadow.rotation.x = -Math.PI / 2;
    this.shadow.renderOrder = -1;
    rig.root.add(this.shadow);
    rig.ring.visible = false;
    rig.root.updateMatrixWorld(true);
    const high =
      new THREE.Box3().setFromObject(rig.body, true).max.y - rig.body.getWorldPosition(new THREE.Vector3()).y;
    this.top = clamp(high, R, R * 2.8);
  }

  /** 足もとの高さ floor の所に、h だけ浮かせて置く */
  put(x: number, floor: number, z: number, head: number, h = 0, pitch = 0, squash = 0): void {
    const { rig, shadow } = this;
    rig.root.visible = true;
    rig.root.position.set(x, floor, z);
    rig.body.position.y = h;
    rig.body.rotation.order = 'YZX';
    rig.body.rotation.set(0, -head, pitch);
    rig.body.scale.set(1 + squash * 0.5, 1 - squash, 1 + squash * 0.5);
    shadow.position.y = 0.5;
    shadow.material.opacity = 0.5 * (1 - clamp(h / 70));
  }

  /** 借りたマシンを、元の姿で返す */
  release(): void {
    this.shadow.removeFromParent();
    this.shadow.geometry.dispose();
    this.shadow.material.dispose();
    this.rig.ring.visible = true;
  }
}

export class LeagueWinView implements AfterView {
  readonly group = new THREE.Group();
  t = 0;
  readonly head = new THREE.Vector3();
  readonly lean: number;
  private readonly fans = new Fans(CROWD.length + 1);
  private readonly light = new CupLight();
  private readonly guests: Actor[];
  private readonly guard?: Actor;
  private readonly eyes?: Headlights;
  private me?: Actor;
  private cup: THREE.Object3D | null = null;
  private readonly home = new THREE.Vector3();
  /** 表彰台のまん中の、机の面 */
  private readonly base = new THREE.Vector3();
  private readonly start = { at: new THREE.Vector3(), head: 0 };
  private readonly flakes: THREE.InstancedMesh;
  private readonly o = new THREE.Object3D();
  private readonly at = new THREE.Vector3();
  private readonly look = new THREE.Vector3();
  private readonly mid = new THREE.Vector3();
  private readonly shot = { at: new THREE.Vector3(), look: new THREE.Vector3() };
  private readonly from = { at: new THREE.Vector3(), turn: new THREE.Quaternion() };

  constructor(private readonly show: LeagueShow) {
    this.lean = show.guests.length ? 0 : show.step === 3 ? -0.6 : 0.8;
    const join = ({ build, r }: Guest) => {
      const a = new Actor(buildVehicle(build, r, '#FFFFFF'));
      a.rig.root.visible = false;
      this.group.add(a.rig.root);
      return a;
    };
    this.guests = show.guests.map(join);
    if (show.guard) {
      this.guard = join(show.guard);
      this.eyes = new Headlights(this.guard.rig);
    }
    this.flakes = new THREE.InstancedMesh(
      new THREE.PlaneGeometry(4.2, 2.6),
      new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }),
      FLAKES,
    );
    for (let i = 0; i < FLAKES; i++)
      this.flakes.setColorAt(i, hue(show.crown && i % 4 ? GOLD : PAPERS[i % PAPERS.length]));
    this.flakes.frustumCulled = false;
    this.group.add(this.fans.group, this.light.group, this.flakes);
  }

  enter(cup: THREE.Object3D): void {
    this.cup = cup;
    this.home.copy(cup.position);
    this.base.copy(cup.position).y -= CUP_AT.foot;
  }

  frame(camera: THREE.PerspectiveCamera, rigs: readonly VehicleRig[], flare: THREE.PointLight): void {
    const calm = fxMotion.calm,
      t = this.t;
    if (!this.me) {
      this.me = new Actor(rigs[0]);
      this.start.at.copy(rigs[0].root.position);
      this.start.head = -rigs[0].body.rotation.y;
    }
    this.winner(this.me, t, calm);
    this.rivals(t, calm);
    this.cheer(t, calm);
    this.prize(t, calm, flare);
    this.snow(t, calm);
    this.film(camera, t, Math.max(1, 1.5 / camera.aspect), calm);
  }

  /** 闘技場から台へ、ひと跳び。着いたら沈み、せりふに合わせて跳ねる */
  private winner(a: Actor, t: number, calm: boolean): void {
    const { x, h } = STEPS[this.show.step],
      { base, start } = this;
    const u = calm ? 1 : clamp((t - LEAP.from) / (LEAGUE_WIN.land - LEAP.from));
    const s = t - LEAGUE_WIN.land;
    const squash = calm || s < 0 ? 0 : Math.exp(-s * 9) * Math.cos(s * 22) * 0.24;
    const joy =
      hopping((t - LEAGUE_WIN.say - 0.2) / 0.9, 2, 13) +
      (this.show.guard ? 0 : hopping((t - LEAGUE_WIN.turn - 0.3) / 0.9, 2, 13));
    const floor = lerp(start.at.y, base.y + h, u);
    const face = FRONT - (this.show.step === 3 ? -0.45 : 0.45);
    // 強敵が現れたら、上を見上げる
    const up = this.show.guard ? (calm ? Number(t > LEAGUE_WIN.turn) : ease((t - LEAGUE_WIN.turn - 0.4) / 0.5)) : 0;
    const head = turnTo(turnTo(start.head, face, ease(u)), FRONT - 0.95, up);
    const wave = Math.sin(u * Math.PI);
    a.put(
      lerp(start.at.x, base.x + x, u),
      floor,
      lerp(start.at.z, base.z, u),
      head,
      wave * LEAP.high + (calm ? 0 : joy),
      calm ? 0 : Math.cos(u * Math.PI) * 0.5 * Math.min(1, wave * 3) + up * 0.1,
      squash,
    );
    a.rig.turret.rotation.y *= 1 - ease(u);
  }

  /** お祝いの相手は、外から順に跳ねてくる。次の強敵は、台の後ろから 1 の台へ跳び乗る */
  private rivals(t: number, calm: boolean): void {
    const { base } = this;
    const last = this.guests.length - 1;
    this.guests.forEach((a, i) => {
      const [x, y, z, turn] = SEATS[i];
      // 前からの仲間は、はじめから待っている。今倒した相手だけが、あとから来る
      const late = i === last;
      const u = calm || !late ? 1 : clamp((t - LEAGUE_WIN.say - 0.5) / 1);
      a.rig.root.visible = u > 0;
      const far = (1 - u) * 150 * Math.sign(x);
      const joy = hopping((t - LEAGUE_WIN.turn - 0.2 - i * 0.12) / 0.9, 2, 10);
      a.put(
        base.x + x + far,
        base.y + y * Number(u > 0.5),
        base.z + z + (1 - u) * 40,
        FRONT + turn,
        calm ? 0 : Math.sin(u * Math.PI) * 58 + joy,
      );
    });
    if (!this.guard) return;
    const u = calm ? Number(t > LEAGUE_WIN.turn) : clamp((t - LEAGUE_WIN.turn) / 0.6);
    const s = t - LEAGUE_WIN.turn - 0.6;
    this.guard.put(
      base.x,
      base.y + CUP_AT.foot,
      base.z - (1 - u) * 110,
      FRONT + 0.32,
      calm ? 0 : Math.sin(u * Math.PI) * 60 - (1 - u) * 60,
      0,
      calm || s < 0 ? 0 : Math.exp(-s * 9) * Math.cos(s * 22) * 0.2,
    );
    this.guard.rig.root.visible = u > 0;
    this.eyes!.set(calm ? u : clamp((s - 0.15) * 5) * (s > 0.25 && s < 0.36 ? 0.2 : 1), FRONT + 0.32);
  }

  private cheer(t: number, calm: boolean): void {
    const { base, show } = this;
    // お祝いの相手がまわりの台にいるときは、旗の人形は手前に立つ
    const [lx, ly, lz] = show.guests.length ? [8, 0, 90] : LEAD[show.step];
    const wide = show.guests.length > 2;
    for (let i = 0; i <= CROWD.length; i++) {
      const [x, z] = i ? CROWD[i - 1] : [lx, lz];
      const floor = i ? 0 : ly;
      const u = calm ? 1 : clamp((t - 0.7 - i * 0.12) / 1.1);
      // 旗の人形は手前から来る（横には、本の山と鉛筆立てがある）
      const far = (1 - u) * (i ? 120 : 24) * (Math.sign(x) || 1);
      const joy = Math.max(
        hopping((t - LEAGUE_WIN.say - i * 0.08) / 0.9, 2, i ? 9 : 14),
        hopping((t - LEAGUE_WIN.turn - i * 0.07) / 0.9, 2, i ? 9 : 12),
      );
      const hop = calm ? 0 : u < 1 ? hopping(u, 4, 13) : Math.max(joy, Math.abs(Math.sin(t * 5 + i * 1.7)) * 1.6);
      const px = base.x + x * (i && wide ? 0.72 : 1) + far,
        pz = base.z + z + (i ? 0 : (1 - u) * 100);
      // 旗の人形はこちらへ、ほかは台を見上げる
      const yaw = i ? Math.atan2(base.x - px, base.z - pz) : -Math.atan2(lx, 210);
      this.fans.stand(i, px, base.y + floor * Number(u > 0.8), pz, yaw, hop, calm ? 0 : Math.sin(t * 4 + i) * 0.05);
      if (!i) this.head.set(px, base.y + floor + hop + FAN_TALL * 1.12 + 5, pz);
    }
    this.fans.flush();
  }

  /** カップ: いつもは 1 の台の上。1 の台に立った物の頭の上へ、回りながら上がる */
  private prize(t: number, calm: boolean, flare: THREE.PointLight): void {
    const { cup, show, home, base } = this;
    const holder = show.crown ? this.me : this.guard;
    const from = show.crown ? LEAGUE_WIN.land - 0.55 : LEAGUE_WIN.turn - 0.05;
    const s = holder ? t - from : -1;
    const u = calm ? Number(s > 0) : clamp(s / 0.7);
    // 行き過ぎてから戻る
    const rise = u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 5);
    const high = holder ? CUP_AT.foot + holder.top + 6 : 0;
    this.mid.copy(home);
    if (holder && s > 0) {
      const bob = calm ? 0 : Math.sin(t * 2.2) * 2 * u;
      this.mid.y = lerp(home.y, base.y + high, rise) + bob;
    }
    if (cup) {
      cup.position.copy(this.mid);
      cup.scale.setScalar(holder ? lerp(1, HELD, clamp(rise)) : 1);
      cup.rotation.y = calm || !holder ? 0 : Math.max(0, s) * (show.crown ? 0.9 : 0.35);
    }
    // 受け取るときと、下の段から見上げるときに光る。強敵が持つときは、後ろから照らす
    const on = show.crown ? LEAGUE_WIN.land - 0.3 : LEAGUE_WIN.turn - 0.2;
    const lit = calm ? Number(t > on) : ease((t - on) / 0.7);
    this.mid.y += 36 * (holder && s > 0 ? HELD : 1);
    this.light.set(this.mid, lit, flare, calm ? 0 : Math.sin(t * 3.1));
  }

  /** 紙ふぶき: 台に着いた時から舞い続ける。受け取るときは金色 */
  private snow(t: number, calm: boolean): void {
    const { o, base } = this;
    const s = t - LEAGUE_WIN.land;
    this.flakes.visible = s > 0 && !calm;
    if (!this.flakes.visible) return;
    const many = this.show.crown ? FLAKES : FLAKES / 2;
    for (let i = 0; i < FLAKES; i++) {
      const a = hash01(i * 3.7),
        b = hash01(i * 7.1 + 2),
        c = hash01(i * 1.9 + 5);
      // 上から順に落ちてきて、下まで落ちたら、また上から
      const run = s * (30 + b * 26) - a * 190;
      const on = i < many && run > 0;
      o.position.set(
        base.x + (c - 0.5) * 330 + Math.sin(t * 1.7 + i) * 8,
        base.y + 205 - (run % 200),
        base.z - 20 + b * 120,
      );
      o.rotation.set(t * (2 + a * 3) + i, t * (1 + b * 2), i);
      o.scale.setScalar(on ? 1 : 0);
      o.updateMatrix();
      this.flakes.setMatrixAt(i, o.matrix);
    }
    this.flakes.instanceMatrix.needsUpdate = true;
  }

  /** カメラ: 決着の引きの絵 → 跳んだマシンを追って表彰台へ → 段のそば → 見せたい物（カップ・強敵・仲間）→ 札の構図 */
  private film(camera: THREE.PerspectiveCamera, t: number, wide: number, calm: boolean): void {
    const { at, look, shot, base, show, from } = this;
    const { x, h } = STEPS[show.step];
    from.at.copy(camera.position);
    from.turn.copy(camera.quaternion);
    // 背の高いマシンが受け取るときは、カップの先まで入るように引く
    const big = show.crown ? Math.max(1, (CUP_AT.foot + this.me!.top + 50) / 134) : 1;
    const aim = (px: number, py: number, pz: number, lx: number, ly: number) => {
      shot.at.set(base.x + px, base.y + py * big * (0.5 + wide / 2), base.z + pz * big * wide);
      shot.look.set(base.x + lx, base.y + ly * big, base.z);
    };
    const step = (u: number) => {
      at.lerp(shot.at, u);
      look.lerp(shot.look, u);
    };
    const go = (from: number, long: number) => (calm ? Number(t >= from) : ease((t - from) / long));
    aim(x * 0.3, 118, 290, x * 0.3, 66);
    at.copy(shot.at);
    look.copy(shot.look);
    if (show.guests.length) aim(8, 92, 286, 4, 60);
    else if (show.crown) aim(12, h + 48, 262, 12, h + 44);
    else aim(x * 0.5, h + 44, 250, x * 0.5, h + 28);
    step(go(LEAGUE_WIN.land + 0.1, 1.3));
    if (show.guests.length) aim(0, 104, 318, 0, 52);
    else if (show.crown) aim(6, 70, 250, 8, 92);
    else if (show.guard) aim(-30, 60, 256, -8, 78);
    else aim(-10, 76, 238, 4, 66);
    step(go(LEAGUE_WIN.turn, 1.5));
    // 札が下半分に重なるので、台を上へ寄せて止める。手前の試合場が台を隠さないように、少し見下ろす
    if (show.crown || show.guard) aim(0, 132, 440, 0, 14);
    else aim(0, 100, 340, 0, 4);
    step(go(LEAGUE_WIN.frame, LEAGUE_WIN.end - LEAGUE_WIN.frame));
    camera.position.copy(at);
    camera.lookAt(look);
    const u = calm ? 1 : ease(t / 1.5);
    if (u >= 1) return;
    camera.position.lerp(from.at, 1 - u);
    camera.quaternion.slerp(from.turn, 1 - u);
  }

  dispose(later: THREE.Material[]): void {
    this.me?.release();
    if (this.cup) {
      this.cup.position.copy(this.home);
      this.cup.rotation.y = 0;
      this.cup.scale.setScalar(1);
    }
    this.group.removeFromParent();
    disposeTree(this.group, later);
    this.light.dispose();
  }
}
