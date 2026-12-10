/**
 * 大きさごとの飾り（形の見分けとおもちゃらしさのため。強さには関係しない、ADR-055）。
 * バギー: 転がり防止の枠・後ろの羽・側面の帯。重機: 煙突・回転灯・履帯の転輪。
 */
import * as THREE from 'three';
import { INK, METAL, cyl, mat, rbox } from './look';

/** 車体の寸法（vehicle.ts で計算したもの） */
export interface HullSize {
  L: number;
  W: number;
  H: number;
  y0: number;
  R: number;
  /** 車体の前後のずれ */
  x0: number;
  /** 2色目 */
  c2: string;
}

/** wing=false で後ろの羽を付けない（ホバーは後ろに送風機が付く） */
export function buggyDetails(body: THREE.Group, s: HullSize, wing = true): void {
  const { L, W, H, y0, R, c2 } = s;
  const ink = mat(INK, { rough: 0.5 });
  // 運転席の後ろの枠（細い棒3本）
  const top = y0 + H + 0.55 * R;
  for (const z of [-0.36, 0.36]) {
    const post = cyl(0.045 * R, 0.045 * R, 0.55 * R, 5, ink);
    post.position.set(-0.05 * R, y0 + H + 0.27 * R, z * R);
    body.add(post);
  }
  const bar = cyl(0.045 * R, 0.045 * R, 0.76 * R, 5, ink);
  bar.rotation.x = Math.PI / 2;
  bar.position.set(-0.05 * R, top, 0);
  body.add(bar);
  // 後ろの羽（2色目）。後ろの上は背負い物が載るので、後ろの面より後ろへ出して付ける
  if (wing) {
    const wing = rbox(0.34 * R, 0.07 * R, W * 0.95, mat(c2), 0.025 * R);
    wing.position.set(-L / 2 - 0.14 * R, y0 + H + 0.32 * R, 0);
    body.add(wing);
    for (const z of [-0.3, 0.3]) {
      const stay = rbox(0.1 * R, 0.5 * R, 0.05 * R, ink, 0.02 * R);
      stay.position.set(-L / 2 - 0.06 * R, y0 + H + 0.06 * R, z * R);
      body.add(stay);
    }
  }
  // 側面の帯（2色目）
  for (const sd of [-1, 1]) {
    const band = rbox(L * 0.7, H * 0.22, 0.06 * R, mat(c2), 0.02 * R);
    band.position.set(-0.05 * R, y0 + H * 0.3, sd * (W / 2 + 0.02 * R));
    body.add(band);
  }
}

/** trackZ は履帯の帯の外の面（R に対する割合。0 なら履帯なし）。そこに転輪を付ける */
export function heavyDetails(body: THREE.Group, s: HullSize, trackZ: number): void {
  const { H, y0, R } = s;
  // 煙突（運転台の後ろ）
  const stack = cyl(0.09 * R, 0.1 * R, 0.6 * R, 7, mat(INK, { rough: 0.5 }));
  stack.position.set(-0.95 * R, y0 + H + 0.3 * R, 0.42 * R);
  body.add(stack);
  const lip = cyl(0.12 * R, 0.12 * R, 0.06 * R, 7, mat(METAL));
  lip.position.set(-0.95 * R, y0 + H + 0.62 * R, 0.42 * R);
  body.add(lip);
  // 回転灯（溜めの黄とまぎれないよう赤）
  const beacon = cyl(0.1 * R, 0.12 * R, 0.14 * R, 8, mat('#E05A4F', { emissive: '#5A1410' }));
  beacon.position.set(-0.86 * R, y0 + H + 0.77 * R, 0.4 * R);
  body.add(beacon);
  // 履帯の転輪
  if (trackZ) {
    const hub = mat('#8A91AD', { rough: 0.4 });
    for (const sd of [-1, 1])
      for (const x of [-0.6, 0, 0.6]) {
        const w = cyl(0.1 * R, 0.1 * R, 0.04 * R, 7, hub);
        w.rotation.x = Math.PI / 2;
        w.castShadow = false;
        w.position.set(x * R - 0.05 * R, 0.21 * R, sd * (trackZ + 0.01) * R);
        body.add(w);
      }
  }
}
