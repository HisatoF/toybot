/**
 * 車体の姿勢（ADR-115 の描画）。記録の位置の変化から、走り出しののけぞり・止まるときの前のめり・
 * 曲がるときの外への傾き・溜めのしゃがみ・放つ瞬間の伸び・被弾ののけぞりを、フレームごとに前もって計算する。
 * 記録だけから決めるので、巻き戻し・スロー・観戦で同じ姿勢になる（状態を持たない）。
 */
import type { FrameRecord } from '@toybot/types';
import { hitOf, rowOf } from './team';

const FPS = 30;

/** 1フレーム分の姿勢。pitch>0 で鼻先が上がる、roll>0 で右（進む向きの右）へ傾く */
export interface Pose {
  pitch: number;
  roll: number;
  /** しゃがみ（0〜1）。溜めで沈み、放つと逆に伸びる（負） */
  squat: number;
}

/** 出来事のうち、姿勢に使うところ */
interface PoseEvent {
  f: number;
  from: number;
  to?: unknown;
  hit?: boolean;
  boom?: boolean;
  dmg?: number;
  sx?: number;
  sy?: number;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * k 番の車体の全フレームの姿勢を作る。head は view.ts が作った向き（エンジンの角度）。count = マシンの台数。
 * 速さの変化は前後2フレームの差から取り、0.35 の割合でなめらかにする（細かな揺れを姿勢に出さない）。
 */
export function poses(F: FrameRecord[], k: number, head: number[], events: PoseEvent[], count = 2): Pose[] {
  const n = F.length,
    out = new Array<Pose>(n);
  const P = (i: number) => rowOf(F[clamp(i, 0, n - 1)], k);
  // 前後の差からの速度（px/秒）
  const vx = new Float32Array(n),
    vy = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    const a = P(i - 1),
      b = P(i + 1);
    vx[i] = (((b[0] as number) - (a[0] as number)) / 2) * FPS;
    vy[i] = (((b[1] as number) - (a[1] as number)) / 2) * FPS;
  }
  // 被弾ののけぞり: 当たった向き（車体から見た）と強さを、そのフレームに置く
  const jolt = new Float32Array(n),
    joltAng = new Float32Array(n);
  for (const e of events) {
    if (!e.hit || e.boom || hitOf(e, count) !== k || !(e.dmg && e.dmg > 0) || e.f < 0 || e.f >= n) continue;
    const s = P(e.f);
    const str = clamp(e.dmg / 40, 0.15, 1);
    if (str > jolt[e.f]) {
      jolt[e.f] = str;
      joltAng[e.f] = Math.atan2((s[1] as number) - (e.sy ?? 0), (s[0] as number) - (e.sx ?? 0));
    }
  }
  let pitch = 0,
    roll = 0,
    squat = 0,
    windF = 0,
    sinceWind = 99,
    jp = 0,
    jr = 0;
  for (let i = 0; i < n; i++) {
    const h = head[i],
      cx = Math.cos(h),
      cy = Math.sin(h);
    const prev = Math.max(0, i - 1);
    // 進む向きの速さの変化（加速度）と、向きの変わり方×速さ（曲がりの強さ）
    const fNow = vx[i] * cx + vy[i] * cy,
      fPrev = vx[prev] * cx + vy[prev] * cy;
    const acc = (fNow - fPrev) * FPS;
    let dh = head[i] - head[prev];
    while (dh > Math.PI) dh -= 2 * Math.PI;
    while (dh < -Math.PI) dh += 2 * Math.PI;
    const lat = dh * FPS * Math.abs(fNow);
    const s = P(i);
    const air = (s[15] as number) > 0;
    const pitchT = air ? 0 : clamp(acc / 2600, -0.16, 0.16),
      rollT = air ? 0 : clamp(-lat / 900, -0.14, 0.14);
    pitch += (pitchT - pitch) * 0.35;
    roll += (rollT - roll) * 0.35;
    // 溜め: だんだん沈む → 放つと一瞬伸びて戻る
    const winding = !!s[11];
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
    // 被弾: 当たった向きへのけぞり、6フレームほどで戻る
    if (jolt[i] > 0) {
      const rel = joltAng[i] - h;
      // 押された向きへ上が流れる（後ろから押されると前のめり、前から当たるとのけぞる）
      jp = -Math.cos(rel) * 0.22 * jolt[i];
      jr = Math.sin(rel) * 0.22 * jolt[i];
    }
    jp *= 0.72;
    jr *= 0.72;
    // 溜めの間は、踏み込みなら後ろへ引く（鼻先を上げる）
    const pull = winding && s[4] === 'lunge' ? 0.12 * Math.min(1, windF / 6) : 0;
    out[i] = { pitch: pitch + jp + pull, roll: roll + jr, squat };
  }
  return out;
}
