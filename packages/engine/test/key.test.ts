import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build, GameData } from '@toybot/types';
import { sim } from '../src';

type Ev = { f: number; from: number; key?: 'drop' | 'got'; heal?: number; tx?: number; ty?: number };
const K = GAME_DATA.rules.key!;
const FPS = 30;
const npc = (name: string): Build => NPCS.find((n) => n.name === name)!;
/** 鍵が落ちる所まで続く、長い試合（耐久の多い構成どうしを、弱い武器で） */
const slow = (mv: Build['chips']['mv']): Build => ({
  ...DEFAULT_BUILD,
  main: 'blaster',
  sub: 'none',
  device: 'none',
  chips: { mv, at: [], df: [] },
});
const keys = (E: readonly unknown[]) => (E as Ev[]).filter((e) => e.key);

/**
 * 後半の出来事「ぜんまいの鍵」（面白さの検討 R-011 の 3 番目）。
 * ねらい: 序盤で決まった試合を、もう一度わからなくする。毎試合、同じ時刻・同じ場所（運にしない）
 */
describe('ぜんまいの鍵', () => {
  it('決まった時刻に、決まった場所へ 1 回だけ落ちる（決まりがないデータでは落ちない）', () => {
    const a = slow([{ if: 'always', do: 'keep' }]),
      b = slow([{ if: 'always', do: 'strafe' }]);
    for (const st of Object.keys(GAME_DATA.stages)) {
      const r = sim(GAME_DATA, a, b, st, 3, true);
      const drops = keys(r.E).filter((e) => e.key === 'drop');
      expect([st, r.t > K.at]).toEqual([st, true]);
      expect([st, drops.length]).toEqual([st, 1]);
      // 落ちるフレームは at 秒（端数で 1 フレーム前後する）。場所はどちらの開始位置からも同じ距離（x = 300）
      expect(Math.abs(drops[0].f - K.at * FPS)).toBeLessThanOrEqual(1);
      expect(drops[0].tx).toBe(300);
      // 真ん中に障害物があるステージでは、障害物の外に落ちる
      for (const [x, y, rad] of GAME_DATA.stages[st].obs)
        expect(Math.hypot(x - drops[0].tx!, y - drops[0].ty!)).toBeGreaterThan(rad);
      expect(keys(r.E).filter((e) => e.key === 'got').length).toBeLessThanOrEqual(1);
    }
    const none: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete none.rules.key;
    expect(keys(sim(none, a, b, 'open', 3, true).E).length).toBe(0);
  });

  it('大前提: 鍵が落ちている間、負けている側は作戦に関係なく取りに行く。拾うと耐久が回復する', () => {
    let seen = 0;
    for (let seed = 1; seed <= 12 && seen < 4; seed++) {
      // どちらも「その場に留まる」作戦。それでも、負けている側は鍵へ向かう
      const r = sim(GAME_DATA, slow([{ if: 'always', do: 'hold' }]), npc('カタメ'), 'open', seed, true);
      const drop = keys(r.E).find((e) => e.key === 'drop'),
        got = keys(r.E).find((e) => e.key === 'got');
      if (!drop || !got) continue;
      seen++;
      const hp = (f: number, k: number) => (k ? r.F[f].b : r.F[f].a)[2] as number;
      const max = [r.M[0].s.hp, r.M[1].s.hp];
      // 拾った側は、落ちた時点で負けていた（耐久の割合が低かった）側
      const behind = hp(drop.f, 0) / max[0] < hp(drop.f, 1) / max[1] ? 0 : 1;
      expect(got.from).toBe(behind);
      // 落ちてから拾うまで、その側の移動の行動は「鍵を取りに行く」
      const mid = Math.floor((drop.f + got.f) / 2);
      expect((got.from ? r.F[mid].b : r.F[mid].a)[3]).toBe('grab');
      // 回復は上限の heal 倍まで（満タンは超えない）
      expect(got.heal!).toBeGreaterThan(0);
      expect(got.heal!).toBeLessThanOrEqual(Math.round(max[got.from] * K.heal));
      expect(hp(got.f, got.from)).toBeLessThanOrEqual(max[got.from]);
    }
    expect(seen).toBeGreaterThan(0);
  });

  it('勝っている側も、作戦チップ「鍵が落ちている → 鍵を取りに行く」で取りに行ける', () => {
    expect(GAME_DATA.conditions.key.g).toBe('位置');
    expect(GAME_DATA.actions.grab.role).toBe('mv');
    const greedy = slow([
      { if: 'key', do: 'grab' },
      { if: 'always', do: 'hold' },
    ]);
    let lead = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const r = sim(GAME_DATA, greedy, slow([{ if: 'always', do: 'hold' }]), 'open', seed, true);
      const drop = keys(r.E).find((e) => e.key === 'drop'),
        got = keys(r.E).find((e) => e.key === 'got');
      if (!drop || !got || got.from !== 0) continue;
      const ra = (r.F[drop.f].a[2] as number) / r.M[0].s.hp,
        rb = (r.F[drop.f].b[2] as number) / r.M[1].s.hp;
      if (ra >= rb) lead++;
    }
    // チップを持つ側が、勝っている（同じ）ときにも拾えている
    expect(lead).toBeGreaterThan(0);
  });
});
