/**
 * リーグの物語で、試合の机に足す物（ADR-312）。試合の描画（view.ts）が、試合を読み込むたびに作る。
 * - ケースにはまっているバッジ（badge-case.ts のくぼみ）
 * - 積んだ本の上に居すわって、試合を見張る最後の相手
 * - その相手が付けているバッジ。最後の試合では、対戦する相手の背中に付く
 */
import * as THREE from 'three';
import { Actor, type Guest } from './actor';
import type { Arena } from './arena';
import { BADGE_KEYS, buildBadge, type BadgeKey } from './badge';
import { BADGE_R, slotOf } from './badge-case';
import { chrome, cyl, disposeTree } from './look';
import { fxMotion } from './motion';
import { throne } from './room';
import { buildVehicle, type VehicleRig } from './vehicle';

/** 物語がどこまで進んだか。app の league-story.ts が、リーグの進みから決める */
export interface StoryState {
  /** ケースにはまっているバッジ */
  badges: readonly BadgeKey[];
  /** 席にいる観客の割合（0〜1、なければ全員）と、そのうち前の試合の後に戻ってきた割合 */
  crowd?: number;
  back?: number;
  /** 本の上に居すわっている、このリーグの最後の相手 */
  boss?: Guest;
  /** 最後の相手が付けているバッジ。boss がいなければ、この試合の相手（B）が付ける */
  badge?: BadgeKey;
}

/** 居すわっている相手の向き（0 は右、π/2 で手前）。場のまん中のほうを見る */
export const WATCH = Math.PI / 2 - 0.36;

/** マシンの背中の棒に付けたバッジ。試合でも見えるように、少し上を向ける */
export class WornBadge {
  readonly pole = new THREE.Group();
  readonly badge: THREE.Group;

  constructor(rig: VehicleRig, key: BadgeKey) {
    const R = rig.R;
    const r = Math.max(7.5, R * 0.42);
    const high = R * 1.75;
    const rod = cyl(0.9, 1.1, high, 7, chrome());
    rod.position.y = high / 2;
    this.badge = buildBadge(key, r);
    this.badge.position.y = high + r * 0.7;
    // 車体の前（+x）を向け、上から見る中継カメラのために寝かせる
    this.badge.rotation.set(-0.42, Math.PI / 2, 0, 'YXZ');
    this.pole.position.set(-0.78 * R, R * 0.45, -0.5 * R);
    this.pole.add(rod, this.badge);
    rig.body.add(this.pole);
  }

  dispose(later: THREE.Material[]): void {
    this.pole.removeFromParent();
    disposeTree(this.pole, later);
  }
}

export class StorySet {
  readonly group = new THREE.Group();
  /** 本の上の相手 */
  readonly boss?: Actor;
  /** 最後の相手が付けているバッジ */
  readonly worn?: WornBadge;
  /** 本のてっぺん */
  readonly seat: THREE.Vector3;
  private readonly slots: THREE.Matrix4[];

  constructor(state: StoryState | undefined, arena: Arena, rigs: readonly VehicleRig[], raised: boolean) {
    this.seat = throne(raised);
    this.slots = BADGE_KEYS.map((_, i) => slotOf(i, arena.case));
    if (!state) return;
    for (const key of state.badges) this.group.add(this.inSlot(buildBadge(key, 1), key));
    if (state.boss) {
      const { build, r } = state.boss;
      this.boss = new Actor(buildVehicle(build, r, '#FFFFFF'));
      this.group.add(this.boss.rig.root);
      this.update(0, new THREE.Vector3());
    }
    const wearer = this.boss?.rig ?? rigs[1];
    if (state.badge && wearer) this.worn = new WornBadge(wearer, state.badge);
  }

  /** くぼみの場所と向き（key のバッジがはまる所） */
  slot(key: BadgeKey): THREE.Matrix4 {
    return this.slots[BADGE_KEYS.indexOf(key)];
  }

  inSlot(badge: THREE.Group, key: BadgeKey): THREE.Group {
    this.slot(key).decompose(badge.position, badge.quaternion, badge.scale);
    badge.scale.setScalar(BADGE_R);
    return badge;
  }

  /** 居すわる相手は、at（自分のマシン）を目で追う。t は試合の秒 */
  update(t: number, at: THREE.Vector3): void {
    const { boss, seat } = this;
    if (!boss) return;
    const calm = fxMotion.calm;
    boss.put(seat.x, seat.y, seat.z, WATCH, calm ? 0 : Math.sin(t * 2.1) * 0.5 + 0.5);
    const to = Math.atan2(at.z - seat.z, at.x - seat.x);
    boss.rig.turret.rotation.y = calm ? 0 : WATCH - to;
  }

  dispose(later: THREE.Material[]): void {
    this.worn?.dispose(later);
    this.boss?.release();
  }
}
