/**
 * ふたごニードル（ワンオフ機体「スピードレーサー」のそろいの武器、ADR-282）の形。
 * 左右に離れた 2 本の細い筒を、銀の横木でつなぐ。先から銀の針がのぞく。操縦士の頭をはさんで前へ伸びる
 */
import * as THREE from 'three';
import { box, cyl, mat } from './look';
import { turned } from './vehicle-enamel';

/** 2 本の筒の、砲の線からの離れ（車体の半径に対する割合）。エンジンの sh.pair と同じ値（弾はここから出る） */
export const TWIN_GAP = 0.5;

/** 砲身の入れ物 g に、+x を砲口にして組む */
export function buildTwin(R: number, g: THREE.Group, ink: THREE.Material, steel: THREE.Material): void {
  const mount = new THREE.Group();
  mount.scale.setScalar(R);
  g.add(mount);
  const scarlet = mat('#DD4843'),
    ivory = mat('#F3F1E7');
  const axle = cyl(0.084, 0.084, TWIN_GAP * 2, 8, steel);
  axle.rotation.x = Math.PI / 2;
  axle.position.x = 0.222;
  mount.add(axle);
  for (const s of [-1, 1]) {
    const gun = new THREE.Group();
    gun.position.z = s * TWIN_GAP;
    mount.add(gun);
    const band = (m: THREE.Material, ...profile: [number, number][]) => gun.add(turned(1, m, profile, 8));
    // 後ろの留めねじ、針を送る象牙色の筒、放熱のすきま、砲口の赤い帯。
    band(ink, [-0.032, 0], [-0.032, 0.108], [0.014, 0.138], [0.105, 0.138]);
    band(steel, [-0.058, 0], [-0.058, 0.062], [-0.032, 0.073]);
    band(scarlet, [0.105, 0.138], [0.17, 0.138]);
    band(ivory, [0.17, 0.138], [0.459, 0.138], [0.532, 0.116], [0.532, 0.098]);
    band(ink, [0.532, 0.098], [1.184, 0.08]);
    band(steel, [0.58, 0.096], [0.58, 0.115], [0.668, 0.115], [0.668, 0.086]);
    band(scarlet, [1.11, 0.08], [1.14, 0.107], [1.25, 0.107]);
    band(steel, [1.25, 0.107], [1.334, 0.107], [1.389, 0.09], [1.389, 0.073]);
    band(ink, [1.389, 0.073], [1.389, 0.035]);
    band(steel, [1.382, 0.047], [1.453, 0.047], [1.62, 0]);
    for (const x of [0.278, 0.359, 0.44]) {
      const vent = box(0.032, 0.023, 0.157, ink);
      vent.position.set(x, 0.116, 0);
      gun.add(vent);
    }
    const screw = cyl(0.054, 0.065, 0.048, 6, steel);
    screw.position.set(0.231, 0, s * 0.128);
    screw.rotation.x = (s * Math.PI) / 2;
    gun.add(screw);
  }
}
