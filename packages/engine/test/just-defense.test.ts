import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import { createBattle } from '../src';
import { hurt, spawn } from '../src/combat';
import { updateDevices } from '../src/devices';
import { tickSpecials } from '../src/quirks';
import { updateShots } from '../src/shots';
import { fireWeapons } from '../src/weapons';

// 盾の有無と当たる時機だけを比べる。方向は車体で判定し、傷の向き補正・装甲・偶発クリティカルは外す。
function duel({ main = 'rifle', rec = true, team = false, crit = false } = {}) {
  const attacker = { ...DEFAULT_BUILD, main, sub: 'sky' };
  const defender = { ...DEFAULT_BUILD, legs: 'booster' };
  const { ctx } = createBattle(GAME_DATA, attacker, defender, 'open', 42, rec, team ? [attacker, defender] : undefined);
  const [a, b] = ctx.M;
  Object.assign(a, { x: 100, y: 300, head: 0, face: 0 });
  Object.assign(b, { x: 300, y: 300, head: Math.PI, face: Math.PI });
  a.s.armor = b.s.armor = 0;
  ctx.facing = null;
  if (!crit) ctx.crit = null;
  ctx.t = 2;
  ctx.fi = 60;
  const guard = (frames: number) => {
    b.guard = true;
    b.guardT = (frames + 1) * ctx.dt;
  };
  const dodge = (frames: number) => {
    b.evDodge = ctx.t - frames * ctx.dt;
    b.dodgeT = 0.35 - frames * ctx.dt;
    b.dodgeX = b.x;
    b.dodgeY = b.y;
  };
  return { ctx, a, b, guard, dodge };
}

describe('ジャストガード', () => {
  it.each([0, 9])('構えてから %i コマの正面の溜め攻撃は、傷と押しを防ぎ、盾で防いだ量に数える', (frames) => {
    const { ctx, a, b, guard } = duel();
    guard(frames);
    hurt(ctx, a, b, 20, 'main', 30, true);
    expect(b).toMatchObject({ hp: b.s.hp, taken: 0, blocked: 20, reads: 1, kbx: 0, kby: 0 });
    expect(b.contribution!.guarded).toBe(20);
    expect(a.dealt).toBe(0);
    expect(ctx.E.filter((e) => e.read)).toMatchObject([{ from: b.i, just: 'guard' }]);
    expect(ctx.E.find((e) => e.hit)).toMatchObject({ g: true, dmg: 0 });
  });

  it.each([
    { frames: 10, tele: true },
    { frames: 0, tele: false },
  ])('0.3 秒を過ぎた盾と通常弾は普通の軽減だけ（$frames コマ・溜め $tele）', ({ frames, tele }) => {
    const { ctx, a, b, guard } = duel();
    guard(frames);
    hurt(ctx, a, b, 20, 'main', 30, tele);
    expect(b).toMatchObject({ hp: b.s.hp - 8, taken: 8, blocked: 12, reads: 0 });
    expect(b.kbx).toBeGreaterThan(0);
    expect(ctx.E.some((e) => e.read)).toBe(false);
  });

  it.each([
    { label: '盾の横の範囲外', from: [301, 400] },
    { label: '背後', from: [400, 300] },
    { label: 'くいうちバンカー', main: 'pile' },
    { label: '地雷', kind: 'mine' },
    { label: '燃える地面', kind: 'burn' },
  ] as const)('$label は構え始めでも盾が効かない', ({ main, kind = 'main', from }) => {
    const { ctx, a, b, guard } = duel({ main });
    guard(0);
    hurt(ctx, a, b, 20, kind, 0, true, false, from);
    expect(b).toMatchObject({ hp: b.s.hp - 20, blocked: 0, reads: 0 });
  });

  it.each([9, 10])('うちあげアームの打ち上げを防げるのはジャストガードの間だけ（%i コマ）', (frames) => {
    const { ctx, a, b, guard } = duel({ main: 'upper' });
    guard(frames);
    Object.assign(a, { x: b.x - 50, pendingShot: 'fire', aimX: b.x, aimY: b.y });
    ctx.r = () => 0.5; // 近接の空振りを除く
    fireWeapons(ctx);
    expect(b.launched).toBe(frames === 10);
    expect(b.reads).toBe(frames === 9 ? 1 : 0);
  });
});

