/**
 * 弾の見せ方（どこから出て、どの高さを飛ぶか）。
 *
 * エンジンの弾は機体の中心から出る（当たり判定は平面の円なので、それで正しい）。そのまま描くと
 * 車体の中から弾が湧いて見えるので、描画では主武器の弾は砲口から、サブ武器の弾は背負い物の発射口から
 * 出たように見せる。試合の結果には関係しない（記録の位置を、見せるときだけ寄せる）。
 *
 * - 主武器の弾: 砲口より手前にある間は描かない。砲口の高さから、相手の体の高さへ下りていく
 * - サブ武器の弾: 出てすぐは発射口の位置へ寄せ、少し山なりに飛んで記録の位置へ合流する
 * - 記録と車体の今の姿勢だけから決める（状態を持たないので、巻き戻しても同じ絵）
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';
import { foeOf } from './team';
import type { VehicleRig } from './vehicle';

/** 背負い物から飛ぶ形（サブ武器と、その子弾）。app の点検で parts.json と照合する */
export const SUB_SHAPES: ReadonlySet<string> = new Set([
  'rocket',
  'net',
  'cluster',
  'bomblet',
  'hook',
  'aa',
  'shell',
  'beacon',
  'hack',
  'superball',
  'card',
]);
const tmp = new THREE.Vector3();

/** 飛行中に煙を引き、障害物で止まった直後にも煙が残る形。 */
export const hasExhaust = (shape?: string) => shape === 'rocket' || shape === 'shell' || shape === 'fireball';

/** 記録の弾の 1 行。座標は見た目の補正を掛ける前のもの */
export type ShotRow = readonly [x: number, y: number, owner: number, size: number, shape: string, angle: number];

/** 弾を描く位置（場の座標）と高さ */
export interface ShotView {
  x: number;
  y: number;
  h: number;
  /** 出た口からここまでの距離（尾をこれより長く伸ばさない。口の手前まで尾が食い込まないように） */
  room: number;
}

export interface VisibleShot extends ShotView {
  q: ShotRow;
}

/** 車体を動かしたあとに 1 回だけ位置を求め、弾の形・綱・光や煙に同じ結果を渡す */
export class ShotBatch {
  private readonly pool: VisibleShot[] = [];
  /** 配列も各要素も使い回す。次の update までの描画専用 */
  readonly visible: VisibleShot[] = [];

  update(rows: readonly unknown[], snaps: readonly MachineSnapshot[], rigs: readonly VehicleRig[]): void {
    let n = 0;
    for (const q of rows as readonly ShotRow[]) {
      const v = (this.pool[n] ??= { q, x: 0, y: 0, h: 0, room: 0 });
      if (!shotView(q, snaps, rigs, v)) continue;
      v.q = q;
      this.visible[n++] = v;
    }
    this.visible.length = n;
  }
}

// 車体の姿勢は view.ts で確定済み。弾や光ごとに localToWorld で親まで行列を更新し直さない。
/** 主武器の砲口の今の位置（3D の座標）。which は口の番号（口が2つある武器は交互に使う） */
export function muzzleAt(rig: VehicleRig, which = 0, out = new THREE.Vector3()): THREE.Vector3 {
  return out.copy(rig.muzzles[Math.abs(which) % rig.muzzles.length]).applyMatrix4(rig.barrel.matrixWorld);
}

/** サブ武器の発射口の今の位置（3D の座標）。背負い物がなければ砲口 */
export function portAt(rig: VehicleRig, out = new THREE.Vector3()): THREE.Vector3 {
  return rig.port ? out.copy(rig.port).applyMatrix4(rig.body.matrixWorld) : muzzleAt(rig, 0, out);
}

/** 相手の体の高さ（弾が向かう先） */
export const bodyHeight = (rig: VehicleRig, s: MachineSnapshot): number => rig.R * (0.8 + s.height * 3);

/**
 * 記録の弾 [x, y, 陣営, 大きさ, 形, 向き] を描く位置にする。まだ砲身の中なら null（描かない）。
 * 車体の姿勢を使うので、車体を動かしたあと（matrixWorld を更新したあと）に呼ぶ
 */
export function shotView(
  q: ShotRow,
  snaps: readonly MachineSnapshot[],
  rigs: readonly VehicleRig[],
  out: ShotView,
): ShotView | null {
  const [x, y, o, , shape, ang] = q;
  out.x = x;
  out.y = y;
  out.h = 10;
  out.room = 1e3;
  const fo = foeOf(snaps, o),
    rig = rigs[o],
    s = snaps[o],
    e = snaps[fo],
    foe = rigs[fo];
  if (!rig || !s || !e || !foe) return out;
  const goal = bodyHeight(foe, e);
  // はね返した弾は、はね返した体の高さからそのまま飛ぶ
  if (shape === 'reflect') {
    out.h = goal;
    return out;
  }
  const dx = x - s.x,
    dy = y - s.y,
    d = Math.hypot(dx, dy);
  const away = Math.cos(ang) * dx + Math.sin(ang) * dy >= 0;
  const far = Math.max(1, Math.hypot(e.x - s.x, e.y - s.y));
  if (SUB_SHAPES.has(shape)) {
    const p = portAt(rig, tmp);
    const blend = rig.R * 3.2;
    const k = away ? Math.max(0, 1 - d / blend) : 0,
      ease = k * k * (3 - 2 * k);
    out.x = x + (p.x + 300 - s.x) * ease;
    out.y = y + (p.z + 300 - s.y) * ease;
    out.h = p.y + (goal - p.y) * Math.min(1, d / far) + Math.sin(Math.PI * Math.min(1, d / blend)) * rig.R * 0.5;
    if (away) out.room = d;
    return out;
  }
  // 同時に出た二本は、発射方向の左右で口を選ぶ。片方がすぐ消えても記録の並びに頼らない。
  const mouth = rig.paired && dy * Math.cos(ang) - dx * Math.sin(ang) > 0 ? 1 : 0;
  const m = muzzleAt(rig, mouth, tmp);
  const reach = Math.hypot(m.x + 300 - s.x, m.z + 300 - s.y);
  if (away && d < reach * 0.85) return null;
  if (away) out.room = Math.max(1, d - reach * 0.85);
  out.h = m.y + (goal - m.y) * Math.min(1, Math.max(0, (d - reach) / Math.max(1, far - reach)));
  return out;
}
