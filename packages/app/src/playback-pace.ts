/**
 * 記録を見せる間だけ調整する。補助操作中の時間と対戦の計算は変えない（ADR-175・251）。
 * 命中したフレームの頭で止め、スローから通常の速さへ戻す。描画間隔の端数は次の動きに使う。
 */
import { FPS, impactOf } from '@toybot/render';
import type { BattleEvent, Winner } from '@toybot/types';

type Event = BattleEvent & {
  hit?: boolean;
  dmg?: number;
  boom?: boolean;
  g?: boolean;
  crit?: boolean;
  read?: boolean;
  finish?: boolean;
  counter?: boolean;
  launch?: boolean;
};

/** 止める秒数。ガードは弧と音、軽い連射は機体の反応だけで伝える。 */
function holdOf(e: Event): number {
  if (e.finish) return 0.09;
  if (e.read) return 0.075;
  const impact = impactOf(e);
  if (impact === 'heavy') return 0.065;
  if (e.launch || e.counter) return 0.05;
  if (impact === 'guard' || impact === 'none') return 0;
  if (e.crit) return 0.04;
  return impact === 'solid' ? 0.025 : 0;
}

/** 相棒が先に場外になっても、最後の 1 台が場内で倒れたら通常の KO。 */
export function ringOutAtEnd(events: readonly BattleEvent[], end: number, win: Winner): boolean {
  return events.some((e) => e.f === end && e.out && (win === -1 || (e.from & 1) !== win));
}

const NORMAL = 1 / FPS;
/** とどめの直前だけを約 0.1 秒かけて見せる。 */
const LAST = NORMAL / 0.35;

export class PlaybackPace {
  private hold = new Float64Array(0);
  private duration = new Float64Array(0);
  private remaining = 0;

  /** 同時命中は最も強い 1 回だけ。2 対 2 では、別の組の動きまで長く止めない。 */
  load(events: readonly BattleEvent[], frameCount: number, ko: boolean, team: boolean): void {
    this.reset();
    this.hold = new Float64Array(frameCount);
    this.duration = new Float64Array(frameCount).fill(NORMAL);
    const end = frameCount - 1;
    for (const e of events) {
      if (e.f > 0 && e.f < end) this.hold[e.f] = Math.max(this.hold[e.f], holdOf(e));
    }
    let nextHold = 0,
      nextSlow = 0;
    for (let f = 1; f < end; f++) {
      const hold = this.hold[f];
      if (!hold) continue;
      this.hold[f] = 0;
      if (f < nextHold) continue;
      this.hold[f] = hold * (team ? 0.65 : 1);
      nextHold = f + (team ? 12 : 8);
      if (hold < 0.05 || f < nextSlow) continue;
      // 1 対 1 は約 0.3 秒、チーム戦は約 0.17 秒。連打で延び続けないよう 2 秒あける。
      nextSlow = f + 2 * FPS;
      const length = team ? 4 : 6;
      for (let j = 0; j < length && f + j < end; j++) {
        const u = j / length;
        const depth = team ? 0.44 : 0.6;
        this.duration[f + j] = NORMAL / (1 - depth * (1 - u * u * (3 - 2 * u)));
      }
    }
    if (ko && end > 0) this.duration[end - 1] = LAST;
  }

  /** シークや最初からの再生で、前の場面の止まりを残さない。 */
  reset(): void {
    this.remaining = 0;
  }

  advance(pos: number, dt: number, speed: number, reduced: boolean): number {
    const end = this.duration.length - 1;
    if (end <= 0) return 0;
    // 手で選んだスローには演出のスローやヒットストップを重ねない。
    if (speed !== 1 || reduced) {
      this.reset();
      return Math.min(end, pos + dt * FPS * speed);
    }
    while (dt > 0 && pos < end) {
      const held = Math.min(dt, this.remaining);
      this.remaining -= held;
      dt -= held;
      const i = Math.floor(pos);
      const untilNext = (i + 1 - pos) * this.duration[i];
      if (dt + 1e-10 < untilNext) return pos + dt / this.duration[i];
      dt -= untilNext;
      pos = i + 1;
      this.remaining = this.hold[pos];
    }
    return pos;
  }
}
