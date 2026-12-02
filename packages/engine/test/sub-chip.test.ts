import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { sim, stats } from '../src';

type Fire = { f: number; from: number; fire?: boolean; kind?: string };
const npc = (name: string): Build => NPCS.find((n) => n.name === name)!;
/** サブ武器（スーパーボール）を撃ったフレーム */
const subFires = (E: readonly unknown[]) => (E as Fire[]).filter((e) => e.fire && e.from === 0 && e.kind === 'missile');
/** 終盤に場が縮むときの柵の寄り（ADR-167。エンジンと同じ式） */
const edgeAt = (f: number) => {
  const S = GAME_DATA.stages.open.shrink,
    t = f / 30;
  return S && t >= S.t ? S.inset * Math.min(1, (t - S.t) / S.ramp) : 0;
};
/** そのフレームに、相手（B）が壁から 60 以内にいたか（条件「敵が壁際」と同じ境目に、判定の1フレームのずれぶんの余裕） */
const foeAtWall = (F: readonly { b: unknown[] }[], f: number) =>
  [f - 1, f].some((k) => {
    const m = F[Math.max(0, k)].b,
      x = m[0] as number,
      y = m[1] as number,
      e = edgeAt(Math.max(0, k));
    return Math.min(x, y, 600 - x, 600 - y) - e < 60 + 6;
  });

/**
 * サブ武器の使いどころを作戦で決める（行動 sub）。
 * ねらい: 連携や場外を「狙って」組めるようにする（面白さの検討 R-011 の 2 番目）
 */
describe('サブ武器を撃つ時を作戦で決める', () => {
  const auto: Build = { ...DEFAULT_BUILD, sub: 'superball', device: 'none' };
  const held: Build = { ...auto, chips: { ...auto.chips, at: [{ if: 'ewall', do: 'sub' }] } };
  const foe = npc('ピョンタ');

  it('サブ武器を持っていれば、行動「サブ武器を撃つ」が使える（なし・締めの一発のように自動で撃たない物では使えない）', () => {
    expect(stats(GAME_DATA, auto).acts).toContain('sub');
    expect(stats(GAME_DATA, { ...auto, sub: 'none' }).acts).not.toContain('sub');
    expect(stats(GAME_DATA, { ...auto, sub: 'shime' }).acts).not.toContain('sub');
    expect(GAME_DATA.actions.sub.role).toBe('at');
  });

  it('チップを入れなければ、今までどおり射程に入ると自動で撃つ（相手が壁際でなくても撃つ）', () => {
    let away = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const r = sim(GAME_DATA, auto, foe, 'open', seed, true);
      for (const e of subFires(r.E)) if (!foeAtWall(r.F, e.f)) away++;
    }
    expect(away).toBeGreaterThan(3);
  });

  it('「敵が壁際 → サブ武器を撃つ」を入れると、相手が壁際のときだけ撃つ', () => {
    let fired = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const r = sim(GAME_DATA, held, foe, 'open', seed, true);
      for (const e of subFires(r.E)) {
        fired++;
        expect([seed, e.f, foeAtWall(r.F, e.f)]).toEqual([seed, e.f, true]);
      }
    }
    expect(fired).toBeGreaterThan(3);
  });

  it('ため撃ち: 撃てるのに待った分だけ、次の一発が強くなる（待たずに撃てば今までと同じ強さ）', () => {
    const CH = GAME_DATA.rules.subCharge!;
    type Ev = { f: number; from: number; charged?: number; hit?: boolean; dmg?: number; kind?: string };
    let big = 0;
    for (let seed = 1; seed <= 8; seed++) {
      const r = sim(GAME_DATA, held, foe, 'open', seed, true);
      for (const e of r.E as Ev[]) {
        if (e.charged === undefined) continue;
        // 倍率は 1.5 倍以上のときだけ出来事に残り、上限（1 + max）を超えない
        expect(e.charged).toBeGreaterThanOrEqual(1.5);
        expect(e.charged).toBeLessThanOrEqual(1 + CH.max + 1e-9);
        big++;
      }
    }
    expect(big).toBeGreaterThan(0);
    // 自動で撃つ構成（チップなし）には付かない
    const r = sim(GAME_DATA, auto, foe, 'open', 3, true);
    expect((r.E as Ev[]).some((e) => e.charged !== undefined)).toBe(false);
  });
});
