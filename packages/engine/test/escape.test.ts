import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle, type Hand } from '../src';

function build(mv: string): Build {
  return {
    ...DEFAULT_BUILD,
    frame: 'S',
    legs: 'dash',
    main: 'blaster',
    sub: 'none',
    device: 'none',
    chips: { mv: [{ if: 'always', do: mv }], at: [], df: [] },
  };
}

// blocks 中央の柱（中心 300,300、半径 45）に S の車体が左から接している。
// 射線は通るが、相手からまっすぐ離れようとすると柱を押し続ける配置。
function run(mv: string, { hand, gap = 0 }: { hand?: Hand; gap?: number } = {}) {
  const stage = mv === 'strafe' ? 'open' : 'blocks';
  const battle = createBattle(GAME_DATA, build(mv), build('hold'), stage, 1, false);
  const [me, en] = battle.ctx.M;
  Object.assign(me, { x: 243 - gap, y: 300, head: 0, dir: 1, dirT: 100, cd: 100, scd: 100 });
  Object.assign(en, { x: me.x - 100, y: 300, cd: 100, scd: 100 });
  if (mv === 'retreat') {
    // 離れるときの横成分を含めると、ちょうど右向きになる。
    me.dir = -1;
    Object.assign(en, { x: me.x - 90, y: 345 });
  }
  if (mv === 'strafe') {
    Object.assign(me, { x: 12, y: 12, head: (-3 * Math.PI) / 4 });
    Object.assign(en, { x: 90, y: 90 });
  }
  const start = { x: me.x, y: me.y };
  const distance = () => Math.hypot(me.x - en.x, me.y - en.y);
  const initial = distance();
  let moved = 0;
  for (let i = 0; i < 60; i++) {
    const { x, y } = me;
    stepBattle(battle, hand ? [hand] : undefined);
    // ダッシュや瞬間移動で解決せず、通常走行の速度で抜ける。
    expect(Math.hypot(me.x - x, me.y - y)).toBeLessThanOrEqual(me.s.spd * battle.ctx.dt + 1e-6);
    moved = Math.max(moved, Math.hypot(me.x - start.x, me.y - start.y));
  }
  return { me, moved, gain: distance() - initial };
}

describe('作戦の自動走行で障害物や隅に詰まったとき', () => {
  it.each(['keep', 'retreat'])('%s は柱の脇へ抜けて相手との距離を広げる', (mv) => {
    const { me, gain } = run(mv);
    expect(me.act.mv).toBe(mv);
    expect(Math.abs(me.y - 300)).toBeGreaterThan(me.s.r);
    expect(gain).toBeGreaterThan(me.s.r);
  });

  it('回り込みは隅で向きだけを変え続けず、車体ごと隅を離れる', () => {
    const { me } = run('strafe');
    expect(me.act.mv).toBe('strafe');
    expect(Math.max(me.x, me.y)).toBeGreaterThan(12 + 2 * me.s.r);
  });

  it('射程維持で上の壁を右へ進んで隅に着いたら、右へ押し続けず両方の壁を離れる', () => {
    const battle = createBattle(GAME_DATA, build('keep'), build('hold'), 'open', 1, false);
    const [me, en] = battle.ctx.M;
    Object.assign(me, { x: 588, y: 49, head: 0, slideX: 1, cd: 100, scd: 100 });
    Object.assign(en, { x: 188, y: 23, cd: 100, scd: 100 });
    for (let f = 0; f < 45; f++) stepBattle(battle);
    expect(me.act.mv).toBe('keep');
    expect(me.x).toBeLessThan(588 - me.s.r);
    expect(me.y).toBeGreaterThan(49 + me.s.r);
  });

  it('射程維持で色鉛筆2本の間に入ったら、両方から離れる進路へ切り返す', () => {
    const battle = createBattle(GAME_DATA, build('keep'), build('hold'), 'corridor', 1, false);
    const [me, en] = battle.ctx.M;
    // 上の列の (355,155) と (405,155) のくぼみ。相手は左下、開いているのは真下。
    Object.assign(me, { x: 380, y: 184, head: -Math.PI / 2, dir: 1, dirT: 100, cd: 100, scd: 100 });
    Object.assign(en, { x: 270, y: 210, cd: 100, scd: 100 });
    for (let f = 0; f < 10; f++) stepBattle(battle);
    expect(me.escape?.exit?.dy).toBeGreaterThan(0.99);
    for (let f = 10; f < 45; f++) stepBattle(battle);
    expect(me.y).toBeGreaterThan(184 + me.s.r);
    expect(me.act.mv).toBe('keep');
  });

  it('柱までまだ余裕があれば、そのまままっすぐ離れる', () => {
    const { me, gain } = run('keep', { gap: 80 });
    expect(gain).toBeGreaterThan(2 * me.s.r);
    expect(me.y).toBeCloseTo(300);
  });

  it('手動で柱に向かっているときと、留まる作戦では勝手に動かない', () => {
    expect(run('keep', { hand: [1, 0] }).moved).toBeLessThan(1e-6);
    expect(run('hold').moved).toBeLessThan(1e-6);
  });

  it('色鉛筆2本のくぼみで固まっていたオトリン改が、1秒以内に車体1台分以上進む', () => {
    const npc = (name: string) => NPCS.find((b) => b.name === name)!;
    const battle = createBattle(GAME_DATA, npc('ハッカー'), npc('オトリン改'), 'corridor', 42, false);
    const me = battle.ctx.M[1];
    for (let f = 0; f <= 125; f++) stepBattle(battle);
    const { x, y } = me;
    for (let f = 0; f < 30; f++) stepBattle(battle);
    expect(Math.hypot(me.x - x, me.y - y)).toBeGreaterThan(2 * me.s.r);
  });

  it('抜け出す途中でも手動操作を始めたら、進路の保持をすぐやめる', () => {
    const battle = createBattle(GAME_DATA, build('keep'), build('hold'), 'blocks', 1, false);
    const [me, en] = battle.ctx.M;
    Object.assign(me, { x: 243, y: 300, head: 0, cd: 100 });
    Object.assign(en, { x: 143, y: 300, cd: 100 });
    for (let f = 0; f < 10; f++) stepBattle(battle);
    expect(me.escape?.exit).toBeDefined();
    stepBattle(battle, [[0, 0]]);
    expect(me.escape).toBeUndefined();
    expect(me.act.mv).toBe('hold');
  });
});
