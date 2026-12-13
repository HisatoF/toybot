/**
 * 試合の山場（実況の札に出す）。記録の耐久の動きだけから決める:
 * 先制・逆転・追い上げ・どちらもあとわずか。対戦の計算はしない（再生位置から引けるので、巻き戻しても同じ）。
 * 2,208 試合の記録では 64% が優勢の入れ替わりなしだった一方、接戦（勝った側の残り 25% 未満）は 41%。
 * 「差が詰まった」「入れ替わった」を言葉で拾って、起伏を目に見えるようにする。
 */
import type { FrameRecord } from '@toybot/types';
import { machineRow } from '@toybot/record';

export type MomentKind = 'first' | 'turn' | 'chase' | 'clutch';
export interface Moment {
  /** 起きたフレーム */
  f: number;
  kind: MomentKind;
  /** 主役の側（0=A・1=B）。どちらでもなければ -1 */
  side: 0 | 1 | -1;
}

const FPS = 30;
/** 優勢と見なす耐久の割合の差（これ未満は互角） */
const EDGE = 0.05;
/** 札と札の間（同じ時に重ねない） */
const GAP = 2 * FPS;

/** 手で動かす場合も、同じ配列の後ろに加わった記録だけから実況を更新する。 */
export class MomentTrack {
  readonly list: Moment[] = [];
  private differences: number[] = [];
  private max: [number, number];
  private opening?: [number, number];
  private lead = 0; // 1: A が優勢、-1: B が優勢、0: まだ互角
  private first = false;
  private clutch = false;
  private lastChase = -1e9;

  constructor(maxHp: readonly number[]) {
    this.max = [maxHp[0] + (maxHp[2] ?? 0), maxHp[1] + (maxHp[3] ?? 0)];
  }

  /** 再生位置を戻しても記録は縮まない。チーム戦は味方の耐久を足して見る。 */
  extend(frames: readonly FrameRecord[]): void {
    for (let i = this.differences.length; i < frames.length; i++) {
      const frame = frames[i];
      const hp = (k: number) =>
        (machineRow(frame, k)[2] as number) + (frame.x?.length ? (machineRow(frame, k + 2)[2] as number) : 0);
      this.append(hp(0), hp(1));
    }
  }

  private push(f: number, kind: MomentKind, side: Moment['side']): void {
    const last = this.list.at(-1);
    // 直前の札と近すぎるときは、逆転だけ上書きで通す（いちばん伝えたい出来事）
    if (last && f - last.f < GAP) {
      if (kind === 'turn') this.list[this.list.length - 1] = { f, kind, side };
      return;
    }
    this.list.push({ f, kind, side });
  }

  append(a: number, b: number): void {
    const f = this.differences.length;
    const d = a / this.max[0] - b / this.max[1];
    this.differences.push(d);
    if (!this.opening) {
      this.opening = [a, b];
      return;
    }
    if (!this.first && (a < this.opening[0] || b < this.opening[1])) {
      this.first = true;
      this.push(f, 'first', b < this.opening[1] ? 0 : 1);
    }
    const now = d > EDGE ? 1 : d < -EDGE ? -1 : this.lead;
    if (now !== this.lead) {
      if (this.lead !== 0) this.push(f, 'turn', now === 1 ? 0 : 1);
      this.lead = now;
    }
    // 追い上げ: 負けている側が、4 秒で差を 2 割ぶん詰めた（まだ入れ替わってはいない）
    const back = f - 4 * FPS;
    if (back >= 0 && this.lead !== 0 && f - this.lastChase > 6 * FPS) {
      const was = this.differences[back] * this.lead,
        is = d * this.lead;
      if (was - is >= 0.2 && is > 0) {
        this.lastChase = f;
        this.push(f, 'chase', this.lead === 1 ? 1 : 0);
      }
    }
    if (!this.clutch && a > 0 && b > 0 && a / this.max[0] < 0.25 && b / this.max[1] < 0.25) {
      this.clutch = true;
      this.push(f, 'clutch', -1);
    }
  }
}

/** hp は毎フレームの [A の耐久, B の耐久]、max は最大の耐久。山場を起きた順に返す */
export function momentsOf(hp: readonly (readonly [number, number])[], max: readonly [number, number]): Moment[] {
  const track = new MomentTrack(max);
  for (const [a, b] of hp) track.append(a, b);
  return track.list;
}

/** 再生位置 i で出す山場（出してから life フレームの間）。なければ null。age は 0〜1 */
export function momentAt(ms: readonly Moment[], i: number, life = 48): { m: Moment; age: number } | null {
  for (let k = ms.length - 1; k >= 0; k--) {
    const m = ms[k];
    if (m.f > i) continue;
    return i - m.f < life ? { m, age: (i - m.f) / life } : null;
  }
  return null;
}
