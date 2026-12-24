import { describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { DEFAULT_BUILD } from '@toybot/data';
import { FIT_TIME, LooseParts, type OpeningPiece } from './opening-build';
import { buildVehicle } from './vehicle';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  shadeTex: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  standTex: () => new THREE.Texture(),
}));

const R = 17;
const setup = () => {
  const rig = buildVehicle(DEFAULT_BUILD, R, '#FFFFFF', true);
  const at = (part: THREE.Object3D) => [part.position.clone(), part.quaternion.clone()] as const;
  const whole: Record<OpeningPiece, THREE.Object3D> = {
    main: rig.turret,
    sub: rig.subPack!,
    tail: rig.tail!,
    key: rig.key,
  };
  const home = Object.values(whole).map(at);
  const parts = new LooseParts(rig, new THREE.Vector3());
  const now = () => parts.keys.map((k) => parts.where(k, new THREE.Vector3()).toArray());
  return { whole, home, parts, now };
};
const none = [-1, -1, -1, -1];

describe('始まりの組み立て（ADR-306）', () => {
  it('主武器・サブ武器・ウィング・鍵の 4 つが外れて出る。ふだんの機体ではウィングを分けない', () => {
    expect(setup().parts.keys).toEqual(['main', 'sub', 'tail', 'key']);
    expect(buildVehicle(DEFAULT_BUILD, R, '#FFFFFF').tail).toBeUndefined();
  });

  it('付け終えると、どの部品もふだんの機体と同じ場所と向きに戻る', () => {
    const { whole, home, parts } = setup();
    for (let t = 0; t < 2; t += 0.05) parts.pose(t, none, t, 0.05, false);
    for (const part of Object.values(whole)) expect(part.position.distanceTo(home[0][0])).toBeGreaterThan(R * 0.5);
    for (let f = 0; f <= FIT_TIME + 0.06; f += 0.05) parts.pose(3, [f, f, f, f], 3 + f, 0.05, false);
    Object.values(whole).forEach((part, i) => {
      expect(part.position.distanceTo(home[i][0])).toBeCloseTo(0);
      expect(Math.abs(part.quaternion.dot(home[i][1]))).toBeCloseTo(1);
    });
  });

  it('動きを減らす設定では、跳ばず揺れずに台紙に並び、押した瞬間にはまる', () => {
    const { whole, home, parts, now } = setup();
    parts.pose(0, none, 0, 0.05, true);
    const first = now();
    parts.pose(4, none, 4.3, 0.05, true);
    expect(now()).toEqual(first);
    parts.pose(4, [0, -1, -1, -1], 4.3, 0.05, true);
    expect(whole.main.position.distanceTo(home[0][0])).toBe(0);
  });
});
