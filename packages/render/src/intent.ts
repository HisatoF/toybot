/**
 * 足元の「いまの動きの向き」の印（ADR-115 の描画）。作戦の移動（詰める・保つ・回り込む・離れる）を、
 * 床に置いた陣営の色の山形で見せる。自動では作戦の切り替えと折り返し、手動では入力中に出す。
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';
import type { BattleEvent } from '@toybot/types';
import { FPS } from './track';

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
  if (aa < 4 || bb < 4) return false;
  return ax * bx + ay * by < 0.5 * Math.sqrt(aa * bb);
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
    if (onset < 0 && (!before || now.move !== before.move || now.target !== before.target || turned(track, f)))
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
function chevron(): THREE.ShapeGeometry {
  const s = new THREE.Shape();
  s.moveTo(0.55, 0);
  s.lineTo(-0.15, 0.5);
  s.lineTo(-0.45, 0.5);
  s.lineTo(0.25, 0);
  s.lineTo(-0.45, -0.5);
  s.lineTo(-0.15, -0.5);
  s.closePath();
  const g = new THREE.ShapeGeometry(s);
  g.rotateX(-Math.PI / 2);
  return g;
}

export class IntentMark {
  readonly group = new THREE.Group();
  private a: THREE.Mesh;
  private b: THREE.Mesh;
  private mat: THREE.MeshBasicMaterial;

  constructor(color: string) {
    this.mat = new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity: 0.75,
      depthWrite: false,
      toneMapped: false,
    });
    const g = chevron();
    this.a = new THREE.Mesh(g, this.mat);
    this.b = new THREE.Mesh(g, this.mat);
    this.a.renderOrder = this.b.renderOrder = 2;
    this.group.add(this.a, this.b);
    this.group.position.y = 0.9;
    this.group.visible = false;
  }

  /** 詰める・離れるは二重、回り込みと手動の入力方向は一重、射程を保つときは相手側に短い二本線。 */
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
      bar = !manual && move === 'keep';
    if (!manual && !two && !bar && move !== 'strafe') return;
    const fade = manual ? 1 : emphasis(track, events, k, pos);
    if (fade <= 0.02) return;
    const prev = track[Math.max(0, i - 2)],
      dx = now.x - prev.x,
      dy = now.y - prev.y;
    // 障害物の迂回も分かるよう、進路は移動の実績から取る。射程を保つ印だけは相手を向く。
    if (!manual && !bar && dx * dx + dy * dy < 0.36) return;
    const ang = manual ? Math.atan2(hy, hx) : bar ? toEnemy : Math.atan2(dy, dx);
    this.group.visible = true;
    this.mat.opacity = (manual ? 0.95 : 0.8) * fade;
    const s = R * 0.68,
      d = R * 2.45;
    const place = (m: THREE.Mesh, off: number) => {
      m.position.set(Math.cos(ang) * (d + off), 0, Math.sin(ang) * (d + off));
      m.rotation.y = -ang;
      m.scale.set(bar ? s * 0.35 : s, 1, bar ? s * 1.5 : s);
    };
    place(this.a, 0);
    place(this.b, bar ? -R * 0.35 : R * 0.45);
    this.b.visible = two || bar;
  }
}
