import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { Build, GameData } from '@toybot/types';
import { createBattle, sim, stats } from '../src';
import { hurt } from '../src/combat';

type Hit = { f: number; from: number; hit?: boolean; dmg?: number; kind?: string; crit?: boolean; g?: boolean };
const clone = (): GameData => JSON.parse(JSON.stringify(GAME_DATA));
function fixedChance(chance: number) {
  const data = clone();
  for (const parts of [data.parts.main, data.parts.sub])
    for (const p of Object.values(parts)) if (p.critChance !== undefined) p.critChance = chance;
  return data;
}
const npc = (name: string): Build => NPCS.find((n) => n.name === name)!;
/** 最初に傷が入った命中 */
const firstHit = (E: readonly unknown[]): Hit => (E as Hit[]).find((e) => e.hit && (e.dmg ?? 0) > 0)!;

/**
 * 装甲（固定値）とクリティカル。
 * hisato:「クリティカルも実装したい。(ダメージ1.3倍、ダメージ減衰を無効にするとか)」
 *        「マシンサイズごとの特徴は、HPの多さではなくて装甲の厚さ(ダメージ減衰)を強めるとか」「装甲は固定値にしてはどうか？」
 */
describe('装甲（固定値）', () => {
  // 撃つ側は1発が小さい武器（ポップブラスター）、受ける側は M
  const a = npc('カタメ'),
    b: Build = { ...npc('カタメ'), defense: 'none', chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] } };

  it('大きさの装甲とパーツの装甲を足す（S は装甲なし、L が一番厚い）', () => {
    const F = GAME_DATA.frames;
    expect(F.S.armor ?? 0).toBe(0);
    expect(F.L.armor!).toBeGreaterThan(F.M.armor!);
    const plate = GAME_DATA.parts.defense.armor.armor!;
    expect(plate).toBeGreaterThan(0);
    expect(stats(GAME_DATA, { ...b, frame: 'L', defense: 'armor' }).armor).toBe(F.L.armor! + plate);
    expect(stats(GAME_DATA, { ...b, frame: 'S' }).armor).toBe(0);
  });

  it('1発ごとに固定値を引く。引いても元の傷の armorMin 倍は通る', () => {
    const base = clone();
    delete base.rules.crit;
    for (const k of ['S', 'M', 'L'] as const) base.frames[k].armor = 0;
    const d0 = firstHit(sim(base, a, b, 'open', 5, true).E);
    for (const [armor, min] of [
      [2, 0],
      [3, 0.5],
      [50, 0.5],
    ]) {
      const d = clone();
      delete d.rules.crit;
      d.frames.M.armor = armor;
      d.rules.armorMin = min;
      const h = firstHit(sim(d, a, b, 'open', 5, true).E);
      // 最初の命中までは同じ試合（装甲は傷の大きさだけを変える）
      expect([h.f, h.kind]).toEqual([d0.f, d0.kind]);
      const want = Math.max(d0.dmg! * min, d0.dmg! - armor);
      expect(Math.abs(h.dmg! - want)).toBeLessThanOrEqual(1);
    }
  });
});

