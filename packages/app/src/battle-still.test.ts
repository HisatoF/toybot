import { afterEach, expect, it, vi } from 'vitest';
import { NPCS } from '@toybot/data';
import { FPS } from '@toybot/render';
import { BattleScreen } from './battle';
import { Hud } from './hud';

vi.mock('@toybot/render');
vi.mock('./hud');
vi.mock('./audio/player', () => ({ sound: { play() {}, music() {}, duck() {}, ambience() {} } }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

it('一時停止中は同じコマを描かず、シーク・設定変更・画面復帰で一度だけ描き直す', () => {
  const node = () =>
    Object.assign(new EventTarget(), {
      style: { setProperty() {} },
      classList: { remove() {}, toggle() {} },
      dataset: {},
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
  vi.stubGlobal('HTMLInputElement', class {});

  const screen = new BattleScreen(1, () => {});
  const draw = vi.mocked(screen.view.draw);
  vi.spyOn(screen.view, 'frameCount', 'get').mockImplementation(() => screen.rec?.frames?.length ?? 0);
  vi.mocked(screen.view.eventsAround).mockReturnValue([]);
  screen.start({ a: NPCS[0], b: NPCS[1], stage: 'open', seed: 7 });
  const key = (code: string) => screen.key({ code, preventDefault() {} } as KeyboardEvent);
  const tick = () => screen.tick(1 / 60);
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
