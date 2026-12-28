/**
 * いたずら団が、ケースのバッジを持っていく所（ADR-314）。ブリキリーグの着いた場面（arrive.ts）で、相手が着地した揺れで
 * 4 つのバッジがケースから跳び出し、1 つは相手の背中へ、あとの 3 つは仲間のいるほうへ、画面の外まで飛んでいく。
 */
import * as THREE from 'three';
import { clamp } from './actor';
import { BADGE_KEYS, buildBadge, type Place } from './badge';
import { BADGE_R } from './badge-case';
import { ease } from './camera-track';
import { fxMotion } from './motion';
import type { StorySet } from './story-set';

/** 着地してからの秒: 1 つ目が跳び出す・次が跳び出すまで・飛んでいる間 */
export const HEIST = { from: 0.55, gap: 0.18, long: 1.1 } as const;
/** 相手の背中に付くまでの秒（着地してから） */
export const TAKEN = HEIST.from + HEIST.long;

/** 仲間のいるほう（くぼみから見て）。次からのリーグの、庭・色鉛筆の通路・机のはし */
const AWAY: Partial<Record<Place, [x: number, y: number, z: number]>> = {
  windup: [-640, 90, 60],
  rc: [-230, 300, -60],
  champ: [360, 90, 60],
};

export class Heist {
  readonly group = new THREE.Group();
  private readonly badges: { key: Place; mesh: THREE.Group; at: THREE.Vector3; turn: THREE.Quaternion }[];
  private readonly to = new THREE.Vector3();
  private readonly spin = new THREE.Quaternion();
  private readonly up = new THREE.Vector3(0, 1, 0);

  constructor(private readonly story: StorySet) {
    this.badges = BADGE_KEYS.map((key) => {
      const mesh = story.inSlot(buildBadge(key, BADGE_R), key);
      this.group.add(mesh);
      return { key, mesh, at: mesh.position.clone(), turn: mesh.quaternion.clone() };
    });
    if (story.worn) story.worn.badge.visible = false;
  }

  /** s = 相手が着地してからの秒 */
  update(s: number): void {
    const calm = fxMotion.calm;
    const worn = this.story.worn!.badge;
    worn.visible = s >= (calm ? 0 : TAKEN);
    this.badges.forEach(({ key, mesh, at, turn }, i) => {
      const out = HEIST.from + i * HEIST.gap;
      const u = calm ? Number(s >= 0) : clamp((s - out) / HEIST.long);
      mesh.visible = u < 1;
      if (!mesh.visible) return;
      mesh.position.copy(at);
      mesh.quaternion.copy(turn);
      mesh.scale.setScalar(BADGE_R);
      if (calm || s < 0) return;
      if (u <= 0) {
        // 跳び出すまで、くぼみの中でがたがた揺れる
        mesh.position.y += Math.abs(Math.sin(s * 34 + i * 2)) * 2.4;
        mesh.position.z += 1.5;
        return;
      }
      const away = AWAY[key];
      if (away) this.to.set(...away).add(at);
      else worn.getWorldPosition(this.to);
      // 背中へ付く物は、弧をえがいて吸い付く。ほかは、だんだん速くなって出ていく
      mesh.position.lerpVectors(at, this.to, away ? u * (0.45 + 0.55 * u) : ease(u));
      mesh.position.y += Math.sin(u * Math.PI) * (away ? 26 : 74);
      mesh.quaternion.premultiply(this.spin.setFromAxisAngle(this.up, u * Math.PI * (away ? 6 : 4)));
      if (!away) mesh.scale.setScalar(THREE.MathUtils.lerp(BADGE_R, worn.scale.x, u));
    });
  }
}
