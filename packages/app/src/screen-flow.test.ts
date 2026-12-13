import { expect, it } from 'vitest';
import { ScreenFlow } from './screen-flow';
import { directionScore } from './pad';

it.each(['home', 'play'] as const)('リーグ表 → 整備 → 練習を経てもリーグ表から入口 %s に戻れる', (start) => {
  const flow = new ScreenFlow();
  flow.visit(start, 'versus');
  flow.visit('versus', 'garage');
  flow.visit('garage', 'battle');
  flow.visit('battle', 'garage');
  expect(flow.parent('garage')).toBe('versus');
  flow.visit('garage', 'versus');
  expect(flow.parent('versus')).toBe(start);
});

it('チーム編成から整備を開くと編成へ、ホームから開き直せばホームへ戻る', () => {
  const flow = new ScreenFlow();
  flow.visit('team', 'garage');
  expect(flow.parent('garage')).toBe('team');
  expect(flow.parent('team')).toBe('play');
  flow.visit('home', 'garage');
  expect(flow.parent('garage')).toBe('home');
  expect(flow.parent('home')).toBe('title');
});

it('結果の大ボタンから上の小ボタンへ、また下へ戻れる', () => {
  const c = { left: 0, right: 580, top: 120, bottom: 174 };
  const left = { left: 0, right: 280, top: 64, bottom: 108 };
  const right = { ...left, left: 300, right: 580 };
  expect(directionScore(c, left, 'up')).toBeLessThan(directionScore(c, { ...c, top: 0, bottom: 44 }, 'up'));
  expect(directionScore(right, c, 'down')).toBeLessThan(Infinity);
  expect(directionScore(left, right, 'right')).toBeLessThan(Infinity);
  expect(directionScore(left, c, 'right')).toBe(Infinity);
});

it('対戦の大きな札から右の札へ進み、上下は右の列に留まる', () => {
  const main = { left: 0, right: 650, top: 60, bottom: 704 },
    a = { left: 672, right: 1240, top: 60, bottom: 262 },
    b = { ...a, top: 286, bottom: 488 };
  expect(directionScore(a, main, 'down')).toBe(Infinity);
  expect(directionScore(a, b, 'down')).toBeLessThan(Infinity);
  expect(directionScore(b, main, 'left')).toBeLessThan(Infinity);
});
it('ホームの対戦から上の案内へ移れて、右上の端には飛びすぎない', () => {
  const card = { left: 18, right: 720, top: 150, bottom: 680 };
  const guide = { left: 1080, right: 1190, top: 86, bottom: 126 };
  expect(directionScore(card, guide, 'up')).toBeLessThan(Infinity);
  expect(directionScore({ ...card, bottom: 200 }, guide, 'up')).toBe(Infinity);
});