describe('ジャスト回避', () => {
  it.each([9, 10])('回避の無敵中でも、溜め攻撃をかわした時点で 0.3 秒を超えると通常回避（%i コマ）', (frames) => {
    const { ctx, a, b, dodge } = duel();
    dodge(frames);
    hurt(ctx, a, b, 20, 'main', 30, true);
    expect(b.hp).toBe(b.s.hp);
    expect(b.reads).toBe(frames === 9 ? 1 : 0);
    expect(ctx.E.filter((e) => e.read).map((e) => e.just)).toEqual(frames === 9 ? ['dodge'] : []);
  });

  // 1 コマ 30 進む弾。2 コマ目に回避前の地点 (300, 300) に届く。
  function shot(team = false) {
    const { ctx, a, b, dodge } = duel({ team });
    spawn(ctx, a, b.x, b.y, a.s.p.main, 20, 'main', true, 240, 300);
    Object.assign(ctx.shots[0], { vx: 900, vy: 0, max: 150 });
    const fly = () => {
      updateShots(ctx);
      ctx.fi++;
      ctx.t += ctx.dt;
      b.dodgeT = Math.max(0, b.dodgeT - ctx.dt);
    };
    return { ctx, a, b, dodge, fly };
  }

  it.each([8, 9])('発射時や弾が消えた時ではなく、回避前の位置を弾が通る時に判定する（開始から %i コマ）', (frames) => {
    const { ctx, a, b, dodge, fly } = shot();
    dodge(frames);
    b.y += 60;
    fly();
    expect(b.reads).toBe(0);
    fly();
    expect(b.reads).toBe(frames === 8 ? 1 : 0);
    expect(ctx.shots).toHaveLength(1);
    for (let i = 0; i < 3; i++) fly();
    expect(ctx.shots).toHaveLength(0);
    expect(b.reads).toBe(frames === 8 ? 1 : 0);
    expect(a.stop!.shot).toEqual(frames === 8 ? { dodge: 1 } : { range: 1 });
  });

  it('おとり人形に止められ、回避前の位置に届かなかった弾は成功に数えない', () => {
    const { ctx, b, dodge, fly } = shot();
    dodge(1);
    b.y += 60;
    ctx.decoys.push({ o: b.i, x: 270, y: 300, life: 1 });
    fly();
    fly();
    expect(ctx.shots).toHaveLength(0);
    expect(ctx.E.some((e) => e.kind === 'decoy')).toBe(true);
    expect(b.reads).toBe(0);
  });

  it('ジャスト回避した弾には無敵が切れても二度判定せず、その先の別の機体には当たる', () => {
    const { ctx, a, b, dodge, fly } = shot(true);
    const mate = ctx.M[3];
    Object.assign(mate, { x: 360, y: 300 });
    dodge(8);
    fly();
    fly();
    expect(b.reads).toBe(1);
    b.dodgeT = 0;
    fly();
    fly();
    expect(b.hp).toBe(b.s.hp);
    expect(ctx.E.filter((e) => e.read)).toMatchObject([{ from: b.i, just: 'dodge' }]);
    expect(mate.hp).toBeLessThan(mate.s.hp);
    expect(a.stop!.shot).toEqual({ hit: 1 });
  });

  it('無敵でも網は通り、ジャスト回避にはならない', () => {
    const { ctx, b, dodge, fly } = shot();
    Object.assign(ctx.shots[0], { kind: 'net', slow: 1 });
    dodge(1);
    fly();
    fly();
    expect(b.hp).toBeLessThan(b.s.hp);
    expect(b.slowT).toBeGreaterThan(0);
    expect(b.reads).toBe(0);
  });

  it.each([false, true])('落下弾の範囲を歩いて出ただけでは加点しない（回避あり %s）', (evade) => {
    const { ctx, a, b, dodge } = duel();
    ctx.bombs.push({ x: b.x, y: b.y, o: a.i, sb: a.s.p.sub, t: ctx.dt, follow: 0 });
    if (evade) dodge(9);
    b.y += 100;
    updateDevices(ctx);
    expect(b.hp).toBe(b.s.hp);
    expect(b.reads).toBe(evade ? 1 : 0);
  });
});

it.each(['guard', 'dodge'] as const)(
  'ジャスト防御（%s）後のクリティカルと与ダメージは記録の有無で変わらない',
  (act) => {
    const fight = (rec: boolean) => {
      const { ctx, a, b, guard, dodge } = duel({ rec, crit: true });
      ctx.r = () => 0.99;
      if (act === 'guard') guard(9);
      else dodge(9);
      b.cd = b.scd = b.lungeCd = 2;
      hurt(ctx, a, b, 20, 'main', 0, true);
      expect(b.evRead).toBeUndefined();
      tickSpecials(ctx);
      expect([b.cd, b.scd, b.lungeCd]).toEqual([0, 0, 0]);
      ctx.t += ctx.dt;
      ctx.fi++;
      hurt(ctx, b, a, 20, 'main');
      const bonus = 20 * (ctx.crit!.mul - 1);
      expect(a.hp).toBeCloseTo(a.s.hp - 20 - bonus);
      if (rec) {
        expect(ctx.E.at(-1)).toMatchObject({ from: b.i, crit: true, rd: true });
        expect(b.contribution!.readBonus).toBeCloseTo(bonus);
      } else expect(ctx.E).toHaveLength(0);
      return ctx.M.map(({ hp, reads, dealt, blocked, taken }) => ({ hp, reads, dealt, blocked, taken }));
    };
    expect(fight(true)).toEqual(fight(false));
  },
);
