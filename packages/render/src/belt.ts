/**
 * 動く床（ベルトコンベア、ADR-112）。黒いゴムの帯が運ぶ向きへ実際に流れ、黄色の山形が向きと速さを伝える。
 *
 * - 帯の絵（tex.ts の beltTex）を横へ流す。流れる速さは記録の床の速さそのまま（車体が運ばれる速さと合う）
 * - 流す量は再生の時刻から決める（状態を持たないので、止めると床も止まり、巻き戻すと戻る）
 * - 枠と両端のローラーは動かない形（対戦場とまとめて焼き込む）
 */
import * as THREE from 'three';
import type { Belt } from '@toybot/types';
import { ARENA, chrome, cyl, mat, rbox } from './look';
import { BELT_TILE, beltTex } from './tex';

export interface BeltPart {
  group: THREE.Group;
  /** t は再生の時刻（秒） */
  tick: (t: number) => void;
}

export function buildBelt([x, y, w, h, vx, vy]: Belt): BeltPart {
  const half = ARENA / 2;
  const group = new THREE.Group();
  group.position.set(x + w / 2 - half, 0, y + h / 2 - half);
  // 中の向き: +x を運ぶ向きに合わせる
  const along = Math.abs(vx) >= Math.abs(vy);
  const len = along ? w : h,
    span = along ? h : w;
  const dir = new THREE.Group();
  dir.rotation.y = -Math.atan2(vy, vx);
  group.add(dir);

  // 土台（ゴムの板）と、左右の金属の枠
  const base = rbox(len, 2, span, mat('#23262F', { rough: 0.85 }), 0.8);
  base.position.y = 0.6;
  base.castShadow = false;
  base.receiveShadow = true;
  dir.add(base);
  for (const s of [-1, 1]) {
    const rail = rbox(len + 6, 3.4, 3.2, mat('#596080', { rough: 0.45 }), 0.9);
    rail.position.set(0, 1.7, s * (span / 2 + 0.6));
    dir.add(rail);
  }
  // 両端のローラー
  for (const s of [-1, 1]) {
    const r = cyl(4, 4, span + 2, 12, chrome());
    r.rotation.x = Math.PI / 2;
    r.position.set((s * len) / 2, 2, 0);
    dir.add(r);
  }
  // 流れる帯（絵を貼った板。絵を横へ流す）
  const tex = beltTex().clone();
  tex.needsUpdate = true;
  tex.repeat.set((len - 6) / BELT_TILE, 1);
  const band = new THREE.Mesh(
    new THREE.PlaneGeometry(len - 6, span - 1),
    new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, metalness: 0 }),
  );
  band.rotation.x = -Math.PI / 2;
  band.position.y = 1.68;
  band.receiveShadow = true;
  dir.add(band);

  const speed = Math.hypot(vx, vy);
  return {
    group,
    tick: (t) => {
      // 絵を左へずらすと、柄は右（運ぶ向き）へ流れる
      const k = (t * speed) / BELT_TILE;
      tex.offset.x = -(k - Math.floor(k));
    },
  };
}
