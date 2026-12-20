import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import { createBattle, sim, type Contribution } from '../src';
import { hurt } from '../src/combat';
import { placeDevice, updateDevices } from '../src/devices';
import { updateShots } from '../src/shots';

function duel(device = 'none') {
  const { ctx } = createBattle(GAME_DATA, { ...DEFAULT_BUILD, device }, DEFAULT_BUILD, 'open', 42, true);
  const [a, b] = ctx.M;
  ctx.crit = null;
  ctx.facing = null;
  b.s.armor = 2;
  return { ctx, a, b, attack: a.contribution!, defense: b.contribution! };
}

describe('1 対 1 の作戦と装備の働き', () => {
  it('自動・手動とも各機の与ダメージの合計が一致し、記録の有無で勝敗や最終状態は変わらない', () => {
    for (const hand of [undefined, [100, 0, 100, 0, 0, 100]]) {
      const fight = (rec: boolean) => sim(GAME_DATA, DEFAULT_BUILD, NPCS[1], 'open', 37, rec, hand);
      const recorded = fight(true);
      const plain = fight(false);
      expect([recorded.win, recorded.t, recorded.ko]).toEqual([plain.win, plain.t, plain.ko]);
      for (const [i, m] of recorded.M.entries()) {
        expect(plain.M[i].contribution).toBeUndefined();
        expect({ ...m, contribution: undefined }).toEqual(plain.M[i]);
        const c: Contribution = m.contribution!;
        expect(m.dealt).toBeGreaterThan(0);
        expect(Object.values(c.dealt).reduce((a, b) => a + b, 0)).toBeCloseTo(m.dealt, 9);
        expect(c.guarded).toBe(m.blocked);
        expect(c.armored).toBe(recorded.M[1 - i].contribution!.enemyArmor);
      }
    }
    const team = sim(GAME_DATA, DEFAULT_BUILD, NPCS[1], 'open', 37, true, undefined, [NPCS[2], NPCS[3]]);
    expect(team.M.every((m) => m.contribution === undefined)).toBe(true);
  });

  it('主武器・砲撃・サブ武器・その他の与ダメージと、両側の構え・装甲を取り違えない', () => {
    const { ctx, a, b, attack, defense } = duel();
    b.guard = true;
    hurt(ctx, a, b, 20, 'main'); // 盾で12、装甲で2減る
    b.guard = false;
    hurt(ctx, a, b, 8.25, 'mortar');
    for (const kind of ['missile', 'net', 'wire', 'bomb', 'finish']) hurt(ctx, a, b, 5, kind);
    for (const kind of ['reflected', 'pin', 'quake']) hurt(ctx, a, b, 3, kind);
    expect(attack.dealt).toEqual({ main: 12.25, sub: 15, device: 0, legs: 0, other: 4.5 });
    expect(attack).toMatchObject({ enemyArmor: 18.5, enemyMainArmor: 4, guarded: 0, armored: 0, readBonus: 0 });
    expect(defense).toMatchObject({ guarded: 12, armored: 18.5, enemyArmor: 0 });
  });

  it('読みクリだけ、構えを適用した後の通常命中と比べる。装甲の下限と無視した差を含む', () => {
    const { ctx, a, b, attack, defense } = duel();
    ctx.crit = { chance: 0, mul: 1.3, kinds: ['main'], read: 1.5 };
    a.s.p.main = { ...a.s.p.main, critChance: 1 };
    b.guard = true;
    hurt(ctx, a, b, 5, 'main'); // 普通のクリティカル
    expect(attack.readBonus).toBe(0);
    a.evRead = ctx.t;
    hurt(ctx, a, b, 5, 'main'); // 構えで2まで減り、通常なら装甲で1まで減る
    expect(attack.readBonus).toBeCloseTo(2.6 - 1);
    expect(attack.dealt.main).toBeCloseTo(5.2);
    expect(attack.enemyArmor).toBe(0);
    expect(defense).toMatchObject({ guarded: 6, armored: 0 });
  });

  it.each(['mine', 'spring'])('%s を踏んだとき、回避と爆発の記録は命中に足さない', (device) => {
    const { ctx, a, b, attack } = duel(device);
    b.x = a.x;
    b.y = a.y;
    for (const dodge of [1, 0]) {
      placeDevice(ctx, a, b, 1, 0, 0);
      ctx.mines[0].arm = 0;
      b.dodgeT = dodge;
      updateDevices(ctx);
    }
    expect(ctx.E.filter((e) => e.boom)).toHaveLength(2);
    expect(attack).toMatchObject({ placed: 2, deviceHits: 1 });
    expect(attack.dealt.device).toBe(a.s.p.device.dmg - 2);
  });

  it('設置したロケット砲台の爆風は一度だけ命中に数える', () => {
    const { ctx, a, b, attack } = duel('rocketpod');
    b.x = a.x + 110;
    b.y = a.y;
    placeDevice(ctx, a, b, 1, 0, 110);
    for (let i = 0; i < 45; i++) {
      updateShots(ctx);
      updateDevices(ctx);
    }
    expect(attack).toMatchObject({ placed: 1, deviceHits: 1 });
    expect(attack.dealt.device).toBeGreaterThan(0);
    expect(attack.dealt.device).toBe(a.dealt);
  });

  it('装置を付けただけでは設置は0回。攻撃しない装置は設置だけを数える', () => {
    const { ctx, a, b, attack } = duel('decoy');
    expect(attack.placed).toBe(0);
    placeDevice(ctx, a, b, 1, 0, 100);
    expect(attack).toMatchObject({ placed: 1, deviceHits: 0, dealt: { device: 0 } });
  });

  it.each(['main', 'sub', 'device', 'legs'] as const)('火の継続ダメージを %s に戻し、命中回数に含めない', (via) => {
    const { ctx, a, b, attack, defense } = duel();
    ctx.fires.push({ o: a.i, x: b.x, y: b.y, life: 2, rad: 40, dmg: 5, via });
    b.guard = true;
    updateDevices(ctx);
    expect(attack.dealt[via]).toBe(5);
    expect(a.dealt).toBe(5);
    expect(attack.deviceHits).toBe(0);
    expect(defense).toMatchObject({ guarded: 0, armored: 0 });
  });
});
