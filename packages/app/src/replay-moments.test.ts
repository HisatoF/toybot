import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import { createRecord } from '@toybot/record';
import { BIG_HIT, FPS } from '@toybot/render';
import type { BattleEvent, FrameRecord } from '@toybot/types';
import { recordOf } from './live-battle';
import { activeChips, replayMoments } from './replay-moments';

const mv = { if: 'always', do: 'strafe' };
const at = { if: 'near', do: 'jump' };
const df = { if: 'near', do: 'dodge' };
const a = { ...DEFAULT_BUILD, chips: { mv: [mv, mv], at: [at], df: [df] } };
const b = { ...DEFAULT_BUILD, chips: { mv: [], at: [], df: [] } };
function match(events: BattleEvent[] = []) {
  const frames = Array.from({ length: 5 * FPS }, (): FrameRecord => {
    const row = [0, 0, 100, 'strafe', null, null, 1, -1, -1, false, false];
    return { a: row, b: [...row], m: [], tu: [], bo: [], cf: [], pr: [], mg: [] };
  });
  const rec = createRecord(
    { a, b, engineVersion: 'test', seed: 1, stage: 'open' },
    { win: 1, t: 5, ko: true },
    { frames, events },
  );
  return { rec, frames, end: frames.length - 1 };
}

const hit = (f: number, dmg: number) => ({ f, dmg, from: 1, hit: true });

describe('結果から見直す場面', () => {
  it('同じコマに受けた傷を合算し、最大の 1 回と決着を時刻順に出す', () => {
    const { rec, end } = match([
      hit(FPS, BIG_HIT),
      hit(2 * FPS, 23),
      hit(2 * FPS, 19),
      { ...hit(4, 100), boom: true },
      { ...hit(7, 100), from: 0 },
      { ...hit(3, 100), hit: false },
      hit(-1, 100),
      hit(5 * FPS, 100),
    ]);
    expect(replayMoments(rec)).toEqual([
      { kind: 'hit', frame: 2 * FPS, seconds: 2, damage: 42 },
      { kind: 'finish', frame: end, seconds: 5 },
    ]);
    expect(replayMoments(rec, 1)[0]).toMatchObject({ kind: 'hit', frame: 7, damage: 100 });
  });

  it('決着直前の大被弾と重なる回避を同じ場面にまとめ、古い記録にも対応する', () => {
    const { rec, frames, end } = match([hit(5 * FPS - 3, 80)]);
    frames[end - 10].a[5] = 'dodge';
    expect(replayMoments(rec)).toEqual([{ kind: 'finish', frame: end, seconds: 5, damage: 80 }]);
    expect(replayMoments({ ...rec, frames: undefined })).toEqual([]);
    expect(replayMoments({ ...rec, frames: [] })).toEqual([]);
    expect(replayMoments({ ...rec, events: undefined })).toEqual([{ kind: 'finish', frame: end, seconds: 5 }]);
  });

  it('読み勝ちや実際にかわした場面の開始を優先し、小さな被弾や空振りは選ばない', () => {
    const { rec, frames } = match([
      hit(26, BIG_HIT - 1),
      { from: 1, hit: false, f: 1, kind: 'main' },
      { from: 1, hit: false, f: 63, sx: 0, sy: 0 },
    ]);
    for (const f of [0, 1, 60, 61, 62, 63]) frames[f].a[10] = true;
    expect(replayMoments(rec).map((m) => m.kind)).toEqual(['dodge', 'finish']);
    expect(replayMoments(rec)[0]).toEqual({ kind: 'dodge', frame: 60, seconds: 2 });
    expect(replayMoments({ ...rec, events: [{ f: 63, from: 0, read: true }] })[0].frame).toBe(60);
    expect(replayMoments({ ...rec, events: [hit(61, BIG_HIT)] })[0].frame).toBe(0);
    expect(replayMoments(rec, 1).map((m) => m.kind)).toEqual(['finish']);
  });

  it('チーム戦では相棒の被弾を区別する', () => {
    const { rec } = match([
      { ...hit(12, 90), to: 2 },
      { ...hit(44, 50), from: 3, to: 0 },
    ]);
    rec.input.mates = [a, b];
    expect(replayMoments(rec)[0]).toMatchObject({ kind: 'hit', frame: 44, damage: 50 });
  });
});

describe('そのコマで選ばれたチップ', () => {
  it('重複する札も記録の番号で区別し、手動移動や、効果だけが残る行動を含めない', () => {
    const { rec, frames } = match();
    frames[8].a[7] = 0;
    frames[8].a[8] = 0;
    expect(activeChips(rec, 8.9)).toEqual([
      { role: 'mv', n: 1, ...mv },
      { role: 'at', n: 0, ...at },
      { role: 'df', n: 0, ...df },
    ]);
    frames[9].a[6] = -1;
    frames[9].a[4] = 'focus';
    expect(activeChips(rec, 9)).toEqual([]);
    expect(activeChips(rec, 8)[0].n).toBe(1);
  });

  it('伏せられた作戦、範囲外の番号、フレームがない時点は札を作らない', () => {
    const { rec, frames, end } = match();
    frames[0].a[6] = 42;
    expect(activeChips(rec, 0)).toEqual([]);
    expect(activeChips(rec, 1, 1)).toEqual([]);
    expect(activeChips(rec, -1)).toEqual([]);
    expect(activeChips(rec, end + 1)).toEqual([]);
    expect(activeChips({ ...rec, frames: undefined }, 0)).toEqual([]);
  });

  it('ピョンタ改の実際の対戦記録から、回避を始めたコマと防御の札を引ける', () => {
    const npc = (name: string) => NPCS.find((x) => x.name === name)!;
    const setup = { a: npc('ピョンタ改'), b: npc('ドッカン改'), stage: 'corridor', seed: 23762 };
    const { rec } = recordOf(sim(GAME_DATA, setup.a, setup.b, setup.stage, setup.seed, true), setup);
    const moment = replayMoments(rec).find((m) => m.kind === 'dodge')!;
    expect(rec.frames![moment.frame].a[10]).toBe(true);
    expect(rec.frames![moment.frame - 1]?.a[10]).not.toBe(true);
    expect(activeChips(rec, moment.frame)).toContainEqual({ role: 'df', n: 0, ...setup.a.chips.df[0] });
  });
});
