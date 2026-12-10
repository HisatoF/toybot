import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { sim } from '../src';

type Ev = { from: number; hit?: boolean; kind?: string };
const npc = (name: string): Build => NPCS.find((n) => n.name === name)!;
const kinds = (E: readonly unknown[], kind: string) => (E as Ev[]).filter((e) => e.hit && e.kind === kind).length;

/**
 * 置く装置（ADR-212）: 装備しただけでは置かれず、攻撃チップ「設置物を置く」が要る。
 * おとり人形は射撃の弾を止める（追尾・タレットの狙い替えも同じ経路）。
 */
describe('置く装置と設置チップ', () => {
  const foe = npc('ピョンタ');
  const withChip: Build = {
    ...DEFAULT_BUILD,
    device: 'decoy',
    chips: { ...DEFAULT_BUILD.chips, at: [{ if: 'always', do: 'place' }] },
  };
  const noChip: Build = { ...withChip, chips: { ...DEFAULT_BUILD.chips, at: [] } };

  it('設置チップがなければ、おとりは置かれず弾も止まらない', () => {
    let stopped = 0;
    for (let seed = 1; seed <= 4; seed++) stopped += kinds(sim(GAME_DATA, noChip, foe, 'open', seed, true).E, 'decoy');
    expect(stopped).toBe(0);
  });

  it('設置チップがあれば、おとりが相手の弾を止める', () => {
    let stopped = 0;
    for (let seed = 1; seed <= 8; seed++)
      stopped += kinds(sim(GAME_DATA, withChip, foe, 'open', seed, true).E, 'decoy');
    expect(stopped).toBeGreaterThan(0);
  });

  it('装置9種すべて、行動 place の要るパーツとして説明に載っている', () => {
    const devices = Object.values(GAME_DATA.parts.device).filter((p) => p.act === 'place');
    expect(devices.length).toBe(9);
    for (const p of devices) expect(p.d).toContain('設置物を置く');
    for (const name of [
      '地雷',
      'ばね床',
      '磁石ブイ',
      'チャフ',
      'タレット',
      'ロケット砲台',
      'おとり人形',
      'ぬかるみパッド',
    ])
      expect(GAME_DATA.actions.place.need).toContain(name);
  });
});
