/**
 * 足元に出す陣営色の移動の印（ADR-115）。進路は山形、間合いと遮蔽物は線で示す。
 * 自動では作戦の切り替えと折り返し、手動では入力中に出す。
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';
import type { BattleEvent } from '@toybot/types';
import { FPS } from './track';

/** view.ts が移動の印を隠す動作。通常の移動に戻ったら、それまでの軌跡を切り離す。 */
const burst = (s: MachineSnapshot) => s.dodging || s.lunging || s.height > 0;

/** 小刻みな旋回は拾わず、直近 0.1 秒ずつの移動方向が大きく変わった時だけ。 */
function turned(track: readonly MachineSnapshot[], f: number): boolean {
  if (f < 6) return false;
  const a = track[f - 6],
    b = track[f - 3],
    c = track[f];
  const ax = b.x - a.x,
    ay = b.y - a.y,
    bx = c.x - b.x,
    by = c.y - b.y;
  const aa = ax * ax + ay * ay,
    bb = bx * bx + by * by;
  if (aa < 4 || bb < 4 || ax * bx + ay * by >= 0.5 * Math.sqrt(aa * bb)) return false;
  for (let j = f - 6; j < f; j++) if (burst(track[j])) return false;
  return true;
}

/** 直近 0.6 秒を記録から読む。停止・巻き戻し・手動の追記でも、同じコマでは同じ濃さ。 */
function emphasis(
  track: readonly MachineSnapshot[],
  events: readonly (readonly BattleEvent[])[],
  k: number,
  pos: number,
): number {
  const i = Math.floor(pos);
  let onset = -1,
    chip = -1;
  for (let f = i; f >= 0 && pos - f < 0.6 * FPS; f--) {
    const now = track[f],
      before = track[f - 1];
    if (
      onset < 0 &&
      (!before || burst(before) || now.move !== before.move || now.target !== before.target || turned(track, f))
    )
      onset = f;
    if (chip < 0)
      for (const ev of events[f]) {
        if (ev.from === k && ev.special && !ev.quiet) {
          chip = f;
          break;
        }
      }
    if (onset >= 0 && chip >= 0) break;
  }
  if (onset < 0) return 0;
  const fade = 1 - THREE.MathUtils.smoothstep((pos - onset) / FPS, 0.28, 0.6);
  // 開始の印とチップ発動の光が引くまで、矢印は控える。
  const rise = THREE.MathUtils.smoothstep((pos - Math.max(chip, 0)) / FPS, 0.1, 0.38);
  return fade * rise;
}

/** 山形（＞）1つ。+x を向く平たい形 */
function chevron(x: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(x + 0.55, 0);
  s.lineTo(x - 0.15, 0.5);
  s.lineTo(x - 0.45, 0.5);
  s.lineTo(x + 0.25, 0);
  s.lineTo(x - 0.45, -0.5);
  s.lineTo(x - 0.15, -0.5);
  s.closePath();
  return s;
}

/** 進行方向に直交する線。 */
function bar(x: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(x - 0.11, -0.68);
  s.lineTo(x + 0.11, -0.68);
  s.lineTo(x + 0.11, 0.68);
  s.lineTo(x - 0.11, 0.68);
  s.closePath();
  return s;
}

export class IntentMark {
  readonly group = new THREE.Group();
  private readonly mark: THREE.Mesh<THREE.ShapeGeometry, THREE.MeshBasicMaterial>;

  constructor(color: string) {
    const mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      toneMapped: false,
    });
    // 使う形が連続して並ぶように作り、1 枚の描画範囲だけを切り替える。
    const g = new THREE.ShapeGeometry([chevron(0.66), chevron(0), bar(0.88), bar(0.36)]);
    g.rotateX(-Math.PI / 2);
    this.mark = new THREE.Mesh(g, mat);
    this.mark.renderOrder = 2;
    this.group.add(this.mark);
    this.group.position.y = 0.9;
    this.group.visible = false;
  }

  /** 詰める・離れるは二重、回り込みと手動は一重。隠れるときは進路の先に線、射程維持は相手側に平行線。 */
  set(
    track: readonly MachineSnapshot[],
    events: readonly (readonly BattleEvent[])[],
    k: number,
    pos: number,
    toEnemy: number,
    R: number,
    hand?: readonly number[],
  ): void {
    const i = Math.floor(pos),
      now = track[i],
      move = now.move;
    const hx = k === 0 ? (hand?.[i * 2] ?? 0) : 0,
      hy = k === 0 ? (hand?.[i * 2 + 1] ?? 0) : 0;
    const manual = hx !== 0 || hy !== 0;
    this.group.visible = false;
    // 手動記録は 1/100 刻み。小さな入力は「止まる」なので移動方向を示さない。
    if (manual && hx * hx + hy * hy < 25) return;
    const two = !manual && (move === 'approach' || move === 'retreat'),
      range = !manual && move === 'keep',
      cover = !manual && move === 'hide';
    if (!manual && !two && !range && !cover && move !== 'strafe') return;
    const last = track[i - 1];
    // 回避などを終えたコマまでは、まだその動作で進んだ分が記録されている。
    if (!manual && last && burst(last)) return;
    const fade = manual ? 1 : emphasis(track, events, k, pos);
    if (fade <= 0.02) return;
    let ang = toEnemy;
    if (manual) ang = Math.atan2(hy, hx);
    else if (!range) {
      // 迂回・壁沿いも含め実際の進路を示す。作戦や相手が変わった瞬間は直前の 1 コマだけを使う。
      const prev =
        i < 2 || burst(track[i - 2]) || last.move !== move || last.target !== now.target ? (last ?? now) : track[i - 2];
      const dx = now.x - prev.x,
        dy = now.y - prev.y;
      if (dx * dx + dy * dy < 0.36) return;
      ang = Math.atan2(dy, dx);
    }
    this.group.visible = true;
    const m = this.mark,
      [front, back, outer, inner] = m.geometry.groups,
      first = two ? front : range ? outer : back,
      end = range ? inner : cover ? outer : back,
      d = R * (range ? 1.85 : 2.45);
    m.geometry.setDrawRange(first.start, end.start + end.count - first.start);
    m.material.opacity = (manual ? 0.95 : 0.8) * fade;
    m.position.set(Math.cos(ang) * d, 0, Math.sin(ang) * d);
    m.rotation.y = -ang;
    m.scale.setScalar(R * 0.68);
  }
}
