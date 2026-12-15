import { expect, it, vi } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { FrameRecord } from '@toybot/types';
import { readMachines } from '@toybot/record';
import { actionTags, actionText } from './hud-actions';
import { getLang, setLang } from './i18n';

const row = (move = 'hold', attack: string | null = null, defense: string | null = null, wind = false) => [
  0,
  0,
  100,
  move,
  attack,
  defense,
  -1,
  -1,
  -1,
  defense === 'guard',
  defense === 'dodge',
  wind,
];
const frame = (a: unknown[], b: unknown[] = row(), ...x: unknown[][]): FrameRecord => ({
  a,
  b,
  x,
  m: [],
  tu: [],
  bo: [],
  cf: [],
  pr: [],
  mg: [],
});
const tags = (frames: FrameRecord[], i: number, focus = -1, aimed?: number) =>
  actionTags(frames, i, readMachines(frames[i]), focus, aimed);

it('通常移動は足元だけ。移動と集中射撃が続いていても回避中は回避だけを出す', () => {
  const frames = ['hold', 'approach', 'retreat', 'keep', 'strafe', 'hide'].map((move) => frame(row(move)));
  for (const i of frames.keys()) expect(tags(frames, i)).toEqual([]);
  frames.push(frame(row('retreat', 'focus', 'dodge')));
  const [tag] = tags(frames, 6);
  expect(tag).toMatchObject({ key: 'dodge', wind: false, opacity: 1 });
  expect(actionText(tag.key, DEFAULT_BUILD, GAME_DATA.actions)).toBe('回避ダッシュ');
  expect(actionText(tag.key, { ...DEFAULT_BUILD, legs: 'blink' }, GAME_DATA.actions)).toBe('テレポ');
  expect(tags(frames, 5)).toEqual([]);
});

it('溜めは黄色で示し、飛び上がったら通常色に戻す。打ち上げ・撃破では出さない', () => {
  const frames = [
    frame(row('keep', 'focus', null, true), row('approach', 'jump', null, true)),
    frame(row('keep', null, null, true), [...row('approach', 'jump'), false, false, false, 0.5]),
    frame([0, 0, 0, 'keep', 'focus'], [...row('approach', 'focus'), false, false, false, 0.5]),
  ];
  expect(tags(frames, 0)).toMatchObject([
    { key: 'charge', wind: true },
    { key: 'jump', wind: true },
  ]);
  expect(tags(frames, 1)).toMatchObject([
    { key: 'charge', wind: true },
    { key: 'jump', wind: false },
  ]);
  expect(tags(frames, 2)).toEqual([]);
});

it('4台のうち回避と予備動作を優先し、同じなら注目機・狙い先を残す', () => {
  const guard = row('retreat', null, 'guard');
  const frames = [
    frame(guard, row('keep', 'focus'), row('strafe', 'place', null, true), row('retreat', null, 'dodge')),
    frame(guard, guard, guard, guard),
  ];
  expect(tags(frames, 0, 0, 1).map((t) => t.key)).toEqual(['dodge', 'place']);
  expect(tags(frames, 1, 2, 3).map((t) => t.k)).toEqual([2, 3]);
  expect(tags(frames, 1).map((t) => t.k)).toEqual([1, 2]);
});

it('移動が変わっても防御の表示を延長せず、回避前から続く集中射撃も再点灯しない', () => {
  const frames = Array.from({ length: 20 }, (_, i) =>
    frame(row(i < 15 ? 'retreat' : 'keep', null, 'guard'), row('keep', 'focus', i === 17 ? 'dodge' : null)),
  );
  const at17 = tags(frames, 17);
  expect(at17).toMatchObject([
    { key: 'guard', opacity: 0.2 },
    { key: 'dodge', opacity: 1 },
  ]);
  expect(tags(frames, 18)).toEqual([]);
  expect(tags(frames, 17)).toEqual(at17);
});

it('説明は省いて短い行動名を日英で出す', () => {
  const lang = getLang();
  vi.stubGlobal('document', { documentElement: { lang } });
  const labels = () =>
    (['jump', 'place', 'charge', 'dodge', 'lunge'] as const).map((key) =>
      actionText(key, DEFAULT_BUILD, GAME_DATA.actions),
    );
  try {
    setLang('ja');
    expect(labels()).toEqual(['ジャンプ', '設置', '溜め中', '回避ダッシュ', '踏み込み']);
    setLang('en');
    expect(labels()).toEqual(['Jump', 'Deploy', 'Charging', 'Dodge', 'Lunge']);
    expect(actionText('dodge', { ...DEFAULT_BUILD, legs: 'blink' }, GAME_DATA.actions)).toBe('Teleport');
  } finally {
    setLang(lang);
    vi.unstubAllGlobals();
  }
});
