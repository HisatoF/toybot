import { expect, it, vi } from 'vitest';
import type { BattleEvent } from '@toybot/types';
import type { BattleView } from '@toybot/render';
import { popRows, PopTrack, READ_POPS } from './hud-pops';
import { getLang, setLang, t } from './i18n';

const at = { f: 10, from: 0, tx: 180, ty: 210 };
const hit = { ...at, hit: true, kind: 'main', dmg: 9 };
const rows = (...list: BattleEvent[]) => popRows(list.map((e) => ({ e })));

it('破壊、着火、装置、爆心、発射などで回避や傷の数字を出さない', () => {
  for (const ev of [
    { brk: 0 },
    { ignite: true },
    { blink: true },
    { swap: true },
    { hack: true },
    { beam: true },
    { bank: true },
    { bounceAt: true },
    { blockedAt: 'obstacle', shape: 'rocket' },
    { expired: true, shape: 'dot' },
    { kind: 'chaff' },
    { fire: true },
    { hit: true, boom: true, dmg: 0 },
    { special: 'brace', quiet: true },
    { spEnd: 'brace' },
    {},
  ])
    expect(rows({ ...at, ...ev })).toEqual([]);
  expect(rows({ f: 10, from: 1, fire: true })).toEqual([]);
});

it('回避と空振りを分け、読み勝ちと重なる回避は省く。別の位置の回避は残す', () => {
  const dodge = { ...at, hit: false, kind: 'main', sx: 0, sy: 0 };
  const miss = { ...at, hit: false, kind: 'main' };
  const read = { ...at, from: 1, read: true };
  expect(rows(dodge, miss).map((r) => r.text)).toEqual([t('dodged'), t('missed')]);
  expect(rows(read, dodge, { ...dodge, tx: 390 }).map((r) => r.text)).toEqual([t('readWin'), t('dodged')]);
  expect(rows(dodge, read).map((r) => r.text)).toEqual([t('readWin')]);
  expect(rows(read, { ...dodge, f: 11 })).toHaveLength(2);
});

it('同じ台の同じコマの読み勝ちと撃ち返しを座標や記録順によらずまとめ、他の台や後のコマを残す', () => {
  const read = Object.freeze({ ...at, read: true });
  const counter = Object.freeze({ ...at, tx: 225, counter: true });
  const other = { ...counter, from: 2 };
  const later = { ...read, f: 11 };
  const lang = getLang();
  vi.stubGlobal('document', { documentElement: { lang } });
  try {
    setLang('ja');
    const list = rows(read, other, hit, counter, later);
    expect(list.map((row) => row.text)).toEqual(['読み勝ち → 撃ち返し！', t('counterPop'), '-9', t('readWin')]);
    expect(list[0].event).toBe(read);
    expect(list[0].x).toBe(read.tx);
    expect(rows(counter, read)).toEqual([list[0]]);
    setLang('en');
    expect(rows(read, counter)[0].text).toBe('Read → Counter!');
  } finally {
    setLang(lang);
    vi.unstubAllGlobals();
  }
});

it('次の読みクリティカルへ同じ台の合図だけ引き継ぎ、巻き戻しで復元する。傷の数字は消さない', () => {
  const read = { ...at, read: true };
  const counter = { ...at, counter: true };
  const ally = { ...read, from: 2 };
  const crit = { ...hit, f: 14, crit: true, rd: true };
  const again = { ...read, f: 45 };
  const list = [read, counter, ally, hit, { ...hit, f: 11, crit: true }, crit, again, { ...again, f: 47 }];
  const view = {
    eventsAround: (f: number, span: number) => list.filter((e) => f - span < e.f && e.f <= f).map((e) => ({ e })),
  } as unknown as BattleView;
  const track = new PopTrack();
  const atFrame = (f: number) => track.at(view, f, 90).map((row) => row.event);
  expect(atFrame(13)).toEqual([read, ally, hit, list[4]]);
  expect(atFrame(14)).toEqual([ally, hit, list[4], crit]);
  expect(atFrame(44)).toEqual([ally]);
  expect(atFrame(45)).toEqual([ally, again]);
  expect(atFrame(47)).toEqual([list[7]]);
  expect(atFrame(13.5)).toEqual([read, ally, hit, list[4]]);
});

