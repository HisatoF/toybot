/**
 * リーグに優勝したときの場面（ADR-311）。勝ったマシンが闘技場から机の奥の表彰台へ跳び、リーグごとに 1 段ずつ登る。
 * 1 の台へ立つと、金のカップが頭の上に上がる。いつ何が起きるかは秒だけで決まり、だれが・どの段に立つかは app の league-show.ts が渡す。
 *
 * 試合の画面（BattleView）の机・マシン・カップ・明かりをそのまま使う。足すのは人形・次の強敵・お祝いの相手・紙ふぶき。
 */
import * as THREE from 'three';
import { Actor, clamp, lerp, turnTo, type Guest } from './actor';
import { ease } from './camera-track';
import { FAN_TALL, Fans, hopping } from './fans';
import { buildBadge, isGold, type BadgeKey } from './badge';
import { BADGE_R } from './badge-case';
import type { AfterView, DeskSet } from './first-win';
import type { StorySet } from './story-set';
import { Headlights } from './headlights';
import { disposeTree, hue } from './look';
import { fxMotion } from './motion';
import { CUP_AT, CupLight, GOLD, STEPS, type Step } from './room-cup';
import { hash01 } from './tex';
import { buildVehicle, type VehicleRig } from './vehicle';

/** 場面の区切り（秒）: 台に着く・話す・2 つ目のせりふ（カップや強敵へ目を向ける）・優勝の札の構図へ引く・札を出す */
export const LEAGUE_WIN = { land: 1.5, say: 2, turn: 4.2, frame: 6.3, end: 7.3 } as const;

export interface LeagueShow {
  /** 勝ったマシンが立つ段 */
  step: Step;
  /** カップを受け取る（頭の上に掲げる）。1 の台に立つときだけ */
  crown: boolean;
  /** 2 つ目のせりふで 1 の台に現れる、次のリーグの最後の相手 */
  guard?: Guest;
  /** お祝いに来る、これまでに倒した相手（最後が、今倒した相手） */
  guests: Guest[];
  /** いたずら団から取りもどした（2 周目は、仲直りにもらった）バッジ。ケースにはめる（ADR-312〜314） */
  badge?: BadgeKey;
}
/** バッジがケースへ飛び始めて、はまるまでの秒 */
export const FIT = { long: 0.75 } as const;
/** 2 つ目のせりふがカップの話になるリーグでは、先にバッジをはめる */
export const early = (show: LeagueShow): boolean =>
  !!show.badge && (!!show.guard || (show.crown && !isGold(show.badge)));
/** バッジがケースへ飛び始める秒 */
export const fitAt = (show: LeagueShow): number => (early(show) ? LEAGUE_WIN.say + 0.35 : LEAGUE_WIN.turn + 0.25);