describe('クリティカル', () => {
  const a = npc('カタメ'),
    b: Build = { ...npc('カタメ'), defense: 'none', chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] } };

  it('必ず出るようにすると、最初の命中は傷が mul 倍になり、装甲を無視する', () => {
    const plain = fixedChance(0);
    for (const k of ['S', 'M', 'L'] as const) plain.frames[k].armor = 0;
    const d0 = firstHit(sim(plain, a, b, 'open', 5, true).E);
    expect(d0.crit).toBeUndefined();

    const always = fixedChance(1);
    always.frames.M.armor = 50;
    const h = firstHit(sim(always, a, b, 'open', 5, true).E);
    expect([h.f, h.kind, h.crit]).toEqual([d0.f, d0.kind, true]);
    expect(Math.abs(h.dmg! - d0.dmg! * always.rules.crit!.mul)).toBeLessThanOrEqual(1);
  });

  it('自分で撃った・殴った命中だけに出る（地雷・砲台・着地の衝撃・はね返した弾には出ない）', () => {
    const always = fixedChance(1);
    const kinds = new Set(always.rules.crit!.kinds);
    let other = 0;
    for (let i = 0; i < NPCS.length; i += 2) {
      const r = sim(always, NPCS[i], NPCS[(i + 7) % NPCS.length], 'open', 11 + i, true);
      for (const e of r.E as Hit[]) {
        if (!e.hit || !(e.dmg! > 0)) continue;
        if (kinds.has(e.kind!)) expect([e.kind, e.crit]).toEqual([e.kind, true]);
        else {
          other++;
          expect([e.kind, e.crit]).toEqual([e.kind, undefined]);
        }
      }
    }
    expect(other).toBeGreaterThan(10);
  });

  it('武器に設定した率のあたりで出る（ジャスト防御の見返りを除く）', () => {
    const rate = 0.17;
    const D = fixedChance(rate);
    delete D.rules.crit!.read;
    const C = D.rules.crit!;
    let n = 0,
      c = 0;
    for (let i = 0; i < NPCS.length; i += 3) {
      const r = sim(D, NPCS[i], NPCS[(i + 5) % NPCS.length], 'open', 100 + i, true);
      for (const e of r.E as Hit[])
        if (e.hit && e.dmg! > 0 && C.kinds.includes(e.kind!)) {
          n++;
          if (e.crit) c++;
        }
    }
    expect(n).toBeGreaterThan(300);
    expect(c / n).toBeGreaterThan(rate * 0.7);
    expect(c / n).toBeLessThan(rate * 1.3);
  });

  it.each([0, 1])('主武器の率が %i のときもサブ武器と独立し、倍率は共通', (rate) => {
    const data = clone();
    data.parts.main.mortar.critChance = rate;
    data.parts.sub.missile.critChance = 1 - rate;
    const { ctx } = createBattle(data, { ...a, main: 'mortar', sub: 'missile' }, b, 'open', 3, true);
    ctx.facing = null;
    const [src, tgt] = ctx.M;
    tgt.s.armor = 0;
    for (const kind of ['main', 'mortar', 'missile', 'bomb', 'wire', 'finish']) {
      hurt(ctx, src, tgt, 10, kind);
      const expected = (kind === 'main' || kind === 'mortar' ? rate : 1 - rate) === 1;
      const hit = ctx.E.at(-1)!;
      expect(!!hit.crit, kind).toBe(expected);
      expect(hit.dmg, kind).toBe(expected ? 10 * data.rules.crit!.mul : 10);
    }
    src.evRead = ctx.t;
    for (const kind of ['main', 'missile']) {
      hurt(ctx, src, tgt, 10, kind);
      expect(ctx.E.at(-1)).toMatchObject({ crit: true, rd: true, dmg: 10 * data.rules.crit!.mul });
    }
  });

  it('読み勝ちの見返り: 読み勝ちから rules.crit.read 秒のあいだ、読み勝った側の命中は必ずクリティカルになる', () => {
    const sec = GAME_DATA.rules.crit!.read!;
    expect(sec).toBeGreaterThan(0);
    const kinds = GAME_DATA.rules.crit!.kinds;
    type Read = { f: number; from: number; read?: boolean };
    let sure = 0;
    for (let i = 0; i < NPCS.length; i += 2) {
      const r = sim(GAME_DATA, NPCS[i], NPCS[(i + 9) % NPCS.length], 'open', 300 + i, true);
      const reads = (r.E as Read[]).filter((e) => e.read);
      for (const e of r.E as (Hit & { rd?: boolean })[]) {
        if (!e.hit || !(e.dmg! > 0) || !kinds.includes(e.kind!)) continue;
        // 読み勝ちは、そのフレームの終わりに覚える。次のフレームから sec 秒のあいだの命中が対象（境目の1フレームは端数で外れるので見ない）
        const after = reads.some((x) => x.from === e.from && e.f > x.f && e.f < x.f + Math.floor(sec * 30));
        if (after) {
          sure++;
          expect([e.f, e.crit]).toEqual([e.f, true]);
        }
        // 見返りの印（rd）が付くのは、読み勝ちのあとの命中だけ
        if (e.rd)
          expect(reads.some((x) => x.from === e.from && e.f > x.f && e.f <= x.f + Math.ceil(sec * 30) + 1)).toBe(true);
      }
    }
    expect(sure).toBeGreaterThan(5);
    // 見返りを外すと、読み勝ちのあとでも必ずとは限らない（印も付かない）
    const off = clone();
    delete off.rules.crit!.read;
    const r = sim(off, NPCS[0], NPCS[9], 'open', 300, true);
    expect((r.E as { rd?: boolean }[]).some((e) => e.rd)).toBe(false);
  });

  it('クリティカルの決まりがないデータでは出ない（乱数も引かない）', () => {
    const none = clone();
    delete none.rules.crit;
    const r = sim(none, a, b, 'open', 5, true);
    expect((r.E as Hit[]).some((e) => e.crit)).toBe(false);
  });
});
