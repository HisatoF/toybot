/**
 * 対戦の記録から作る中継カメラの軌道。画面を何度描いたかに依存させない（ADR-250）。
 * x, z は床の座標、d は注視点までの距離、pitch は水平からの俯角。
 */
import type { PerspectiveCamera } from 'three';
import { fallPose } from './fall';
import { impactOf } from './impact';
import type { PlaybackIndex, ViewEvent } from './playback-index';

export interface Shot {
  x: number;
  z: number;
  d: number;
  pitch: number;
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export function blend(a: Shot, b: Shot, t: number): Shot {
  return { x: lerp(a.x, b.x, t), z: lerp(a.z, b.z, t), d: lerp(a.d, b.d, t), pitch: lerp(a.pitch, b.pitch, t) };
}

export function ease(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return u * u * (3 - 2 * u);
}

/**
 * 左右・上・下の各画面端に、車体を囲む円柱が触れる距離の最大値。
 * 光軸方向の奥行きは d - z*cos - 高さ*sin。上は頭上の札、下は足もとの輪に余白を残す。
 * 整数フレームで引き始める目安と、補間や山場の寄りを済ませた後の下限に同じ式を使う。
 */
export function fitDistance(
  camera: PerspectiveCamera,
  index: PlaybackIndex,
  radii: readonly number[],
  pos: number,
  shot: Shot,
  orbit = 0,
  post = 0,
  ko = -1,
): number {
  const i = Math.floor(pos),
    t = pos - i;
  const row = index.frames[i],
    next = index.frames[i + 1] ?? row;
  const sin = Math.sin(shot.pitch),
    cos = Math.cos(shot.pitch);
  const side = Math.sin(orbit),
    front = Math.cos(orbit);
  const focal = camera.projectionMatrix.elements[5];
  const ix = focal / (camera.aspect * 0.9),
    top = focal / 0.83,
    bottom = focal / 0.92;
  const edge = Math.hypot(cos, ix);
  const allDown = index.down.every((down) => down < i);
  let need = 0;
  for (let k = 0; k < row.length; k++) {
    if (!allDown && index.down[k] < i && k !== ko) continue;
    const a = row[k],
      b = next[k],
      radius = radii[k],
      r = Math.max(15, radius);
    const fall = k === ko && index.fell[k] >= 0 ? fallPose(post, a.x, a.y, radius) : null;
    const dx = (fall?.x ?? lerp(a.x, b.x, t)) - shot.x;
    const dz = (fall?.y ?? lerp(a.y, b.y, t)) - shot.z;
    const x = dx * front - dz * side,
      z = dz * front + dx * side;
    const floor = fall?.h ?? 0;
    const h = floor + lerp(a.height, b.height, t) * radius * 3 + 2.55 * r;
    const span = r * 1.6;
    need = Math.max(
      need,
      h * sin + z * cos + Math.abs(x) * ix + span * edge,
      h * (sin + cos * top) + (z - span) * (cos - sin * top),
      floor * (sin - cos * bottom) + (z + span) * (cos + sin * bottom),
    );
  }
  return need;
}

/** 手前ほど大きく映るので、奥行きのある対戦ほど少し手前に構える。 */
export function frameGroup(index: PlaybackIndex, i: number, radii: readonly number[], calm: boolean): Shot {
  const row = index.frames[i];
  const allDown = index.down.every((down) => down < i);
  let left = Infinity,
    right = -Infinity,
    back = Infinity,
    front = -Infinity,
    allLow = true;
  for (let k = 0; k < row.length; k++) {
    if (!allDown && index.down[k] < i) continue;
    const s = row[k];
    left = Math.min(left, s.x);
    right = Math.max(right, s.x);
    // ジャンプで画面上方へ動く分も追う。足もとの輪は床に残る。
    back = Math.min(back, s.y - s.height * radii[k] * 3);
    front = Math.max(front, s.y);
    if (s.hp >= (index.full[k] || 1) * 0.3) allLow = false;
  }
  const width = right - left,
    depth = front - back;
  const team = row.length > 2;
  const spread = Math.hypot(width, depth);
  // 近くで並んだときは側面が見える高さに下り、縦に重なるときは上から見分けやすくする。
  const close = team ? 0 : (1 - ease((spread - 90) / 190)) * (1 - ease(depth / 120));
  const pitch = calm ? 1.07 : 0.88 + (team ? 0.08 : 0) + ease((spread - 90) / 420) * 0.15 - close * 0.12;
  const d = Math.hypot(team ? 460 : 397 - close * 28, width * 0.98, depth * 1.26);
  return {
    x: (left + right) * 0.5,
    z: (back + front) * 0.5 - 22 + (depth * depth * Math.cos(pitch)) / (4 * d),
    d: calm ? Math.max(675, d) : d * (allLow ? 0.94 : 1),
    pitch,
  };
}

function weight(e: ViewEvent): number {
  if (e.finish) return 1;
  if (e.read || e.counter || e.launch) return 0.85;
  return impactOf(e) === 'heavy' ? 0.75 : 0;
}

export class CameraTrack {
  private source?: PlaybackIndex;
  private aspect = 0;
  private focal = 0;
  private calm = false;
  private shots: Shot[] = [];
  private follow?: Shot;
  private cue?: ViewEvent;

