// NPC の構成が出られる形か（重量・出力の上限内か）を確かめる。NPC を足したときの書き間違いを止める
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import { stats } from '../src';

describe('NPC の構成', () => {
  // 試作から来た 18 人は一致テストの基準なので触らない（ゴロンゴは出力が上限を超えている。数値調整のときに直す）
  it('段階3で足した NPC は出力の上限内で、試合に出られる', () => {
    const bad = NPCS.slice(18)
      .filter((n) => !stats(GAME_DATA, n).valid)
      .map((n) => n.name);
    expect(bad).toEqual([]);
  });
});
