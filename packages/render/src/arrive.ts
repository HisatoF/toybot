/**
 * リーグに着いたときの場面（ADR-312・313）。最後の相手が場へ出てきて、観客の人形が逃げ出し、相手は本の山（カップの台）に居すわる。
 * ここから、勝つたびに人形が席へ戻ってくる（crowd.ts）。終わりの構図は、左に自分・右にこの試合の相手。
 * 2 周目は腕だめし。同じ相手が挑みに来て、あいさつをする。人形は逃げず、集まって応援する。
 *
 * 試合の画面（BattleView）の机・マシン・観客をそのまま使う。いつ何が起きるかは秒だけで決まる。せりふは app の league-story.ts。
 */
import * as THREE from 'three';
import { Actor, Dolly, Thud, clamp, lerp, turnTo } from './actor';
import { ease } from './camera-track';
import { FAN_TALL, Fans, hopping } from './fans';
import { faceOff } from './boss-in';
import { Trail, roll, type Throw, type Way } from './entrance';
import type { AfterView, DeskSet } from './first-win';
import { disposeTree } from './look';
import { fxMotion } from './motion';
import { WATCH } from './story-set';
import type { VehicleRig } from './vehicle';

/** 場面の区切り（秒）: 相手が落ちてくる・着地して人形が逃げる・話す・本の山へ跳ぶ・居すわる・2 つ目のせりふ・VS の札へ */
export const ARRIVE = { drop: 0.75, land: 1.3, say: 2.1, up: 4.35, sit: 5.15, turn: 5.3, end: 7.7 } as const;

/** 着地する所。色鉛筆の通路では、まん中の色鉛筆に隠れない所 */
type Ground = { x: number; z: number };
const SPOT: Ground = { x: 46, z: -56 };
const spotOf = (way: Way): Ground => (way === 'wall' ? { x: 104, z: -34 } : SPOT);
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

/** どこから SPOT へ来るか。high = 跳ぶ高さ。なければ、カップの台（居すわる所）から */
const COMES: Record<Way, { from?: [x: number, y: number, z: number]; high: number }> = {
  drop: { from: [SPOT.x, 0, SPOT.z], high: 420 },
  fire: { from: [190, 0, -400], high: 170 },
  wall: { from: [-40, 0, -430], high: 250 },
  edge: { high: 70 },
  // 工場から、ベルトに乗って出てくる
  belt: { from: [-60, 1.6, -145], high: 60 },
};
/** ベルトの左のはしから、跳ぶ所まで */
const BELT = { from: 0.1, left: -330 };
/** 庭のアチチは、先に火の玉を投げ込む */
const EMBERS: readonly Throw[] = [
  { at: [-52, -98], from: 0.12, long: 0.55, r: 24 },
  { at: [116, 26], from: 0.3, long: 0.6, r: 30 },
];

type Block = readonly [x: number, z: number, r: number];
interface Doll {
  x: number;
  z: number;
  /** 逃げる向き（Math.sin が x、Math.cos が z） */
  away: number;
}
/** 人形を障害物の外へ置き、相手から離れて、障害物にぶつからずに逃げられる向きを決める */
export function place(x: number, z: number, blocks: readonly Block[], from: Ground = SPOT): Doll {
  const room = 13;
  for (let n = 0; n < 4; n++)
    for (const [bx, bz, r] of blocks) {
      const d = Math.hypot(x - bx, z - bz) || 1;
      if (d >= r + room) continue;
      const k = (r + room + 1) / d;
      x = bx + (x - bx || 1) * k;
      z = bz + (z - bz) * k;
    }
  const best = Math.atan2(x - from.x, z - from.z);
  const clear = (a: number) =>
    blocks.every(([bx, bz, r]) => {
      const along = (bx - x) * Math.sin(a) + (bz - z) * Math.cos(a);
      return along < 0 || Math.abs((bx - x) * Math.cos(a) - (bz - z) * Math.sin(a)) > r + 8;
    });
  for (let i = 0; i < 24; i++) {
    const a = best + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * (Math.PI / 12);
    if (clear(a)) return { x, z, away: a };
  }
  return { x, z, away: best };
}

export class ArriveView implements AfterView {
  readonly group = new THREE.Group();
  t = 0;
  readonly head = new THREE.Vector3();
  /** 札は右へ寄せる。旗の人形のすぐ左に、自分のマシンがいる */
  readonly lean = 1;
  private readonly fans = new Fans(DOLLS.length);
  private readonly thud = new Thud();
  private readonly cam = new Dolly();
  private me?: Actor;
  private foe?: Actor;
  private desk: DeskSet | null = null;
  private trail?: Trail;
  private spots: Doll[] = [];
  private readonly spot = new THREE.Vector3();
  private readonly sky = new THREE.Vector3();

  constructor() {
    this.group.add(this.fans.group, this.thud.ring);
  }

