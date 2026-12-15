import { describe, expect, it } from 'vitest';
import { cheerOf, cuesOf, pickCues } from './cues';

const keys = (e: Parameters<typeof cuesOf>[0]) => cuesOf(e).map(([k]) => k);

describe('出来事から鳴らす音', () => {
  it('命中は傷の大きさで4段に分け、同じ段の中でも大きいほど大きく鳴らす', () => {
    expect(keys({ hit: true, dmg: 8 })).toEqual(['hit']);
    expect(keys({ hit: true, dmg: 25 })).toEqual(['cheer', 'hitBig']);
    expect(keys({ hit: true, dmg: 40 })).toEqual(['cheer', 'hitHuge']);
    expect(keys({ hit: true, dmg: 25, g: true })).toEqual(['cheer', 'guard']);
    expect(keys({ hit: false, kind: 'main' })).toEqual([]);
    const small = cuesOf({ hit: true, dmg: 3 })[0][1],
      mid = cuesOf({ hit: true, dmg: 15 })[0][1];
    expect(small).toBeLessThan(mid);
  });
  it('装甲で弾かれた打音は段を保って弱め、盾が受けたときは盾の音を保つ', () => {
    for (const dmg of [5, 25, 40]) {
      const hit = { hit: true, dmg };
      const [key, gain] = cuesOf(hit).at(-1)!;
      expect(cuesOf({ ...hit, ar: true }).at(-1)).toEqual([key, gain * 0.7]);
      expect(cuesOf({ ...hit, g: true, ar: true })).toEqual(cuesOf({ ...hit, g: true }));
    }
  });
  it('演出が絵を重ねる当たり（クリティカル・背後・壁ばさみ・はね返し）は、音も重ねる', () => {
    expect(keys({ hit: true, dmg: 12, crit: true })).toEqual(['hit', 'crit']);
    expect(keys({ hit: true, dmg: 12, fc: 2 })).toEqual(['hit', 'flank']);
    expect(cuesOf({ hit: true, dmg: 12, fc: 1 })[1]).toEqual(['flank', 0.6]);
    expect(keys({ hit: true, dmg: 12, kind: 'pin' })).toEqual(['hit', 'pin']);
    expect(keys({ hit: true, dmg: 6, kind: 'reflected' })).toEqual(['hit', 'ricochet']);
  });
  it('爆発は大きさと種類で分ける（守りの装置が消した弾は受けた音、ばね床ははねる音）', () => {
    expect(keys({ hit: true, boom: true, rad: 12, dmg: 0 })).toEqual(['boom']);
    expect(keys({ hit: true, boom: true, rad: 30, dmg: 0 })).toEqual(['cheer', 'boomBig']);
    expect(keys({ hit: true, boom: true, kind: 'quake', rad: 10, dmg: 0 })).toEqual(['boomBig']);
    expect(keys({ hit: true, boom: true, kind: 'chaff', rad: 5, dmg: 0 })).toEqual(['intercept']);
    expect(keys({ kind: 'chaff' })).toEqual([]);
    expect(keys({ hit: true, boom: true, kind: 'spring', rad: 5, dmg: 0 })).toEqual(['boing']);
  });
  it('盾で防ぎきった音、守りの装置、壁と小物で止まった音、跳弾を分ける', () => {
    const device = { hit: true, boom: true, kind: 'absorb', dmg: 0 };
    const shield = { hit: true, g: true, dmg: 0 };
    expect(keys(shield)).toEqual(['guard']);
    expect(keys({ ...shield, g: false, ar: true })).toEqual([]);
    for (const kind of ['absorb', 'decoy', 'reflect']) expect(keys({ ...device, kind })).toEqual(['intercept']);
    expect(pickCues([device, shield]).map((c) => c.key)).toEqual(['guard']);
    expect(pickCues([device, { read: true }]).map((c) => c.key)).toEqual(['read', 'cheer']);
    expect(keys({ blockedAt: 'wall' })).toEqual(['tap']);
    expect(keys({ blockedAt: 'obstacle' })).toEqual(['tap']);
    expect(keys({ bounceAt: true })).toEqual(['bounce']);
  });
  it('小さな音は隙間に一つ。命中・防御・爆発・障害物の破壊と重ねない', () => {
    const roll = { key: 'wheels', gain: 0.75, pan: 0.2, rate: 1.1 } as const;
    const bump = { key: 'bump', gain: 0.5, pan: -0.2 } as const;
    const tap = { blockedAt: 'wall' } as const;
    const mixed = (events: Parameters<typeof pickCues>[0]) => pickCues(events, 4, undefined, undefined, [roll, bump]);
    expect(mixed([tap])).toEqual([bump]);
    expect(mixed([tap, { hit: true, dmg: 3 }]).map((c) => c.key)).toEqual(['hit']);
    expect(mixed([{ hit: true, g: true }]).map((c) => c.key)).toEqual(['guard']);
    expect(mixed([{ boom: true }]).map((c) => c.key)).toEqual(['boom']);
    expect(mixed([{ brk: 0 }]).map((c) => c.key)).toEqual(['scatter']);
    expect(pickCues([], 4, undefined, undefined, [roll])).toEqual([roll]);
  });
  it('癖パーツ・特殊チップ・撃ち返し・場外はそれぞれの音', () => {
    expect(keys({ blink: true })).toEqual(['quirk']);
    expect(keys({ swap: true })).toEqual(['swap']);
    expect(keys({ hack: true })).toEqual(['hack']);
    expect(keys({ counter: true })).toEqual(['counter']);
    expect(keys({ out: true })).toEqual(['fall']);
    expect(keys({ special: 'x', quiet: true })).toEqual([]);
    expect(cuesOf({ special: 'x', sub: true })[0][1]).toBe(0.6);
    expect(keys({ spEnd: 'x' })).toEqual([]);
  });
  it('撃つ音は渡された係（組の武器）で決める', () => {
    expect(cuesOf({ fire: true, from: 0, kind: 'sub' }, () => ['fireRocket', 1])).toEqual([['fireRocket', 1]]);
    expect(keys({ fire: true })).toEqual(['fire']);
  });
  it('観客は演出と同じ山場で沸く', () => {
    expect(cheerOf({ finish: true })).toBe(1);
    expect(cheerOf({ read: true })).toBe(0.8);
    expect(cheerOf({ hit: true, dmg: 5 })).toBe(0);
  });
  it('大事な順に上限まで、同じ音は1回（いちばん大きいときの大きさと左右）', () => {
    const evs = [
      { fire: true },
      { fire: true },
      { hit: true, dmg: 5, tx: 0, ty: 0 },
      { hit: true, dmg: 15, tx: 600, ty: 0 },
      { bounceAt: true },
    ];
    const pan = (e: { tx?: number }) => ((e.tx ?? 300) - 300) / 300;
    const got = pickCues(evs, 4, undefined, pan);
    expect(got.map((c) => c.key)).toEqual(['hit', 'fire', 'bounce']);
    expect(got[0].pan).toBe(1);
    expect(pickCues([{ read: true }, ...evs], 2).map((c) => c.key)).toEqual(['read', 'hit']);
    expect(pickCues([])).toEqual([]);
  });
  it('姿勢・スローと同じ境目で音を替える。無傷や爆心を重い一撃にしない', () => {
    const hits = [0, 1, 19, 20, 34, 35].map((dmg) => keys({ hit: true, dmg }).at(-1));
    expect(hits).toEqual([undefined, 'hit', 'hit', 'hitBig', 'hitBig', 'hitHuge']);
    expect(keys({ hit: true, dmg: 40, g: true })).toEqual(['cheer', 'guard']);
    expect(keys({ hit: true, dmg: 40, boom: true, rad: 40 })).toEqual(['cheer', 'boomBig']);
    expect(cheerOf({ hit: true, dmg: 40, g: true })).toBeLessThan(cheerOf({ hit: true, dmg: 40 }));
  });
  it('複数の命中が重なると最大の打音を残し、装甲の音は一つ、爆風は一歩奥で鳴らす', () => {
    const boom = { hit: true, boom: true, rad: 40 };
    const got = pickCues([
      { hit: true, dmg: 19 },
      { hit: true, dmg: 30 },
      { hit: true, dmg: 45, crit: true, fc: 2, kind: 'pin' },
      boom,
    ]);
    expect(got.map((c) => c.key)).toEqual(['hitHuge', 'boomBig', 'crit', 'cheer']);
    expect(got[1].gain).toBeLessThan(pickCues([boom])[0].gain);
    expect(got[2].gain).toBeLessThan(got[0].gain);
    expect(pickCues([{ brk: 0 }])[0].key).toBe('scatter');
  });
});
