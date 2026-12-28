import { afterEach, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { fxMotion } from './motion';
import { KNOCKS, RAID, Raid, hits } from './opening-raid';
import { BOX_AT } from './opening-props';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
}));
afterEach(() => (fxMotion.calm = false));

/** i 番目の人形の、今の場所 */
const where = (r: Raid, i: number) => {
  const m = new THREE.Matrix4();
  (r.fans.group.children[0] as THREE.InstancedMesh).getMatrixAt(i, m);
  return new THREE.Vector3().setFromMatrixPosition(m);
};

it('走り込む → 塔 → 旗の人形 → 走り去る の順に当たり、1 体だけがその場に残る', () => {
  expect(RAID.from).toBeLessThan(RAID.crash);
  expect(RAID.crash).toBeLessThan(RAID.lead);
  expect(RAID.lead).toBeLessThan(RAID.off);
  expect(hits().filter((t) => t === Infinity)).toHaveLength(1);
});

it('はね飛ばされた人形は場の近くに落ち、床より下へ沈まない', () => {
  const r = new Raid();
  for (let t = 0; t < 8; t += 0.1) {
    r.pose(t, -1, -9, 0, false);
    for (let i = 0; i < r.fans.count; i++) expect(where(r, i).y).toBeGreaterThan(-16);
  }
  for (let i = 0; i < r.fans.count; i++) expect(where(r, i).setY(0).length()).toBeLessThan(330);
});

it('明かりがつくと、旗の人形は箱のそばへ来て叩き、開くと後ろへよける。ほかの人形は片付く', () => {
  const r = new Raid();
  for (let t = 0; t < RAID.end; t += 0.05) r.pose(t, -1, -9, 0, false);
  const far = (lamp: number, open = -9) => {
    r.pose(RAID.end + lamp, lamp, open, 0, false);
    const p = where(r, 0);
    return Math.hypot(p.x - BOX_AT.x, p.z - BOX_AT.z);
  };
  expect(far(0)).toBeGreaterThan(300);
  expect(far(KNOCKS[0])).toBeLessThan(55);
  expect(r.knock(KNOCKS[0])).toBe(1);
  expect(far(5, 1)).toBeGreaterThan(100);
  expect(where(r, 1).length()).toBe(0);
});

it('マシンが目を覚ますと、旗の人形はマシンに重ならない横へ出てきて、そのまま見守る', () => {
  const r = new Raid();
  r.pose(20, 15, 10, 1, false);
  const p = where(r, 0);
  expect(p.x).toBeLessThan(BOX_AT.x - 90);
  expect(Math.abs(p.z - BOX_AT.z)).toBeLessThan(25);
});

it('動きを減らす設定では、荒らされた後の姿のまま動かない', () => {
  fxMotion.calm = true;
  const r = new Raid();
  const at = (t: number) => (r.pose(t, -1, -9, 0, true), [0, 1, 2, 3].map((i) => where(r, i).toArray()));
  expect(at(0.1)).toEqual(at(3));
});