  enter(desk: DeskSet): void {
    this.desk = desk;
    desk.crowd.settled = true;
    const { story } = desk;
    if (!story.duel) desk.crowd.fled = 0;
    if (story.way === 'fire' && !story.duel) {
      this.trail = new Trail(EMBERS);
      this.group.add(this.trail.group);
    }
    const spot = spotOf(story.way);
    // 逃げない腕だめしでは、相手が着地する所を空けて待つ
    const blocks = story.duel ? [...story.blocks, [spot.x, spot.z, 46] as const] : story.blocks;
    this.spots = DOLLS.map(([x, z]) => place(x, z, blocks, spot));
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
    const { drop, land, say, up, sit, turn } = ARRIVE;
    const s = t - land;
    const { duel, way } = story,
      spot = spotOf(way);
    if (!duel) crowd.fled = Math.max(0, s);
    crowd.update(t, calm ? 0 : duel ? (s > 0 ? Math.max(0.3, 1 - s * 0.35) : 0.35) : s > 0 ? 0 : 0.45);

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
      const { from, high } = COMES[way];
      const [x, y, z] = from ?? seat.toArray();
      // まっすぐ落ちる相手は速くなりながら、跳んでくる相手は山なりに
      const above = way === 'drop' ? (1 - fall * fall) * high : Math.sin(fall * Math.PI) * high;
      const ride = way === 'belt' ? clamp((t - BELT.from) / (drop - BELT.from)) : 1;
      // 机のはしの相手は、着いた勢いで 1 回まわる
      const spin = way === 'edge' && !calm && s > 0 ? (1 - ease(s / 0.6)) * Math.PI * 2 : 0;
      const front = Math.PI * (duel ? 0.86 : 0.72);
      const bow = duel && !calm ? hopping((t - say - 0.25) / 0.7, 1, 0.22) : 0;
      boss.put(
        lerp(lerp(way === 'belt' && !calm ? lerp(BELT.left, x, ride) : x, spot.x, fall), seat.x, u),
        lerp(lerp(y, 0, fall), seat.y, u),
        lerp(lerp(z, spot.z, fall), seat.z, u),
        turnTo(turnTo(way === 'belt' ? Math.PI / 2 : front, front, fall), WATCH, ease(u)) - spin,
        above + arc * 90,
        calm ? 0 : Math.cos(u * Math.PI) * 0.35 * Math.min(1, arc * 3) - bow,
        squash,
      );
      story.hold(
        boss,
        story.greedy
          ? calm
            ? Number(t < drop || t >= up)
            : 1 - ease((t - drop + 0.3) / 0.35) + ease((t - sit) / 0.3)
          : 0,
        t,
      );
      boss.rig.root.visible = fall > 0 || !from || (way === 'belt' && !calm);
      boss.rig.turret.rotation.y = calm || duel || s < 0.4 || u > 0 ? 0 : Math.sin((s - 0.4) * 2.6) * 0.7;
      thud.set(s, spot.x, 0, spot.z, boss.rig.R * 5.4);
      boss.rig.body.getWorldPosition(this.spot);
    }

    // 自分は、降ってきた相手を見て、本の山を目で追い、終わりに試合の向きへ
    const at = Math.atan2(spot.z - mine.z, spot.x - mine.x);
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

    if (this.trail) {
      this.trail.begin(camera);
      this.trail.toss(t, this.sky.set(150, 60, -430), up + 0.9);
      this.trail.end();
    }
    this.dolls(t, calm);
    this.film(camera, t);
    thud.shake(camera, s);
  }

  /** 場の人形: 自分のまわりで喜んでいる → 着地に驚いて跳ねる → 場の外へ逃げる。旗の人形だけが、自分のとなりに残る */
  private dolls(t: number, calm: boolean): void {
    const { land, say, turn, end } = ARRIVE;
    const s = t - land;
    const { duel, way } = this.desk!.story,
      spot = spotOf(way);
    this.spots.forEach(({ x, z, away }, i) => {
      const dx = x - spot.x,
        dz = z - spot.z,
        far = Math.hypot(dx, dz);
      const startle = 0.06 + far / 900;
      const run = calm ? Number(s >= 0) : clamp((s - startle - 0.3) / 1.25);
      const jump = hopping((s - startle) / 0.32, 1, 15);
      if (i && duel) {
        // 腕だめし: 驚いて跳ねたあと、相手のほうを向いて応援する。終わりに場の外へ出る
        const off = calm ? Number(t >= turn) : clamp((t - turn - 0.1 - i * 0.05) / 1.1);
        if (off >= 1) return this.fans.hide(i);
        const joy = Math.max(
          jump,
          off > 0 ? hopping(off, 5, 12) : Math.abs(Math.sin(t * 6 + i * 1.9)) * (s < 0 ? 5 : 9),
        );
        const look = off > 0 ? away : s < startle ? Math.atan2(-190 - x, -z) : Math.atan2(-dx, -dz);
        this.fans.stand(i, x + Math.sin(away) * off * EDGE, 0, z + Math.cos(away) * off * EDGE, look, calm ? 0 : joy);
        return;
      }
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
      // 帰りは左へ。手前には、障害物が並ぶマップがある
      const px = lerp(x, -140, hide) - off * 200,
        pz = lerp(z, way === 'wall' ? 24 : 58, hide) + off * 30;
      const see = Math.atan2(spot.x - px, spot.z - pz);
      const talk = calm ? Number(t >= turn) : ease((t - turn) / 0.35);
      const yaw = off > 0 ? -Math.PI / 2 : turnTo(turnTo(Math.PI * 0.6, see * 0.45, hide), 0.12, talk);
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
    const { way, greedy } = this.desk!.story;
    const high = way === 'wall';
    const cam = this.cam
      .start([-20, 150, 372 * wide], [6, 8, -40])
      .move(t, land + 0.25, 0.9, [-160, high ? 176 : 64, 238 * wide], [high ? -44 : -66, high ? 10 : 24, -40])
      .move(
        t,
        up - 0.05,
        0.95,
        [greedy ? -84 : -126, high ? 190 : 84, 262 * wide],
        [greedy ? -40 : -146, high ? 12 : 34, -210],
      )
      .follow(this.spot, Math.sin(clamp((t - up) / (sit - up)) * Math.PI) * 0.7);
    faceOff(cam, t, turn + 0.25, camera.aspect, way).apply(camera);
  }

  dispose(later: THREE.Material[]): void {
    this.me?.release();
    this.foe?.release();
    if (this.desk) this.desk.crowd.fled = null;
    this.group.removeFromParent();
    disposeTree(this.group, later);
  }
}
