import { expect, it } from 'vitest';
import type { BattleEvent } from '@toybot/types';
import { PlaybackIndex } from './playback-index';
import { reactionAt } from './reaction';

const machine = (x: number) => [x, 300, 90, ...Array<number>(16).fill(0), Math.PI / 2, 0, Math.PI];
const frame = { a: machine(180), b: machine(420), m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
const hit = { f: 3, hit: true, from: 1, sx: 420, sy: 300, tx: 180, ty: 300, dmg: 42 };
const fire = { f: 3, fire: true, from: 0, kind: 'main' };
const still = { pitch: 0, roll: 0, squash: 0, barrel: 0, flash: 0 };
function sample(events: BattleEvent[], clock = 3, head = 0, main = 'blaster', calm = false) {
  const index = new PlaybackIndex();
  index.extend([frame, frame, frame, frame], events);
  return reactionAt(index, 0, clock, head, 17, main, calm);
}

it('被弾の瞬間に沈み、遅れて傾き切り、最後の記録でも一度返って収まる', () => {
  expect(sample([hit], 2.95)).toEqual(still);
  const impact = sample([hit]);
  expect(impact.pitch).toBeGreaterThan(0);
  expect(impact.squash).toBeGreaterThan(0);
  expect(sample([hit], 4.2).pitch).toBeGreaterThan(impact.pitch);
  expect(sample([hit], 8).pitch).toBeLessThan(0);
  expect(sample([hit], 13)).toEqual(still);
});

it('爆風は撃った機体とは逆にある爆心から受ける。向き直っても押された向きは保つ', () => {
  const boom = { ...hit, dmg: 0, tx: 156, boom: true, rad: 30 };
  expect(sample([boom])).toEqual(still);
  expect(sample([hit, boom]).pitch).toBeLessThan(0);
  const rotated = sample([hit, boom], 3, Math.PI / 2);
  expect(rotated.pitch).toBeCloseTo(0);
  expect(rotated.roll).toBeLessThan(0);
});

it('受けた衝撃は守りと傷に合わせて変わり、同時命中は重ならない。床の火は光だけ', () => {
  const small = { ...hit, dmg: 8 };
  const medium = { ...hit, dmg: 25 };
  expect(sample([{ ...hit, g: true }]).pitch).toBeLessThan(sample([small]).pitch);
  expect(sample([small]).pitch).toBeLessThan(sample([medium]).pitch);
  expect(sample([medium]).pitch).toBeLessThan(sample([hit]).pitch);
  expect(sample([small, hit, medium])).toEqual(sample([hit]));
  expect(sample([{ ...small, kind: 'burn' }])).toEqual({ ...still, flash: 1 });
});

it('横向きの主砲は車体を横に傾けて引く。副は車体だけ。置き砲台では車体を動かさない', () => {
  const main = sample([fire]);
  expect(main.pitch).toBeCloseTo(0);
  expect(main.roll).toBeLessThan(0);
  expect(main.barrel).toBeGreaterThan(sample([fire], 5).barrel);
  expect(sample([fire], 3, 0, 'cannon').barrel).toBeGreaterThan(sample([fire], 3, 0, 'gatling').barrel);
  const sub = { ...fire, kind: 'missile' };
  expect(sample([sub]).barrel).toBe(0);
  expect(sample([sub]).pitch).toBeLessThan(0);
  expect(sample([fire, sub])).toEqual(main);
  expect(sample([{ ...fire, kind: 'turret' }])).toEqual(still);
  expect(sample([fire], 10)).toEqual(still);
});

it('動きを減らしたときは、同時に撃ち合っても命中の合図だけ残す', () => {
  expect(sample([hit, fire], 3, 0, 'cannon', true)).toEqual({ ...still, flash: 1 });
});
