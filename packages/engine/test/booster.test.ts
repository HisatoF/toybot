import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle, type Hand } from '../src';

const pyon = NPCS.find((b) => b.name === 'ピョンタ')!;
const idle: Build = { ...DEFAULT_BUILD, chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] } };

function setup(build = pyon) {
  const battle = createBattle(GAME_DATA, build, idle, 'open', 4, true);
  const [me, enemy] = battle.ctx.M;
  me.x = me.y = enemy.y = 300;
  enemy.x = 410;
  me.head = 0;
  return { battle, me };
}

describe('ブースターの回避ダッシュ（ADR-261）', () => {
  // 障害物も押しもない場で、目標方向だけでなく実際の変位を最後のコマまで調べる。
  function dash(hand: Hand | null) {
    const { battle, me } = setup();
    for (let i = 0; i < 11; i++) {
      const { x, y, head } = me;
      stepBattle(battle, hand ? [hand] : undefined);
      const dx = me.x - x,
        dy = me.y - y,
        c = Math.cos(me.head!),
        s = Math.sin(me.head!);
      expect(dx * s - dy * c).toBeCloseTo(0, 8);
      expect(dx * c + dy * s).toBeGreaterThanOrEqual(0);
      expect(Math.cos(me.head! - head!)).toBeGreaterThan(0.9);
      if (hand) expect(dx * hand[0] + dy * hand[1]).toBeGreaterThanOrEqual(-1e-8);
      if (i === 0) expect(me.dodgeT).toBeGreaterThan(0);
    }
    expect(me.dodgeT).toBeLessThanOrEqual(0);
    expect(Math.hypot(me.vx, me.vy)).toBeCloseTo(3 * me.s.spd, 6);
    return me;
  }

  it('ピョンタは敵が近いと「距離をとる」と同時に回避し、相手の横を向いて走り抜ける', () => {
    const me = dash(null);
    expect(me.act.mv).toBe('retreat');
    expect(Math.abs(me.y - 300)).toBeGreaterThan(100);
    expect(Math.cos(me.head!)).toBeCloseTo(0, 6);
  });

  it('回避を終えた次の判断では、離れていれば回り込み、まだ近ければ離脱を続ける', () => {
    for (const near of [false, true]) {
      const { battle, me } = setup();
      do stepBattle(battle);
      while (me.dodgeT > 0);
      expect(me.act.mv).toBe('retreat');
      if (near) Object.assign(battle.ctx.M[1], { x: me.x + 90, y: me.y });
      stepBattle(battle);
      expect(me.nearOn).toBe(near);
      expect(me.act.mv).toBe(near ? 'retreat' : 'strafe');
      expect(me.fired.mv[0]).toBe(1);
    }
  });

  it('回避直後も手動の向きを優先し、手を離したら現在の間合いで作戦に戻る', () => {
    const { battle, me } = setup();
    do stepBattle(battle);
    while (me.dodgeT > 0);
    stepBattle(battle, [[0, 0]]);
    expect(me.act.mv).toBe('hold');
    stepBattle(battle);
    expect(me.act.mv).toBe('strafe');
  });

  it('回り込みから自動回避に移るとき、走らない「距離をとる」を一瞬だけ発動しない', () => {
    const { battle, me } = setup();
    const en = battle.ctx.M[1];
    // 発射前の溜めが重ならないよう、移動と回避だけを検査する。
    me.cd = en.cd = me.scd = en.scd = 10;
    en.x = 550;
    for (let i = 0; i < 16; i++) stepBattle(battle);
    expect(me.act.mv).toBe('strafe');
    Object.assign(en, { x: me.x + 100, y: me.y });
    stepBattle(battle);
    expect(me.dodgeT).toBeGreaterThan(0);
    while (me.dodgeT > 0) {
      expect(me.act.mv).toBe('strafe');
      stepBattle(battle);
    }
    expect(me.fired.mv[0]).toBe(0);
    // 近いままなら、初めて実行できるコマで離脱に切り替わる。
    Object.assign(en, { x: me.x + 75, y: me.y });
    stepBattle(battle);
    expect(me.act.mv).toBe('retreat');
    expect(me.fired.mv[0]).toBe(1);
  });

  it('自動回避では柵に向かう側を避け、手動回避の入力は書き換えない', () => {
    for (const manual of [false, true]) {
      const { battle, me } = setup();
      Object.assign(me, { y: me.s.r, dir: -1 });
      battle.ctx.M[1].y = me.y;
      const y = me.y;
      do stepBattle(battle, manual ? [[0, -1]] : undefined);
      while (me.dodgeT > 0);
      expect(me.dy).toBe(manual ? -1 : 1);
      if (manual) expect(me.y).toBeCloseTo(y);
      else expect(me.y - y).toBeGreaterThan(100);
    }
  });

  it('色鉛筆の脇でピョンタ改が噴射したまま止まらず、開いている側へ抜ける', () => {
    const npc = (name: string) => NPCS.find((b) => b.name === name)!;
    const battle = createBattle(GAME_DATA, npc('ピョンタ改'), npc('ドッカン改'), 'corridor', 23762, false);
    const me = battle.ctx.M[0];
    for (let f = 0; f < 470; f++) stepBattle(battle);
    const { x, y } = me;
    stepBattle(battle);
    expect(me.dodgeT).toBeGreaterThan(0);
    while (me.dodgeT > 0) stepBattle(battle);
    expect(Math.hypot(me.x - x, me.y - y)).toBeGreaterThan(2 * me.s.r);
  });

  it('手動では左右・斜め・真後ろの入力方向に旋回し、逆方向へ飛び出さない', () => {
    for (const hand of [
      [0, -1],
      [0, 1],
      [-0.6, 0.8],
      [-1, 0],
    ] as const) {
      const me = dash(hand);
      expect(Math.cos(me.head!)).toBeCloseTo(hand[0], 6);
      expect(Math.sin(me.head!)).toBeCloseTo(hand[1], 6);
    }
  });

  it('テレポは回避旋回せず相手の背後へ移る', () => {
    const { battle, me } = setup({ ...pyon, legs: 'blink' });
    stepBattle(battle, [[0, 1]]);
    expect(me.dodgeT).toBeGreaterThan(0);
    expect(me.x).toBeGreaterThan(410);
    expect(me.head).toBe(0);
    expect(Math.hypot(me.vx, me.vy)).toBe(0);
  });
});