it('同時命中を足し、最も強い1発で数字の大きさを決める。記録や並びは変えない', () => {
  const a = Object.freeze({ ...hit, dmg: 18 });
  const b = Object.freeze({ ...hit, dmg: 19 });
  const multi = rows(a, { ...at, fire: true }, b);
  expect(multi).toHaveLength(1);
  expect(multi[0]).toMatchObject({ text: '-37', size: rows(a)[0].size });
  expect(rows(b, a)).toEqual(multi);
  expect(rows({ ...hit, dmg: 35 })[0].size).toBeGreaterThan(rows({ ...hit, dmg: 34 })[0].size);
  expect(rows(hit, { ...hit, dmg: 20 })[0].size).toBe(rows({ ...hit, dmg: 20 })[0].size);
  expect(rows({ ...hit, dmg: 20 })[0].size).toBeGreaterThan(multi[0].size);
});

it('異なる機体・別のコマ・違う意味の命中を一緒にしない', () => {
  for (const diff of [
    { f: 11 },
    { kind: 'sub' },
    { from: 2 },
    { tx: 301 },
    { g: true },
    { ar: true },
    { crit: true },
    { fc: 1 },
  ])
    expect(rows(hit, { ...hit, ...diff })).toHaveLength(2);
  expect(rows({ ...hit, to: 1 }, { ...hit, to: 3 })).toHaveLength(2);
  expect(rows({ ...hit, crit: true }, { ...hit, crit: true, rd: true })).toHaveLength(2);
});

it('連続クリティカルは同じ対象だけを短くし、初撃・読み・別の台・時間の離れた命中は文字で示す', () => {
  const crit = { ...hit, crit: true, to: 1 };
  const burst = rows(
    crit,
    { ...crit, f: 13, g: true },
    { ...crit, f: 14, to: 3 },
    { ...crit, f: 14, rd: true },
    { ...crit, f: 26 },
  );
  expect(burst.map((e) => e.text)).toEqual([
    t('critPop') + ' -9',
    '✦ -9',
    t('critPop') + ' -9',
    t('readCritPop') + ' -9',
    t('critPop') + ' -9',
  ]);
  expect(burst[1].shield).toBe(true);
});

it('連続クリティカルの星が消えた後、初撃が表示範囲を外れても長い表記で復活しない', () => {
  const first = { ...hit, crit: true, to: 1 };
  const second = { ...first, f: 20, dmg: 7 };
  const view = {
    eventsAround: (f: number, span: number) =>
      [first, second].filter((e) => f - span < e.f && e.f <= f).map((e) => ({ e })),
  } as unknown as BattleView;
  const track = new PopTrack();
  const atFrame = (f: number) => track.at(view, f, 60);
  expect(atFrame(20)[1].event).toBe(second);
  expect(atFrame(39.9)[1].text).toBe('✦ -7');
  for (let f = 40; f < 50; f++) expect(atFrame(f)).toEqual([]);
  expect(atFrame(21)[1].event).toBe(second);
  expect(atFrame(21)[1].text).toBe('✦ -7');
  track.reset();
  expect(atFrame(49)).toEqual([]);
});

it('ガードと装甲の違いを残し、ガード中のクリティカルも区別する', () => {
  const guard = { ...hit, g: true };
  expect(rows({ ...guard, dmg: 0 })[0]).toMatchObject({ text: t('guardPop'), shield: true });
  expect(rows({ ...guard, ar: true })[0]).toMatchObject({ text: '-9', shield: true });
  expect(rows({ ...hit, ar: true })[0].size).toBeLessThan(rows(hit)[0].size);
  expect(rows({ ...guard, crit: true, rd: true })[0]).toMatchObject({
    text: t('readCritPop') + ' -9',
    shield: true,
    color: READ_POPS.readCritPop.color,
  });
});

it('補間中は合図を使い回す。追記・シーク・言語の変更時は選び直す', () => {
  const track = new PopTrack();
  const eventsAround = vi.fn((i: number) => (i === 10 ? [{ e: { f: i, from: 2, special: 'opening' } }] : []));
  const view = { eventsAround } as unknown as BattleView;
  const first = track.at(view, 10.1, 11);
  expect(first[0].follow).toBe(2);
  expect(track.at(view, 10.8, 11)).toBe(first);
  expect(eventsAround).toHaveBeenCalledOnce();
  track.at(view, 10.8, 12);
  expect(eventsAround).toHaveBeenCalledTimes(2);
  expect(track.at(view, 9, 12)).toEqual([]);
  expect(track.at(view, 10, 12)).toEqual(first);
  track.reset();
  expect(track.at(view, 10, 12)).toEqual(first);
  expect(eventsAround).toHaveBeenCalledTimes(5);
});
