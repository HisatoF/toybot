/** ?perf=1 専用。計測したフレームの仕事量と、次の rAF までの実時間を組にする。 */
export interface RenderSource {
  renderer: {
    info: { render: { calls: number; triangles: number } };
    domElement: { width: number; height: number };
  };
}

type Phase = 'intro' | 'manual' | 'battle' | 'paused' | 'finish' | 'result';

class Sample {
  calls = 0;
  triangles = 0;
  cpuMs = 0;
  drawMs = 0;
  hudMs = 0;
  seconds = 0;
  speed = 1;
}

const tenth = (v: number) => Math.round(v * 10) / 10;

/** 60 Hz の 1 回と 2 回の中間。16.7 ms 付近の時刻の丸めを遅れと数えない。 */
const SLOW_MS = 25;

class Frames {
  private count = 0;
  elapsed = 0;
  private slow = 0;
  private calls = 0;
  private triangles = 0;
  private cpu = 0;
  private draw = 0;
  private hud = 0;
  private worst = { ms: 0, ...new Sample() };
  private bins = new Map<number, number>();

  add(ms: number, s: Sample) {
    this.count++;
    this.elapsed += ms;
    if (ms > SLOW_MS) this.slow++;
    const bin = tenth(ms);
    this.bins.set(bin, (this.bins.get(bin) ?? 0) + 1);
    this.cpu += s.cpuMs;
    this.draw += s.drawMs;
    this.hud += s.hudMs;
    this.calls = Math.max(this.calls, s.calls);
    this.triangles = Math.max(this.triangles, s.triangles);
    if (ms > this.worst.ms) Object.assign(this.worst, s, { ms });
  }

  summary() {
    if (!this.count) return null;
    let left = Math.ceil(this.count * 0.95);
    const p95Ms = [...this.bins.keys()].sort((a, b) => a - b).find((k) => (left -= this.bins.get(k)!) <= 0)!;
    const w = this.worst;
    return {
      frames: this.count,
      fps: tenth((1000 * this.count) / this.elapsed),
      p95Ms,
      slow: this.slow,
      peakCalls: this.calls,
      peakTriangles: this.triangles,
      cpuMs: tenth(this.cpu / this.count),
      drawMs: tenth(this.draw / this.count),
      hudMs: tenth(this.hud / this.count),
      worst: {
        ...w,
        ms: tenth(w.ms),
        seconds: tenth(w.seconds),
        cpuMs: tenth(w.cpuMs),
        drawMs: tenth(w.drawMs),
        hudMs: tenth(w.hudMs),
      },
    };
  }
}

export interface ProfileReport {
  phase: string;
  stage: string;
  seed: number;
  width: number;
  height: number;
  recent: ReturnType<Frames['summary']>;
  match: ReturnType<Frames['summary']>;
}

export class FrameProfile {
  private recent = new Frames();
  private match = new Frames();
  private sample = new Sample();
  private phase = '';
  private run = 0;
  private stage = '';
  private seed = 0;
  private width = 0;
  private height = 0;
  private pending = false;
  private last = 0;
  private started = 0;
  private drawAt = 0;
  private hudAt: number | undefined;
  private rendered = false;
  private changed = false;

  constructor(
    private publish: (report: ProfileReport) => void,
    private clock = () => performance.now(),
  ) {}

  /** タブ切替をまたぐ 1 区間と短期の窓だけ捨てる。試合の有効な区間は保持。 */
  interrupt() {
    this.pending = false;
    this.recent = new Frames();
  }

  begin(now: number) {
    const ms = now - this.last;
    if (this.pending && ms > 0) {
      this.recent.add(ms, this.sample);
      if (this.phase === 'battle' || this.phase === 'manual') this.match.add(ms, this.sample);
      if (this.recent.elapsed >= 1000) {
        this.report();
        this.recent = new Frames();
      }
    }
    this.pending = false;
    this.last = now;
    this.rendered = false;
    this.hudAt = undefined;
    this.sample.drawMs = this.sample.hudMs = 0;
    this.started = this.clock();
  }

  private change(phase: string, run: number, stage = '', seed = 0) {
    if (run === this.run && phase === this.phase) return;
    if (run !== this.run) this.match = new Frames();
    this.run = run;
    this.stage = stage;
    this.seed = seed;
    this.phase = phase;
    this.recent = new Frames();
    this.changed = true;
  }

  battle(phase: Phase, run: number, input: { stage: string; seed: number }, speed: number) {
    this.change(phase, run, input.stage, input.seed);
    this.sample.speed = speed;
  }

  draw(seconds: number) {
    this.sample.seconds = seconds;
    this.drawAt = this.clock();
  }

  drawn() {
    this.sample.drawMs = this.clock() - this.drawAt;
    this.rendered = true;
  }

  hud() {
    this.hudAt = this.clock();
  }

  end(screen: string, view?: RenderSource) {
    const end = this.clock();
    const s = this.sample;
    s.cpuMs = end - this.started;
    if (this.hudAt !== undefined) s.hudMs = end - this.hudAt;
    const renderer = view?.renderer;
    this.width = renderer?.domElement.width ?? 0;
    this.height = renderer?.domElement.height ?? 0;
    if (screen !== 'battle') {
      this.change(screen, 0);
      s.seconds = 0;
      s.speed = 1;
    }
    // Three のカウンターは再描画まで古い値が残る。静止中やメニューには持ち込まない。
    const info = screen !== 'battle' || this.rendered ? renderer?.info.render : undefined;
    s.calls = info?.calls ?? 0;
    s.triangles = info?.triangles ?? 0;
    this.pending = true;
    if (this.changed) {
      this.report();
      this.changed = false;
    }
  }

  private report() {
    this.publish({
      phase: this.phase,
      stage: this.stage,
      seed: this.seed,
      width: this.width,
      height: this.height,
      recent: this.recent.summary(),
      match: this.match.summary(),
    });
  }
}
