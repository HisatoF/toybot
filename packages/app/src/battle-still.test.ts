import { afterEach, expect, it, vi } from 'vitest';
import { NPCS } from '@toybot/data';
import { FPS, specialFxOf } from '@toybot/render';
import { sound } from './audio/player';
import { BattleScreen } from './battle';
import { renderResult } from './result';
import { nextRate } from './hud-playback';
import { Hud } from './hud';

vi.mock('@toybot/render');
vi.mock('./hud');
vi.mock('./result', () => ({ renderResult: vi.fn(() => ({ focus() {} })) }));
vi.mock('./audio/player', () => ({ sound: { play() {}, music() {}, duck() {}, ambience() {}, preload() {} } }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

function trial() {
  const node = () =>
    Object.assign(new EventTarget(), {
      style: { setProperty() {} },
      classList: { remove() {}, toggle() {} },
      dataset: {},
      querySelector() {},
      focus() {},
      append() {},
      appendChild() {},
      insertBefore() {},
      replaceChildren() {},
      setAttribute() {},
      before() {},
      after() {},
      getBoundingClientRect: () => ({ width: 1280, height: 720 }),
    });
  const canvas = node();
  vi.stubGlobal(
    'document',
    Object.assign(new EventTarget(), {
      createElement: node,
      getElementById: (id: string) => (id === 'view' ? canvas : node()),
    }),
  );
  vi.stubGlobal('window', new EventTarget());
  vi.stubGlobal('HTMLElement', class {});
  vi.stubGlobal('HTMLInputElement', class {});

  const screen = new BattleScreen(1, () => {});
  const draw = vi.mocked(screen.view.draw);
  const frameCount = vi
    .spyOn(screen.view, 'frameCount', 'get')
    .mockImplementation(() => screen.rec?.frames?.length ?? 0);
  vi.mocked(screen.view.eventsAround).mockReturnValue([]);
  const key = (code: string) => screen.key({ code, preventDefault() {} } as KeyboardEvent);
  const tick = () => screen.tick(1 / 60);
  return { screen, key, tick, frameCount, draw, canvas };
}

it('一時停止中は同じコマを描かず、シーク・設定変更・画面復帰で一度だけ描き直す', () => {
  const { screen, key, tick, draw, canvas } = trial();
  screen.start({ a: NPCS[0], b: NPCS[1], stage: 'open', seed: 7 });
  const once = (frame: number) => {
    draw.mockClear();
    vi.mocked(Hud.prototype.update).mockClear();
    tick();
    expect(draw).toHaveBeenCalledExactlyOnceWith(frame, 0);
    tick();
    expect(draw).toHaveBeenCalledOnce();
    expect(Hud.prototype.update).toHaveBeenCalledOnce();
  };
  key('Space'); // VS を飛ばす
  key('Space'); // 停止
  once(0);
  key('ArrowRight');
  once(FPS);
  screen.resize();
  once(FPS);
  screen.labels();
  once(FPS);
  document.dispatchEvent(new Event('visibilitychange'));
  once(FPS);
  canvas.dispatchEvent(new Event('webglcontextrestored'));
  once(FPS);
  key('Space');
  draw.mockClear();
  tick();
  tick();
  expect(draw).toHaveBeenCalledTimes(2);
  expect(draw.mock.lastCall![0]).toBeGreaterThan(FPS);
});

it('ロケットスタートは初回と再生の最初に一度ずつ鳴り、VS・停止中やシークで重ならない', () => {
  const { screen, key, tick, frameCount } = trial();
  const play = vi.spyOn(sound, 'play');
  const count = () => play.mock.calls.filter(([k]) => k === 'chipWind').length;
  vi.mocked(specialFxOf).mockReturnValue('wind');
  screen.start({ a: { ...NPCS[0], special: 'opening' }, b: NPCS[1], stage: 'blocks', seed: 42 });
  const e = screen.rec!.events!.find((e) => e.special === 'opening')!;
  expect(e.f).toBe(0);
  vi.mocked(screen.view.eventsAround).mockImplementation((pos, span) => (pos < span ? [{ e, age: 0 }] : []));
  vi.mocked(screen.view.screenX).mockReturnValue(-0.5);
  tick();
  expect(count()).toBe(0);
  key('Space'); // VS を飛ばす
  tick();
  expect(play).toHaveBeenCalledWith('chipWind', -0.3, 1);
  tick();
  key('ArrowLeft'); // 先頭へ戻して停止した後、そこから再開
  tick();
  key('Space');
  tick();
  expect(count()).toBe(1);
  frameCount.mockReturnValue(FPS + 1);
  key('ArrowRight'); // 最後へ移動
  key('Space'); // 最初から見直す。初回の描画ですでに数コマ進んでも鳴る
  screen.tick(1 / 15);
  tick();
  expect(count()).toBe(2);
});

it('見どころは直前から半速で再生して指定コマで止まり、戻っても試合を二重に精算しない', () => {
  const { screen, key, tick, draw } = trial();
  const onResult = vi.fn(() => undefined);
  screen.start({ a: NPCS[0], b: NPCS[1], stage: 'open', seed: 7, onResult });
  key('Space');
  screen.tick(100);
  screen.tick(2);
  const links = vi.mocked(renderResult).mock.lastCall![1].moments!;
  const event = links.items.at(-1)!;
  links.play(event);
  tick();
  expect(draw.mock.lastCall![0]).toBeCloseTo(Math.max(0, event.frame - Math.round(1.4 * FPS)) + FPS / 120);
  screen.tick(5);
  expect(draw.mock.lastCall![0]).toBe(event.frame);
  draw.mockClear();
  tick();
  expect(draw).not.toHaveBeenCalled();
  key('Escape');
  expect(renderResult).toHaveBeenCalledTimes(2);
  expect(onResult).toHaveBeenCalledOnce();
});
it('再生の半速から1回で1/4速、手動中は通常の3段階に限る', () => {
  expect([1, 2, 4, 0.5, 0.25].map((n) => nextRate(n))).toEqual([2, 4, 0.5, 0.25, 1]);
  expect([1, 2, 4].map((n) => nextRate(n, true))).toEqual([2, 4, 1]);
});
