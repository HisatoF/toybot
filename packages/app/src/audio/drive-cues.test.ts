import { expect, it } from 'vitest';
import { DEFAULT_BUILD } from '@toybot/data';
import type { MachineSnapshot } from '@toybot/record';
import { FPS } from '@toybot/render';
import { bumpCue, driveCue, driveOf } from './drive-cues';

const snap = (x: number, extra?: Partial<MachineSnapshot>) =>
  ({ x, y: 300, hp: 100, height: 0, ...extra }) as MachineSnapshot;
const pan = (x: number) => (x - 300) / 300;
const wheels = driveOf({ ...DEFAULT_BUILD, frame: 'M', legs: 'dash' });
const tracks = driveOf({ ...DEFAULT_BUILD, frame: 'L', legs: 'treads' });
const hover = driveOf({ ...DEFAULT_BUILD, frame: 'L', legs: 'hover' });

it('車輪・履帯・ホバーは車体の見た目に従い、重機の車輪は履帯に読み替える', () => {
  expect([wheels.key, tracks.key, hover.key]).toEqual(['wheels', 'tracks', 'hover']);
  for (const legs of ['anchor', 'treads']) expect(driveOf({ ...DEFAULT_BUILD, frame: 'S', legs }).key).toBe('tracks');
  for (const legs of ['dash', 'roller', 'blink', 'booster']) {
    expect(driveOf({ ...DEFAULT_BUILD, frame: 'M', legs }).key).toBe('wheels');
    expect(driveOf({ ...DEFAULT_BUILD, frame: 'L', legs }).key).toBe('tracks');
  }
});

it('積んだ部品の分だけ音を低くし、走る速さに応じて持ち上げる', () => {
  const light = driveOf({ ...DEFAULT_BUILD, frame: 'M', main: 'blaster', legs: 'dash', sub: 'none' });
  const heavy = driveOf({ ...DEFAULT_BUILD, frame: 'M', main: 'cannon', legs: 'dash', sub: 'missile' });
  const roll = (d: typeof light, speed = 1) => driveCue([d], [snap(0)], [snap((speed * d.speed) / FPS)], 8, pan)!;
  expect(heavy.weight).toBeGreaterThan(light.weight);
  expect(roll(heavy).rate).toBeLessThan(roll(light).rate!);
  expect(roll(light, 0.5).rate).toBeLessThan(roll(light).rate!);
  expect(roll(light, 0.5).gain).toBeLessThan(roll(light).gain);
});

it('動いている車体の音を順番に拾い、巻き戻しても同じコマは同じ高さで鳴る', () => {
  const roll = (f: number, moving = true) =>
    driveCue([wheels, hover], [snap(0), snap(510)], [snap(moving ? 2 : 0), snap(508)], f, pan);
  expect(roll(0)).toBeUndefined();
  expect(roll(7)).toBeUndefined();
  const first = roll(8);
  expect(first).toMatchObject({ key: 'wheels', pan: pan(2) });
  expect(roll(16)).toMatchObject({ key: 'hover', pan: pan(508) });
  expect(roll(8, false)?.key).toBe('hover');
  expect(roll(8)).toEqual(first);
});

it('微動・空中・戦闘不能・瞬間移動を走行に数えず、踏み込みや回避の音を重ねない', () => {
  for (const now of [
    snap(0.1),
    snap(260),
    snap(2, { height: 0.7 }),
    snap(2, { hp: 0 }),
    snap(2, { dodging: true }),
    snap(2, { lunging: true }),
    snap(2, { pulled: true }),
  ])
    expect(driveCue([wheels], [snap(0)], [now], 8, pan)).toBeUndefined();
});

it('車体同士の衝突は接触した瞬間に一度だけ。擦れ、押し合い、上空の通過では鳴らさない', () => {
  const distance = wheels.radius + tracks.radius;
  const contact = [snap(100), snap(100 + distance)];
  const close = [snap(96), snap(102 + distance)];
  const bump = (a: MachineSnapshot[], b: MachineSnapshot[]) => bumpCue([wheels, tracks], a, b, pan);
  expect(bump(close, contact)).toMatchObject({ key: 'bump', pan: pan(100 + distance / 2) });
  expect(bump(contact, contact)).toBeUndefined();
  expect(bump(contact, close)).toBeUndefined();
  expect(bump([snap(99.6), contact[1]], contact)).toBeUndefined();
  expect(bump([snap(5), contact[1]], contact)).toBeUndefined();
  expect(bump(close, [snap(100, { height: 0.5 }), contact[1]])).toBeUndefined();
  expect(bump(close, [snap(100, { hp: 0 }), contact[1]])).toBeUndefined();
});
