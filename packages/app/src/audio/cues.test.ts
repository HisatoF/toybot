import { describe, expect, it } from 'vitest';
import { cueOf, pickCues } from './cues';

describe('出来事から鳴らす音', () => {
  it('大きさで命中の音を変え、盾で受けたら受けた音', () => {
    expect(cueOf({ hit: true, dmg: 8 })).toBe('hit');
    expect(cueOf({ hit: true, dmg: 25 })).toBe('hitBig');
    expect(cueOf({ hit: true, dmg: 25, g: true })).toBe('guard');
    expect(cueOf({ hit: false, kind: 'main' })).toBeNull();
  });
  it('爆発は大きさと種類で分ける（守りの装置が消した弾は受けた音）', () => {
    expect(cueOf({ hit: true, boom: true, rad: 12, dmg: 0 })).toBe('boom');
    expect(cueOf({ hit: true, boom: true, rad: 30, dmg: 0 })).toBe('boomBig');
    expect(cueOf({ hit: true, boom: true, kind: 'quake', rad: 10, dmg: 0 })).toBe('boomBig');
    expect(cueOf({ hit: true, boom: true, kind: 'chaff', rad: 5, dmg: 0 })).toBe('guard');
  });
  it('大事な順に上限まで、同じ音は1回', () => {
    const evs = [{ fire: true }, { fire: true }, { hit: true, dmg: 5 }, { read: true }, { bounceAt: true }];
    expect(pickCues(evs)).toEqual(['read', 'hit', 'fire', 'bounce']);
    expect(pickCues(evs, 2)).toEqual(['read', 'hit']);
    expect(pickCues([])).toEqual([]);
  });
});
