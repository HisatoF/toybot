/** 試合の導入・中継・決着。通常の方位は変えず、画面上の移動方向と手動操作を揃える。 */
import type { PerspectiveCamera, Quaternion, Vector3 } from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { CameraTrack, blend, ease, fitDistance, frameGroup, leanInside } from './camera-track';
import { fallPose } from './fall';
import { fxMotion } from './motion';
import type { PlaybackIndex } from './playback-index';

export { BIG_HIT } from './impact';

/**
 * KO の決着で寄る先。1 対 1 は倒れた方。チーム戦は、全員が倒れたチームの、最後に倒れたマシン。
 * down = 各マシンが倒れたフレーム（PlaybackIndex）。決着の前・時間切れは null
 */
export function koTarget(snaps: readonly MachineSnapshot[], down: readonly number[], post: number) {
  if (post <= 0) return null;
  if (snaps.length === 2) return snaps[0].hp <= 0 ? snaps[0] : snaps[1].hp <= 0 ? snaps[1] : null;
  let best = -1;
  for (let k = 0; k < snaps.length; k++) {
    // 相棒は番号が 2 つ違い（0 と 2、1 と 3）
    if (snaps[k].hp > 0 || snaps[k ^ 2].hp > 0) continue;
    if (best < 0 || down[k] > down[best]) best = k;
  }
  return best < 0 ? null : snaps[best];
}

export class RelayCam {
  private track = new CameraTrack();
  private distance = 0;
  private from: { at: Vector3; turn: Quaternion } | null = null;

  /** 始まりの場面から続けて入る試合だけ: 今のカメラの場所から寄り始める（opening.ts）。null でふだんの導入に戻す */
  enter(camera: PerspectiveCamera | null): void {
    this.from = camera && { at: camera.position.clone(), turn: camera.quaternion.clone() };
  }

  aim(
    camera: PerspectiveCamera,
    index: PlaybackIndex,
    radii: readonly number[],
    pos: number,
    post = 0,
    intro = 0,
  ): void {
    const calm = fxMotion.calm;
    let shot = this.track.sample(camera, index, radii, pos, calm);
    const start = calm || this.from ? 0 : ease(intro);
    const orbit = start * 0.78;
    shot.pitch -= 0.39 * start;
    shot.d *= 1 + 0.12 * start;
    const i = Math.floor(pos),
      row = index.frames[i];
    const ko = koTarget(row, index.down, post);
    // 寄りを省いても、場外で床から机へ移る機体が見切れない分だけ引く。
    const falling = calm && ko ? row.indexOf(ko) : -1;
    shot.d = Math.max(shot.d, fitDistance(camera, index, radii, pos, shot, orbit, post, falling));
    if (ko && !calm) {
      // 最後の一撃から倒れた側へ。場外なら机まで追い、結果の帯が出る 1.1 秒より前に勝者を入れる。
      const k = row.indexOf(ko),
        r = radii[k];
      const fall = index.fell[k] >= 0 ? fallPose(post, ko.x, ko.y, r) : null;
      const close = {
        x: fall?.x ?? ko.x,
        z: (fall?.y ?? ko.y) - 18 - (fall?.h ?? 0) - ko.height * r * 3,
        pitch: 0.8,
        d: 322 + r * 2,
      };
      const wide = leanInside(camera, index, radii, i, frameGroup(index, i, radii, false), false);
      wide.d = Math.max(500, wide.d, fitDistance(camera, index, radii, pos, wide, orbit, post, k) * 1.06);
      shot = blend(shot, close, ease(post / 0.14));
      shot = blend(shot, wide, ease((post - 0.34) / 0.68));
    }

    this.distance = shot.d;
    const x = shot.x - 300,
      z = shot.z - 300,
      ground = Math.cos(shot.pitch) * shot.d;
    camera.position.set(x + Math.sin(orbit) * ground, Math.sin(shot.pitch) * shot.d, z + Math.cos(orbit) * ground);
    camera.lookAt(x, 0, z);
    if (this.from && !calm && intro > 0) {
      camera.position.lerp(this.from.at, ease(intro));
      camera.quaternion.slerp(this.from.turn, ease(intro));
    }
  }

  /** 画面に平行な短い揺れだけを足す。奥行き方向には揺らさず、見かけの大きさを保つ。 */
  shake(camera: PerspectiveCamera, pos: number, shake: number): void {
    if (fxMotion.calm || shake <= 0.01) return;
    const amp = Math.min(1, shake) * 0.004 * this.distance;
    camera.translateX(Math.sin(pos * 2.2) * amp);
    camera.translateY(Math.cos(pos * 2.7) * amp * 0.6);
  }
}