const LEAP = { from: 0.25, high: 90 };
/** 4 つ目のバッジがそろうまで待つ台（前のリーグで登った 2 の台）と、そこから 1 の台へ跳び上がる秒 */
const CLIMB: { step: Step; from: number; long: number } = { step: 2, from: 0.3, long: 0.5 };
/** 台の上での向き: 少し斜めに、手前を向く */
const FRONT = Math.PI / 2;
/** お祝いの相手が立つ所（台のまん中から。y は机の面から） */
const SEATS: [x: number, y: number, z: number, turn: number][] = [
  // 背の高い相手は 3 の台へ。前に立つと、ケースのくぼみを隠す
  [STEPS[3].x, STEPS[3].h, 0, 0.5],
  [STEPS[2].x, STEPS[2].h, 0, -0.5],
  [-98, 0, 44, -0.75],
  [98, 0, 44, 0.75],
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
/** バッジをはめるリーグ: 旗の人形は 1 の台の手前に立ち、マシンとケースの前を空ける */
const CROWD_CASE: typeof CROWD = [
  [-104, 84],
  [-70, 88],
  [-38, 86],
  [88, 86],
  [204, 70],
];
const LEAD_CASE: [x: number, y: number, z: number] = [-4, 0, 78];
/** バッジが飛ぶと、旗の人形もケースのほうへ寄る */
const LEAD_STEP = 14;
const FLAKES = 90;
const PAPERS = [GOLD, '#F6F1E4', '#F2B9A0', '#8FD3C8'];

export class LeagueWinView implements AfterView {
  readonly group = new THREE.Group();
  t = 0;
  readonly head = new THREE.Vector3();
  readonly lean: number;
  private readonly fans = new Fans(CROWD.length + 1);
  private readonly light = new CupLight();
  readonly guests: Actor[];
  readonly guard?: Actor;
  private readonly eyes?: Headlights;
  private me?: Actor;
  private cup: THREE.Object3D | null = null;
  private story: StorySet | null = null;
  readonly badge?: THREE.Group;
  /** 倒れた相手が付けていたバッジの場所 */
  private readonly lost = new THREE.Vector3();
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
    this.lean = show.guests.length ? 0 : show.badge || show.step === 3 ? -0.6 : 0.8;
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
    if (show.badge) this.group.add((this.badge = buildBadge(show.badge, 1)));
  }

  enter({ cup, story }: Pick<DeskSet, 'cup' | 'story'>): void {
    this.cup = cup;
    this.story = story;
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
      const worn = this.story?.worn;
      if (worn) {
        worn.badge.getWorldPosition(this.lost);
        worn.badge.visible = false;
      } else this.lost.copy(this.start.at).setY(40);
    }
    this.winner(this.me, t, calm);
    this.rivals(t, calm);
    this.cheer(t, calm);
    this.prize(t, calm, flare);
    this.medal(t, calm);
    this.snow(t, calm);
    this.film(camera, t, Math.max(1, 1.5 / camera.aspect), calm);
    this.tidy(camera, rigs[1], t);
  }

  /** 倒れた相手は、カメラから外れたら片付ける。引いた絵で手前に大きく残らず、直ってお祝いに来た相手とも重ならない */
  private tidy(camera: THREE.PerspectiveCamera, foe: VehicleRig | undefined, t: number): void {
    if (t < LEAGUE_WIN.land || !foe?.root.visible) return;
    camera.updateMatrixWorld();
    this.view.setFromProjectionMatrix(this.tidied.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse));
    this.ball.set(foe.root.position, foe.R * 2.2);
    foe.root.visible = this.view.intersectsSphere(this.ball);
    if (!foe.root.visible) this.foe = foe;
  }
  private foe?: VehicleRig;
  private readonly view = new THREE.Frustum();
  private readonly tidied = new THREE.Matrix4();
  private readonly ball = new THREE.Sphere();

  /** 4 つ目のバッジがそろうまでは 2 の台で待ち、2 つ目のせりふで 1 の台へ跳び上がった割合 */
  private climb(t: number): number {
    if (!this.show.crown || !early(this.show)) return 1;
    return fxMotion.calm ? Number(t >= LEAGUE_WIN.turn) : clamp((t - LEAGUE_WIN.turn - CLIMB.from) / CLIMB.long);
  }

  /** 2 の台から 1 の台へ跳ぶ弧の高さ。カップも同じだけ上がって、頭に当たらない */
  private bounce(v: number): number {
    return fxMotion.calm || !early(this.show) || !this.show.crown ? 0 : Math.sin(v * Math.PI) * 28;
  }

  /** 闘技場から台へ、ひと跳び。着いたら沈み、せりふに合わせて跳ねる */
  private winner(a: Actor, t: number, calm: boolean): void {
    const { base, start } = this;
    const v = this.climb(t),
      goal = STEPS[this.show.step];
    const x = lerp(STEPS[CLIMB.step].x, goal.x, v),
      h = lerp(STEPS[CLIMB.step].h, goal.h, v);
    const u = calm ? 1 : clamp((t - LEAP.from) / (LEAGUE_WIN.land - LEAP.from));
    const again = v > 0 && early(this.show) && this.show.crown;
    const s = t - (again ? LEAGUE_WIN.turn + CLIMB.from + CLIMB.long : LEAGUE_WIN.land);
    const squash = calm || s < 0 ? 0 : Math.exp(-s * 9) * Math.cos(s * 22) * 0.24;
    const joy =
      hopping((t - LEAGUE_WIN.say - 0.2) / 0.9, 2, 13) +
      (this.show.guard ? 0 : hopping((t - LEAGUE_WIN.turn - (this.climb(t) < 1 ? 9 : 0.75)) / 0.9, 2, 13));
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
      wave * LEAP.high + (calm ? 0 : v > 0 && v < 1 ? this.bounce(v) : joy),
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
      const far = (1 - u) * 150 * Math.sign(x);
      const joy = hopping((t - LEAGUE_WIN.turn - 0.2 - i * 0.12) / 0.9, 2, 10);
      a.put(
        base.x + x + far,
        base.y + y * Number(u > 0.5),
        base.z + z + (1 - u) * 40,
        FRONT + turn,
        calm ? 0 : Math.sin(u * Math.PI) * 58 + joy,
      );
      a.rig.root.visible = u > 0;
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
    const plain = show.badge && !show.guests.length;
    const [lx, ly, lz] = show.guests.length ? [8, 0, 90] : plain ? LEAD_CASE : LEAD[show.step];
    const crowd = plain ? CROWD_CASE : CROWD;
    const wide = show.guests.length > 2;
    for (let i = 0; i <= crowd.length; i++) {
      const [x, z] = i ? crowd[i - 1] : [lx, lz];
      const floor = i ? 0 : ly;
      const u = calm ? 1 : clamp((t - 0.7 - i * 0.12) / 1.1);
      // 旗の人形は手前から来る（横には、本の山と鉛筆立てがある）
      const far = (1 - u) * (i ? 120 : 24) * (Math.sign(x) || 1);
      const joy = Math.max(
        hopping((t - LEAGUE_WIN.say - i * 0.08) / 0.9, 2, i ? 9 : 14),
        hopping((t - LEAGUE_WIN.turn - i * 0.07) / 0.9, 2, i ? 9 : 12),
      );
      const hop = calm ? 0 : u < 1 ? hopping(u, 4, 13) : Math.max(joy, Math.abs(Math.sin(t * 5 + i * 1.7)) * 1.6);
      const aside =
        i || !plain ? 0 : LEAD_STEP * (calm ? Number(t >= LEAGUE_WIN.turn) : ease((t - LEAGUE_WIN.turn) / 0.7));
      const px = base.x + x * (i && wide ? 0.72 : 1) + far + aside,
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
    const first = early(show);
    const from = !show.crown ? LEAGUE_WIN.turn - 0.05 : first ? LEAGUE_WIN.turn - 0.05 : LEAGUE_WIN.land - 0.55;
    const s = holder ? t - from : -1;
    const u = calm ? Number(s > 0) : clamp(s / 0.7);
    // 行き過ぎてから戻る
    const rise = u >= 1 ? 1 : 1 - Math.pow(1 - u, 3) * Math.cos(u * 5);
    const high = holder ? CUP_AT.foot + holder.top + 6 : 0;
    this.mid.copy(home);
    if (holder && s > 0) {
      const bob = calm ? 0 : Math.sin(t * 2.2) * 2 * u;
      this.mid.y = lerp(home.y, base.y + high, rise) + bob + this.bounce(this.climb(t));
    }
    if (cup) {
      cup.position.copy(this.mid);
      cup.scale.setScalar(holder ? lerp(1, HELD, clamp(rise)) : 1);
      cup.rotation.y = calm || !holder ? 0 : Math.max(0, s) * (show.crown ? 0.9 : 0.35);
    }
    // 受け取るときと、下の段から見上げるときに光る。強敵が持つときは、後ろから照らす
    const on = show.crown && !first ? LEAGUE_WIN.land - 0.3 : LEAGUE_WIN.turn - 0.2;
    // ケースは手前の近くから照らすので、絵柄が白く飛ばない明るさに落とす
    const go = (at: number) => (calm ? Number(t > at) : ease((t - at) / 0.7));
    const inCase = show.badge && !show.guests.length && (!first || t < on);
    const lit = inCase ? go(first ? LEAGUE_WIN.say - 0.3 : on) * 0.34 : go(on);
    this.mid.y += 36 * (holder && s > 0 ? HELD : 1);
    // バッジがはまるリーグでは、カップの代わりにケースを照らす
    if (inCase) this.mid.setFromMatrixPosition(this.story!.slot(show.badge!));
    this.light.set(this.mid, lit, flare, calm ? 0 : Math.sin(t * 3.1));
  }

  /**
   * バッジ: 倒れた相手から浮き上がる → 自分の頭の上を一緒に飛ぶ → ケースのくぼみに、はまる。
   * 仲直りの金のバッジは、お祝いに来た相手が頭の上に付けてきて、そこから渡してくれる
   */
  private medal(t: number, calm: boolean): void {
    const { badge, show, me, story } = this;
    if (!badge || !show.badge || !story) return;
    const gift = isGold(show.badge) ? this.guests.at(-1) : undefined;
    const by = gift ?? me!;
    const { root, body } = by.rig;
    const over = this.o.position.copy(root.position);
    over.y += body.position.y + by.top + BADGE_R + 7 + (calm ? 0 : Math.sin(t * 2.4) * 1.6);
    const up = gift ? Number(root.visible) : calm ? 1 : ease((t - 0.1) / 1.15);
    const from = fitAt(show);
    const u = calm ? Number(t >= from) : clamp((t - from) / FIT.long);
    // 金のバッジは、同じ絵柄の銀のバッジと入れ替わる
    const old = story.old(show.badge);
    if (old) old.visible = u < 0.9;
    badge.position.lerpVectors(this.lost, over, up);
    badge.position.y += Math.sin(up * Math.PI) * 30;
    // こちらを向いて、ゆっくり回る。はまる前に正面へ戻る
    this.o.rotation.set(0, calm ? 0 : Math.sin(t * 1.9) * 0.5 + (1 - up) * 6, 0);
    this.o.updateMatrix();
    badge.quaternion.copy(this.o.quaternion);
    const s = t - from - FIT.long;
    let size = BADGE_R;
    if (u > 0) {
      const e = ease(u);
      this.was.copy(badge.position);
      story.slot(show.badge).decompose(badge.position, this.face, this.tmp);
      badge.position.lerpVectors(this.was, this.tmp.copy(badge.position), e);
      badge.position.y += Math.sin(u * Math.PI) * 5;
      badge.position.z += Math.sin(u * Math.PI) * 22;
      badge.quaternion.slerp(this.face, e);
      if (!calm && s > 0) size *= 1 + Math.exp(-s * 9) * Math.sin(s * 30) * 0.16;
    }
    badge.scale.setScalar(size);
  }
  private readonly was = new THREE.Vector3();
  private readonly tmp = new THREE.Vector3();
  private readonly face = new THREE.Quaternion();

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
    const { x, h } = STEPS[show.crown && early(show) ? CLIMB.step : show.step];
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
    // 頭の上のバッジまで入るように、背の高いマシンほど引く
    const tall = show.badge ? Math.max(1, (h + this.me!.top + 72) / 128) : 1;
    const first = early(show);
    aim(x * 0.3, 118, 290 * tall, x * 0.3, 66 * tall);
    at.copy(shot.at);
    look.copy(shot.look);
    if (show.guests.length) aim(8, 92, show.badge ? 298 : 286, 4, show.badge ? 68 : 60);
    else if (first) aim(x < 0 ? 44 : 66, 96, 296 * tall, x < 0 ? 48 : 76, 58 * tall);
    else if (show.crown) aim(12, h + 48, 262, 12, h + 44);
    else if (show.badge) aim(x * 0.5, h + 48, 258 * tall, x * 0.5, h + 30 * tall);
    else aim(x * 0.5, h + 44, 250, x * 0.5, h + 28);
    step(go(LEAGUE_WIN.land + 0.1, 1.3));
    if (show.guests.length && show.badge) aim(118, 108, 326, 76, 50);
    else if (show.guests.length) aim(0, 104, 318, 0, 52);
    else if (show.crown) aim(6, first ? 88 : 70, first ? 312 : 250, 8, first ? 74 : 92);
    else if (show.guard) aim(-30, first ? 74 : 60, first ? 288 : 256, -8, first ? 68 : 78);
    else if (show.badge) aim(x < 0 ? 58 : 66, 92, x < 0 ? 300 : 262, x < 0 ? 68 : 80, 56);
    else aim(-10, 76, 238, 4, 66);
    // カップが先に上がるので、見上げるのも早く
    const lift = first && show.crown;
    step(go(LEAGUE_WIN.turn - (lift ? 0.25 : 0), lift ? 1 : 1.5));
    // 札が下半分に重なるので、台を上へ寄せて止める。手前の試合場が台を隠さないように、少し見下ろす
    if (show.crown || show.guard) aim(0, 132, 440, 0, 14);
    else if (show.badge) aim(40, 104, 352, 44, 6);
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
    if (this.foe) this.foe.root.visible = true;
    if (this.story?.worn) this.story.worn.badge.visible = true;
    const old = this.show.badge && this.story?.old?.(this.show.badge);
    if (old) old.visible = true;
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
