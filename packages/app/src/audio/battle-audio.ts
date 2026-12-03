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
import { readMachine } from '@toybot/record';
import { ambienceFor } from './ambience';
import { fireSoundOf, stateCues } from './battle-cues';
import { pickCues, type CueEvent, type FireSound } from './cues';
import { sound } from './player';
import type { SoundKey } from './sounds';

export class BattleAudio {
  private fire: FireSound = () => ['fire', 1];
  private frames: FrameRecord[] = [];
  private maxHp = [0, 0];

  /** 試合を読み込んだ: 撃つ音の表を作り、場の環境音を流す */
  load(builds: readonly Build[], frames: FrameRecord[], stage: string, mood: number): void {
    this.fire = fireSoundOf(builds);
    this.frames = frames;
    const f0 = frames[0];
    this.maxHp = f0 ? [readMachine(f0.a as unknown[]).hp, readMachine(f0.b as unknown[]).hp] : [0, 0];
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
    const at = (e: CueEvent) => (e.tx === undefined || e.ty === undefined ? 0 : pan(e.tx, e.ty));
    for (const c of pickCues(events, fast ? 2 : 4, this.fire, at)) sound.play(c.key, c.pan, c.gain);
    if (fast) return;
    const F = this.frames;
    const played = new Set<SoundKey>();
    for (let f = Math.max(1, from + 1); f <= to && f < F.length; f++)
      for (const k of [0, 1] as const) {
        const side = k ? 'b' : 'a';
        const now = readMachine(F[f][side] as unknown[]);
        for (const key of stateCues(readMachine(F[f - 1][side] as unknown[]), now, this.maxHp[k])) {
          if (played.has(key)) continue;
          played.add(key);
          sound.play(key, pan(now.x, now.y));
        }
      }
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
