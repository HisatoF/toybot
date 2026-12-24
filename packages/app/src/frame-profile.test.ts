import { afterEach, expect, it, vi } from 'vitest';
import { FrameProfile, type ProfileReport } from './frame-profile';
import { devStats } from './dev-stats';

const source = (calls = 12, triangles = 800) => ({
  renderer: { info: { render: { calls, triangles } }, domElement: { width: 1600, height: 900 } },
});
const input = { stage: 'blocks', seed: 42 };

function trial() {
  let clock = 0;
  const reports: ProfileReport[] = [];
  const perf = new FrameProfile(
    (r) => reports.push(r),
    () => clock,
  );
  function tick(now: number, phase: Parameters<FrameProfile['battle']>[0], run = 1, calls = 12) {
    clock = now;
    perf.begin(now);
    perf.battle(phase, run, input, 1);
    if (phase !== 'paused') {
      clock += 2;
      perf.draw(now / 1000);
      clock += 4;
      perf.drawn();
      clock++;
      perf.hud();
      clock += 1.5;
    }
    perf.end('battle', source(calls, calls * 100));
  }
  return { perf, tick, latest: () => reports.at(-1)! };
}

it('長い実時間は直前に描いたコマに結び付け、瞬間の山と95パーセンタイルを分ける', () => {
  const { tick, latest } = trial();
  // 18 × 45 + 60 + 130 = 1000。直後の999回は次の集計に回す。
  for (let i = 0; i < 18; i++) tick(i * 45, 'battle', 1, i === 1 ? 512 : 12);
  tick(810, 'battle');
  tick(870, 'battle', 1, 35);
  tick(1000, 'battle', 1, 999);
  const report = latest();
  expect(report).toMatchObject({ phase: 'battle', width: 1600, height: 900, ...input });
  expect(report.match).toEqual(report.recent);
  expect(report.match).toMatchObject({
    fps: 20,
    p95Ms: 60,
    frames: 20,
    slow: 20,
    peakCalls: 512,
    peakTriangles: 51200,
    cpuMs: 8.5,
    drawMs: 4,
    hudMs: 1.5,
    worst: { ms: 130, seconds: 0.9, calls: 35, triangles: 3500, drawMs: 4, hudMs: 1.5 },
  });
});

it('紹介・一時停止・決着と結果は試合に含めず、止めた間は古い描画回数も出さない', () => {
  const { tick, latest } = trial();
  tick(0, 'intro', 1, 500);
  tick(500, 'battle');
  tick(525, 'paused');
  tick(1525, 'paused');
  expect(latest().recent).toMatchObject({ peakCalls: 0, peakTriangles: 0, drawMs: 0, hudMs: 0 });
  tick(1800, 'battle');
  tick(1826, 'finish');
  tick(1999, 'result');
  expect(latest().match).toMatchObject({ frames: 2, slow: 1, peakCalls: 12, worst: { ms: 26 } });
  tick(2010, 'battle', 2);
  expect(latest().match).toBeNull();
});

it('同じ画面の再戦では集計を分け、タブ移動の空白だけを除外し、メニューでは3Dを数えない', () => {
  const { tick, latest, perf } = trial();
  tick(0, 'battle');
  tick(200, 'battle', 2);
  tick(216, 'battle', 2);
  perf.interrupt();
  tick(50216, 'battle', 2);
  tick(50234, 'result', 2);
  expect(latest().match).toMatchObject({ frames: 2, slow: 0, worst: { ms: 18 } });
  perf.begin(50300);
  perf.end('home');
  perf.begin(51300);
  expect(latest()).toMatchObject({ phase: 'home', width: 0, match: null, recent: { peakCalls: 0, peakTriangles: 0 } });
});

afterEach(() => vi.unstubAllGlobals());

it('通常起動は従来の5項目だけを保持し、再生用のdtだけを0.1秒に制限する', () => {
  const win = new EventTarget();
  const doc = new EventTarget();
  vi.stubGlobal('window', win);
  vi.stubGlobal('document', doc);
  const el = {} as HTMLElement;
  const view = source();
  const stats = devStats(el, false, false, { title: { view }, battle: { view }, garage: { view } });
  expect(el.hidden).toBe(true);
  expect(stats.profile).toBeUndefined();
  stats.begin(100);
  stats.end('battle');
  expect(stats.begin(350)).toBe(0.1);
  view.renderer.info.render.calls = 2;
  stats.end('battle');
  doc.dispatchEvent(new Event('visibilitychange'));
  stats.begin(8500);
  expect(Reflect.get(win, '__toybot')).toEqual({
    startupMs: 100,
    fps: 0,
    worstFrameMs: 250,
    drawCalls: 12,
    triangles: 800,
  });
});
