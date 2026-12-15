/**
 * 試合の音（ADR-180）。記録の出来事とフレームの状態の変わり目から、演出（render の fx-director・fx-machines）と
 * 同じ所で音を鳴らす。battle.ts は、進んだフレームを渡すだけ。
 *
 * - 出来事の音: cues.ts（命中の段・重ねる音・撃つ音の種類・観客）
 * - 状態の変わり目の音: 溜めの始まり（黄の光）・踏み込み・回避（線）・弱って煙を吹き始める（残り 3 割）
 * - 左右: 出来事の場所を画面に移した左右で鳴らす（中継のカメラが動いても、絵と同じ側から聞こえる）
 * - 決着: 壊れて負けたら爆発と歯車・ばねの散らばる音、場外は落ちた音（出来事のとき）だけで爆発はなし。勝ちがあれば拍手
 * - 環境音: 場と時間帯から（ambience.ts）
 */
import type { Build, FrameRecord } from '@toybot/types';
import { machineRow, readMachine, readMachines } from '@toybot/record';
import { ambienceFor } from './ambience';
import { fireSoundOf, stateCues } from './battle-cues';
import { pickCues, type Cue, type CueEvent, type FireSound } from './cues';
import { sound } from './player';

/** 命中は着弾点、光線は出発点。座標のない発射・チップ発動はそのフレームの機体・置き砲台を使う。 */
function eventPan(e: CueEvent, frames: FrameRecord[], pan: (x: number, y: number) => number): number {
  if (e.tx !== undefined && e.ty !== undefined) return pan(e.tx, e.ty);
  if (e.sx !== undefined && e.sy !== undefined) return pan(e.sx, e.sy);
  if ((!e.fire && !e.special) || e.f === undefined || e.from === undefined) return 0;
  const frame = frames[e.f];
  if (!frame) return 0;
  if (e.fire && e.kind === 'turret') {
    for (const t of frame.tu) if (Array.isArray(t) && t[2] === e.from) return pan(t[0], t[1]);
    return 0;
  }
  if (e.from < 0 || e.from >= 2 + (frame.x?.length ?? 0)) return 0;
  const { x, y } = readMachine(machineRow(frame, e.from));
  return pan(x, y);
}

export class BattleAudio {
  private fire: FireSound = () => ['fire', 1];
  private frames: FrameRecord[] = [];
  private maxHp: number[] = [0, 0];

  /** 試合を読み込んだ: 撃つ音の表を作り、場の環境音を流す */
  load(builds: readonly Build[], frames: FrameRecord[], stage: string, mood: number): void {
    this.fire = fireSoundOf(builds);
    this.frames = frames;
    const f0 = frames[0];
    this.maxHp = f0 ? readMachines(f0).map((s) => s.hp) : [0, 0];
    sound.ambience(ambienceFor(stage, mood));
  }

  /**
   * 新しく進んだフレーム（from の次から to まで）の音を鳴らす。around はその間の出来事（view.eventsAround）、
   * pan は場の座標を画面の左右（-1〜1）に移す係。fast（早送り）では大事な音だけ
   */
  listen(
    from: number,
    to: number,
    around: Iterable<{ e: unknown }>,
    fast: boolean,
    pan: (x: number, y: number) => number,
  ): void {
    const events: CueEvent[] = [];
    for (const { e } of around) events.push(e as CueEvent);
    const F = this.frames;
    const states: Cue[] = [];
    for (let f = Math.max(1, from + 1); !fast && f <= to && f < F.length; f++)
      for (let k = 0; k < this.maxHp.length; k++) {
        const now = readMachine(machineRow(F[f], k));
        for (const key of stateCues(readMachine(machineRow(F[f - 1], k)), now, this.maxHp[k])) {
          states.push({ key, pan: pan(now.x, now.y), gain: 1 });
        }
      }
    const at = (e: CueEvent) => eventPan(e, F, pan);
    for (const c of pickCues(events, fast ? 2 : 4, this.fire, at, states)) sound.play(c.key, c.pan, c.gain);
  }

  /** 決着の瞬間（再生が終わりに着いた）。ko = どちらかが倒れた、out = 場外、win = 勝った側（引き分けは -1） */
  finish(ko: boolean, out: boolean, win: number): void {
    if (ko && !out) {
      sound.play('ko');
      sound.play('scatter');
    }
    if (win === 0 || win === 1) sound.play('applause');
  }

  /** 試合の画面を離れた */
  leave(): void {
    sound.ambience(null);
  }
}
