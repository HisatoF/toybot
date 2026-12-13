/**
 * 車体の姿勢（ADR-115 の描画）。記録の位置の変化から、走り出しののけぞり・止まるときの前のめり・
 * 曲がるときの外への傾き・溜めのしゃがみ・放つ瞬間の伸びを、フレームごとに前もって計算する。
 * 記録だけから決めるので、巻き戻し・スロー・観戦で同じ姿勢になる（状態を持たない）。
 */
import type { MachineSnapshot } from '@toybot/record';
import type { FxEvent } from './fx-event';
import { impactOf } from './impact';
import { hitOf } from './team';
import { FPS } from './track';

/** 1フレーム分の姿勢。pitch>0 で鼻先が上がる、roll>0 で右（進む向きの右）へ傾く */
export interface Pose {
  pitch: number;
  roll: number;
  /** しゃがみ（0〜1）。溜めで沈み、放つと逆に伸びる（負） */
  squat: number;
  /** 命中と発射は次のフレームから補間しない。起きた時刻からの反動を reaction.ts で足す。 */
  contact?: { event: FxEvent; weight: number };
  fire?: FxEvent;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const WEIGHT = { none: 0, guard: 0.15, light: 0.36, solid: 0.7, heavy: 1 };

/**
 * 速度は前後の位置の差から求めるので、最後の 1 フレームだけは次の記録が来るまで仮の値。
 * その直前の計算値を残し、追記時は仮の姿勢から先だけ計算し直す。再生位置には依存しない。
 */
export class PoseTrack {
  readonly poses: Pose[] = [];
  private confirmed = { pitch: 0, roll: 0, squat: 0, windF: 0, sinceWind: 99, vx: 0, vy: 0 };

  extend(at: MachineSnapshot[], head: number[], evAt: FxEvent[][], k: number, count: number): void {
    let { pitch, roll, squat, windF, sinceWind, vx, vy } = this.confirmed;
    const last = at.length - 1;
    for (let i = Math.max(0, this.poses.length - 1); i <= last; i++) {
      const prev = Math.max(0, i - 1);
      const a = at[prev],
        b = at[Math.min(last, i + 1)],
        s = at[i];
      // 以前の速度の表（Float32Array）と同じ精度で計算する。
      const dx = Math.fround(((b.x - a.x) / 2) * FPS),
        dy = Math.fround(((b.y - a.y) / 2) * FPS);
      const h = head[i],
        cx = Math.cos(h),
        cy = Math.sin(h);
      // 進む向きの速さの変化（加速度）と、向きの変わり方×速さ（曲がりの強さ）
      const fNow = dx * cx + dy * cy,
        fPrev = i ? vx * cx + vy * cy : fNow;
      vx = dx;
      vy = dy;
      const acc = (fNow - fPrev) * FPS;
      let dh = head[i] - head[prev];
      while (dh > Math.PI) dh -= 2 * Math.PI;
      while (dh < -Math.PI) dh += 2 * Math.PI;
      const lat = dh * FPS * Math.abs(fNow);
      const air = s.height > 0;
      const pitchT = air ? 0 : clamp(acc / 2600, -0.16, 0.16),
        rollT = air ? 0 : clamp(-lat / 900, -0.14, 0.14);
      pitch += (pitchT - pitch) * 0.35;
      roll += (rollT - roll) * 0.35;
      // 溜め: だんだん沈む → 放つと一瞬伸びて戻る
      const winding = s.windingUp;
      if (winding) {
        windF++;
        sinceWind = 0;
      } else {
        if (windF) sinceWind = 0;
        windF = 0;
        sinceWind++;
      }
      const squatT = winding ? Math.min(1, windF / 8) : sinceWind < 5 ? -0.6 * (1 - sinceWind / 5) : 0;
      squat += (squatT - squat) * (winding ? 0.35 : 0.6);
      // 溜めの間は、踏み込みなら後ろへ引く（鼻先を上げる）
      const pull = winding && s.attackPose === 'lunge' ? 0.12 * Math.min(1, windF / 6) : 0;
      const pose: Pose = { pitch: pitch + pull, roll, squat };
      for (const e of evAt[i]) {
        // 置き砲台の発射では本体を動かさない。同時に撃ったら主の動きを優先。
        if (e.from === k && (e.beam || (e.fire && e.kind !== 'turret'))) {
          if (!pose.fire || e.beam || !e.kind || e.kind === 'main') pose.fire = e;
        }
        if (!e.hit || hitOf(e, count) !== k) continue;
        const kind = impactOf(e);
        if (kind === 'none') continue;
        // 同じ瞬間に散弾がいくつ当たっても、最も強い一つで傾ける。床の火には押す力がない。
        const weight = e.kind === 'burn' ? 0 : WEIGHT[kind];
        if (!pose.contact || weight > pose.contact.weight) pose.contact = { event: e, weight };
      }
      this.poses[i] = pose;
      if (i === last - 1) this.confirmed = { pitch, roll, squat, windF, sinceWind, vx, vy };
    }
  }
}
