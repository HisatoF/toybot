import type { Group, Material } from 'three';
import { cyl, mat } from './look';

/** 柄の先端から頭の中心までと、中心から打面まで。振りの計算と絵で同じ寸法を使う。 */
export const HEAD_RADIUS = 0.36,
  HEAD_HALF_HEIGHT = 0.56;

/** 赤いゴムの両端と白い帯、回転軸の金色のピン。柄は X、打面は上下の Y、軸は Z。 */
export function buildHammerHead(head: Group, R: number, ink: Material, steel: Material): void {
  const red = mat('#DE5149'),
    ivory = mat('#FFF0CC'),
    gold = mat('#FFC24F');
  const neck = HEAD_HALF_HEIGHT - 0.23;
  head.add(cyl(0.27 * R, 0.27 * R, 2 * (neck - 0.08) * R, 12, ink, 'none'));
  for (const side of [-1, 1]) {
    const band = (y: number, height: number, outer: number, inner: number, material: Material) => {
      const m = cyl(outer * R, inner * R, height * R, 12, material, 'none');
      m.rotation.x = side < 0 ? Math.PI : 0;
      m.position.y = side * (y + height / 2) * R;
      head.add(m);
    };
    band(neck - 0.08, 0.08, 0.32, 0.27, steel);
    band(neck, 0.06, HEAD_RADIUS, 0.32, ivory);
    band(neck + 0.06, 0.12, HEAD_RADIUS, HEAD_RADIUS, red);
    const face = cyl((HEAD_RADIUS - 0.04) * R, HEAD_RADIUS * R, 0.05 * R, 12, red, 'top');
    face.rotation.x = side < 0 ? Math.PI : 0;
    face.position.y = side * (HEAD_HALF_HEIGHT - 0.025) * R;
    const pin = cyl(0.1 * R, 0.15 * R, 0.09 * R, 8, gold, 'top');
    pin.rotation.x = (side * Math.PI) / 2;
    pin.position.z = side * 0.26 * R;
    head.add(face, pin);
  }
}
