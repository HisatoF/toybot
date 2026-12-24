import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { DEFAULT_BUILD } from '@toybot/data';
import { FIRST_WIN, FirstWinView } from './first-win';
import { fxMotion } from './motion';
import { DESK_Y } from './room';
import { CUP_AT } from './room-cup';
import { buildVehicle } from './vehicle';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  shadeTex: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  standTex: () => new THREE.Texture(),
}));
afterEach(() => (fxMotion.calm = false));

const R = 17;
const rigs = [buildVehicle(DEFAULT_BUILD, R, '#FFFFFF'), buildVehicle(DEFAULT_BUILD, 12, '#FFFFFF')];
const flare = new THREE.PointLight();

/** 勝ったマシンが (x, z) にいるときの、t 秒の絵 */
function film(x: number, z: number, t: number, aspect: number) {
  const camera = new THREE.PerspectiveCamera(38, aspect, 10, 3000);
  camera.position.set(0, 480, 380);
  camera.lookAt(0, 0, 0);
  rigs[0].root.position.set(x, 0, z);
  rigs[1].root.position.set(x > 0 ? x - 60 : x + 60, 0, z);
  const v = new FirstWinView();
  v.t = t;
  v.frame(camera, rigs, flare);
  camera.updateMatrixWorld();
  return { v, camera, see: (p: THREE.Vector3) => p.clone().project(camera) };
}
const spots = [-270, -90, 90, 270].flatMap((x) => [-270, -90, 90, 270].map((z): [number, number] => [x, z]));

describe('初めて勝った後の場面（ADR-310）', () => {
  it.each([16 / 9, 4 / 3])('勝ったマシンがどこにいても、話す人形とマシンが画面に入る（横長さ %f）', (aspect) => {
    for (const [x, z] of spots) {
      const { v, see } = film(x, z, FIRST_WIN.say + 0.8, aspect);
      const lead = see(v.head),
        me = see(new THREE.Vector3(x, R, z));
      for (const p of [lead, me]) {
        expect(Math.abs(p.x), `${x},${z}`).toBeLessThan(0.95);
        expect(Math.abs(p.y), `${x},${z}`).toBeLessThan(0.95);
      }
      expect(Math.hypot(v.head.x - x, v.head.z - z), `${x},${z}`).toBeGreaterThan(R + 8);
    }
  });

  it('最後は、どこからでも同じ大きさで金のカップがまん中に入る', () => {
    const top = new THREE.Vector3(CUP_AT.x, DESK_Y + CUP_AT.foot + CUP_AT.tall, CUP_AT.z);
    const seen = spots.map(([x, z]) => film(x, z, FIRST_WIN.end, 16 / 9).see(top));
    for (const p of seen) {
      expect(p.distanceTo(seen[0])).toBeLessThan(1e-6);
      expect(Math.abs(p.x)).toBeLessThan(0.1);
      expect(p.y).toBeLessThan(0.9);
    }
  });

  it('動きを減らす設定では、カメラは寄らずに切り替わり、人形も跳ねない', () => {
    fxMotion.calm = true;
    const at = (t: number) => {
      const { v, camera } = film(0, 0, t, 16 / 9);
      return [camera.position.toArray(), v.head.toArray()];
    };
    expect(at(0.1)).toEqual(at(FIRST_WIN.goal - 0.1));
    expect(at(FIRST_WIN.goal + 0.1)).toEqual(at(FIRST_WIN.cup - 0.1));
  });
});
