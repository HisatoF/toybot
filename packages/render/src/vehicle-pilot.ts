/** スピードレーサーの操縦士。操縦席・ヘルメット・風を受ける襟巻きは砲塔と一緒に回る。 */
import * as THREE from 'three';
import { GLASS, INK, box, chamfer, chrome, mat, turned } from './look';
import { turned as along } from './vehicle-enamel';

const IVORY = '#F6F1E3';

function flyingScarf() {
  const scarf = new THREE.Group(),
    cloth = mat('#DF3F36', { rough: 0.62 });
  scarf.add(
    turned(
      1,
      1,
      [
        [0.21, 0.24],
        [0.296, 0.291],
        [0.292, 0.34],
        [0.225, 0.393],
      ],
      12,
      cloth,
    ),
  );
  for (const s of [-1, 1]) {
    const end = new THREE.Group();
    end.position.set(-0.227, 0.335, s * 0.031);
    end.rotation.set(s * 0.38, s * 0.26, s > 0 ? -0.22 : 0.04);
    const outline = new THREE.Shape();
    outline.moveTo(0, -0.064);
    outline.lineTo(-0.217, -0.024);
    outline.lineTo(-0.36, 0.086);
    outline.lineTo(-0.64, 0.087);
    outline.lineTo(-0.53, 0.173);
    outline.lineTo(-0.62, 0.243);
    outline.lineTo(-0.343, 0.227);
    outline.lineTo(-0.133, 0.107);
    outline.lineTo(0, 0.072);
    outline.closePath();
    const stripe = box(0.038, 0.155, 0.069, mat(IVORY));
    stripe.position.set(-0.439, 0.158, 0);
    stripe.rotation.z = -0.18;
    end.add(chamfer(outline, 0.062, cloth, 0.012), stripe);
    scarf.add(end);
  }
  return scarf;
}

/** ゴーグルを額の丸みに沿わせ、黒い枠と色ガラス、白い映り込みを分ける。 */
function goggles(side: number) {
  const lens = new THREE.Group();
  lens.position.set(0.23, 0.015, 0.129 * side);
  lens.rotation.y = -side * 0.36;
  lens.scale.y = 0.92;
  lens.add(
    along(
      1,
      mat(INK, { rough: 0.62 }),
      [
        [-0.06, 0.121],
        [0, 0.145],
        [0.056, 0.145],
        [0.079, 0.128],
        [0.079, 0.107],
      ],
      12,
    ),
    along(
      1,
      chrome(),
      [
        [0.079, 0.112],
        [0.086, 0.104],
        [0.086, 0.095],
      ],
      12,
    ),
    along(
      1,
      mat('#31506A', { rough: 0.28 }),
      [
        [0.081, 0.102],
        [0.098, 0.084],
        [0.106, 0],
      ],
      12,
    ),
  );
  for (const z of [-0.028, 0.012]) {
    const glint = box(0.01, z < 0 ? 0.09 : 0.052, z < 0 ? 0.027 : 0.014, mat(GLASS));
    glint.rotation.x = -0.46;
    glint.position.set(0.107, 0.028, z);
    lens.add(glint);
  }
  return lens;
}

export function driver(R: number, paint: THREE.Material, accent: THREE.Material) {
  const seat = new THREE.Group();
  seat.scale.setScalar(R);
  const ink = mat(INK, { rough: 0.6 }),
    steel = chrome(),
    ivory = mat(IVORY, { rough: 0.3 });
  seat.add(
    turned(
      1,
      1,
      [
        [0.422, -0.067],
        [0.458, -0.012],
        [0.451, 0.048],
      ],
      16,
      ink,
    ),
    turned(
      1,
      1,
      [
        [0.451, 0.048],
        [0.438, 0.097],
        [0.427, 0.213],
        [0.4, 0.268],
      ],
      16,
      paint,
    ),
    turned(
      1,
      1,
      [
        [0.4, 0.268],
        [0.405, 0.293],
        [0.385, 0.319],
        [0.346, 0.319],
      ],
      16,
      steel,
    ),
    turned(
      1,
      1,
      [
        [0.346, 0.319],
        [0.31, 0.266],
        [0, 0.266],
      ],
      16,
      ink,
    ),
  );
  const helmet = new THREE.Group();
  helmet.position.set(-0.069, 0.595, 0);
  // 以降は z を軸にして、ヘルメット前後のレーシングストライプを断面に入れる。
  const stripe = (m: THREE.Material, ...points: [number, number][]) =>
    helmet.add(turned(1, 1, points, 16, m).rotateX(Math.PI / 2));
  stripe(paint, [0.307, -0.064], [0.317, -0.043], [0.317, 0.043], [0.307, 0.064]);
  for (const s of [-1, 1]) {
    const side = (m: THREE.Material, ...points: [number, number][]) => {
      const profile = points.map(([r, z]): [number, number] => [r, s * z]);
      if (s < 0) profile.reverse();
      stripe(m, ...profile);
    };
    side(ivory, [0.307, 0.064], [0.287, 0.133], [0.242, 0.207], [0.164, 0.264], [0.089, 0.298], [0, 0.305]);
    side(ink, [0.099, 0.28], [0.106, 0.319], [0.089, 0.338], [0, 0.338]);
    side(steel, [0.069, 0.338], [0.056, 0.355], [0, 0.355]);
    helmet.add(goggles(s));
  }
  helmet.add(
    turned(
      1,
      1,
      [
        [0.298, -0.071],
        [0.326, -0.056],
        [0.326, 0.041],
        [0.298, 0.052],
      ],
      20,
      ink,
    ),
  );
  const chin = box(0.046, 0.03, 0.131, ink);
  chin.position.set(0.279, -0.147, 0);
  helmet.add(chin);
  const collar = flyingScarf();
  collar.position.x = -0.063;
  const dash = box(0.07, 0.074, 0.26, accent);
  dash.position.set(0.365, 0.323, 0);
  seat.add(helmet, collar, dash);
  return seat;
}