  /** 追従は記録の 30 Hz で一度だけ。補助操作で末尾が増えたら差分を足し、巻き戻しはそのまま引く。 */
  sample(camera: PerspectiveCamera, index: PlaybackIndex, radii: readonly number[], pos: number, calm: boolean): Shot {
    const focal = camera.projectionMatrix.elements[5];
    if (index !== this.source || camera.aspect !== this.aspect || focal !== this.focal || calm !== this.calm) {
      this.source = index;
      this.aspect = camera.aspect;
      this.focal = focal;
      this.calm = calm;
      this.shots.length = 0;
      this.follow = this.cue = undefined;
    }
    const end = Math.ceil(pos);
    for (let i = this.shots.length; i <= end; i++) {
      const target = frameGroup(index, i, radii, calm);
      const prev = this.follow ?? target;
      // 脱落した直後に中心が大きく変わっても、一息にそちらを向かない。
      const offset = Math.hypot(target.x - prev.x, target.z - prev.z);
      const pan = Math.min(calm ? 0.12 : 0.18, (prev.d * 0.016) / Math.max(1, offset));
      const shot = blend(prev, target, pan);
      shot.pitch = lerp(prev.pitch, target.pitch, 0.07);
      // 見切れる直前に急に引かず、通常は下限より少し外で追う。寄り直しには時間をかける。
      let fit = fitDistance(camera, index, radii, i, shot);
      // 吹き飛びで片側に余白が偏ったら、先に中心を補い、必要な分だけ引く。
      if (fit > prev.d && offset > 1) {
        const shift = Math.min(offset, prev.d * 0.012, (fit - prev.d) * 0.24) / offset;
        shot.x += (target.x - shot.x) * shift;
        shot.z += (target.z - shot.z) * shift;
        fit = fitDistance(camera, index, radii, i, shot);
      }
      const d = Math.max(target.d, fit * 1.145);
      shot.d = this.follow ? lerp(prev.d, d, d > prev.d ? 0.16 : 0.066) : d;
      this.follow = shot;
      const view = calm ? shot : this.highlight(index, i, shot);
      const last = this.shots[i - 1];
      if (!last) this.shots.push(view);
      else {
        // 連打や脱落による急な倍率変化を抑える。全員が収まる下限だけは優先する。
        const step = last.d * (calm ? 0.009 : 0.016);
        const limited = Math.min(last.d + step, Math.max(last.d - step, view.d));
        const safe = view === shot ? fit : fitDistance(camera, index, radii, i, view);
        this.shots.push({ ...view, d: Math.max(safe, limited) });
      }
    }
    return blend(this.shots[Math.floor(pos)], this.shots[end], pos % 1);
  }

  /** 連打では視点を振り回さない。同時なら一番強い合図を一つ選び、短く寄ってゆっくりほどく。 */
  private highlight(index: PlaybackIndex, i: number, shot: Shot): Shot {
    if (!this.cue || i - this.cue.f >= 26) {
      this.cue = undefined;
      let best = 0;
      for (const event of index.evAt[i]) {
        const w = weight(event);
        if (w <= best) continue;
        best = w;
        this.cue = event;
      }
    }
    const cue = this.cue;
    if (!cue || i - cue.f >= 20) return shot;
    const age = i - cue.f;
    const strength = weight(cue) * (index.frames[i].length > 2 ? 0.5 : 1);
    const pulse = strength * ease(age / 7) * ease((20 - age) / 13);
    const dx = (cue.tx ?? shot.x) - shot.x,
      dz = (cue.ty ?? shot.z) - shot.z;
    const shift = pulse * Math.min(0.14, 14 / Math.max(1, Math.hypot(dx, dz)));
    return { x: shot.x + dx * shift, z: shot.z + dz * shift, d: shot.d * (1 - 0.085 * pulse), pitch: shot.pitch };
  }
}
