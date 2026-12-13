import { readMachines, type MachineSnapshot } from '@toybot/record';
import type { BattleEvent, FrameRecord } from '@toybot/types';
import type { FxEvent } from './fx-event';
import { PoseTrack } from './pose';
import { foeOf } from './team';
import { headings, rolls } from './track';

export type ViewEvent = BattleEvent & FxEvent;

/** 1 試合分の索引。フレーム順と機体順は同じスナップショットを参照する。 */
export class PlaybackIndex {
  readonly frames: MachineSnapshot[][] = [];
  readonly snapAt: MachineSnapshot[][] = [];
  readonly evAt: ViewEvent[][] = [];
  readonly head: number[][] = [];
  readonly roll: number[][] = [];
  readonly pose: PoseTrack[] = [];
  readonly full: number[] = [];
  /** チーム戦で倒れたフレーム（1 対 1・未決着なら Infinity）、場外に落ちたフレーム（なければ -1） */
  readonly down: number[] = [];
  readonly fell: number[] = [];
  private eventCount = 0;

  /** 補助操作ではフレームとその出来事が一緒に末尾へ増える。過去の記録を差し替える場合は索引ごと作り直す。 */
  extend(records: FrameRecord[], events: BattleEvent[]): void {
    for (let i = this.frames.length; i < records.length; i++) {
      const row = readMachines(records[i]);
      this.frames.push(row);
      this.evAt.push([]);
      for (let k = 0; k < row.length; k++) {
        if (i === 0) {
          this.full.push(row[k].hp);
          this.down.push(Infinity);
          this.fell.push(-1);
          this.snapAt.push([]);
          this.head.push([]);
          this.roll.push([]);
          this.pose.push(new PoseTrack());
        }
        this.snapAt[k].push(row[k]);
        if (row.length > 2 && row[k].hp <= 0 && this.down[k] === Infinity) this.down[k] = i;
      }
    }
    for (; this.eventCount < events.length; this.eventCount++) {
      const e = events[this.eventCount] as ViewEvent;
      this.evAt[e.f]?.push(e);
      if (e.out && this.fell[e.from] === -1) this.fell[e.from] = e.f;
    }
    const first = this.frames[0];
    if (!first) return;
    for (let k = 0; k < first.length; k++) {
      const s = first[k],
        o = first[foeOf(first, k)];
      headings(records, k, Math.atan2(o.y - s.y, o.x - s.x), this.head[k]);
      rolls(records, k, s.head !== null ? this.head[k] : undefined, this.roll[k]);
      this.pose[k].extend(this.snapAt[k], this.head[k], this.evAt, k, first.length);
    }
  }
}
