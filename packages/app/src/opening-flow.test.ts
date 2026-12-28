import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { sim } from '@toybot/engine';
import { OPENING_NOTCHES } from '@toybot/render';
import { FIRST_SEED, OpeningFlow, PHASE_TIME, firstBuildFor, type OpeningCue, type Plan } from './opening-flow';

const DT = 1 / 60;
/** n 秒進めて、起きたきっかけを集める */
function run(f: OpeningFlow, seconds: number): OpeningCue[] {
  const out: OpeningCue[] = [];
  for (let t = 0; t < seconds; t += DT) out.push(...f.step(DT));
  return out;
}

describe('始まりの場面の進み方', () => {
  it('付ける・巻く・選ぶの 3 か所だけで手を待ち、最後まで進む', () => {
    const f = new OpeningFlow(3);
    const first = run(f, 30);
    expect(f.phase).toBe('build');
    const raid = ['raidIn', 'crash', 'raidHit', 'raidOff'];
    expect(first).toEqual([...raid, 'lamp', 'knock', 'knock', 'knock', 'shake', 'lid', 'walls']);
    for (const i of [2, 0, 1]) {
      f.fit(i);
      expect(run(f, 1)).toEqual(['fit', 'snap']);
    }
    expect(f.phase).toBe('wind');
    f.press(true);
    const wound = run(f, 3);
    expect(wound.filter((c) => c === 'notch')).toHaveLength(OPENING_NOTCHES);
    f.press(false);
    expect(wound).toContain('wake');
    run(f, 20);
    expect(f.phase).toBe('plan');
    f.choose('far');
    const rest = run(f, 12);
    expect(rest).toEqual(['given', 'drive', 'jump', 'arrive', 'foeRun', 'foeJump', 'foeLand', 'done']);
    expect(f.phase).toBe('done');
    expect(f.plan).toBe('far');
  });

  it('手を待つ所を除くと 20 秒かからない', () => {
    const waits = Object.values(PHASE_TIME).filter((x) => Number.isFinite(x));
    expect(waits.reduce((a, b) => a + b)).toBeLessThan(20);
  });

  it('ぜんまいは、押し続けても、1 回ずつ押しても巻ける。離しても戻らない', () => {
    const f = new OpeningFlow(0);
    run(f, 30);
    for (let i = 1; i < OPENING_NOTCHES; i++) {
      f.press(true);
      f.press(false);
      run(f, 1);
      expect(f.notches).toBe(i);
    }
    expect(f.phase).toBe('wind');
    f.press(true);
    expect(f.phase).toBe('wake');
  });

  it('パーツは、つかまずに押すだけでも順に付く。同じパーツは 2 度付かない', () => {
    const f = new OpeningFlow(3);
    f.fit(0);
    expect(f.loose).toEqual([0, 1, 2]);
    run(f, 30);
    f.press(true);
    f.press(false);
    f.fit(0);
    expect(f.loose).toEqual([1, 2]);
    f.press(true);
    f.press(false);
    f.press(true);
    expect(f.loose).toEqual([]);
    // 最後の 1 押しのままでは、ぜんまいは回り始めない
    f.press(false);
    run(f, 3);
    expect(f.phase).toBe('wind');
    expect(f.notches).toBe(0);
  });

  it('はじめの間は押せば先へ進む。押したままでも、巻く所では改めて押すまで回らない', () => {
    const f = new OpeningFlow(0);
    f.press(true);
    expect(f.phase).toBe('lamp');
    f.press(false);
    f.press(true);
    expect(f.phase).toBe('open');
    f.press(false);
    run(f, 10);
    expect(f.phase).toBe('wind');
    expect(f.notches).toBe(0);
  });

  it('作戦は、選ぶ所でだけ渡せる', () => {
    const f = new OpeningFlow(0);
    f.choose('near');
    expect(f.plan).toBeNull();
  });
});

describe('初戦', () => {
  const foe = NPCS.find((n) => n.name === LEAGUES[0].npcs[0])!;
  const play = (plan: Plan, seed: number) => {
    return sim(GAME_DATA, firstBuildFor(DEFAULT_BUILD, plan), foe, LEAGUES[0].stage, seed, false);
  };

  it('どちらの作戦でも、最初の相手に勝てる', () => {
    for (const plan of ['near', 'far'] as const) {
      let wins = 0;
      for (let seed = 1; seed <= 60; seed++) wins += Number(play(plan, seed * 7919).win === 0);
      expect(wins, plan).toBeGreaterThanOrEqual(58);
    }
  });

  it.each(['near', 'far'] as const)('用意した試合は、長すぎず、最後は倒して勝つ（%s）', (plan) => {
    const r = play(plan, FIRST_SEED[plan]);
    const good = r.win === 0 && r.ko && r.t >= 9 && r.t <= 22;
    // 外れたら、代わりに使えるシードを探して知らせる（FIRST_SEED に書く）
    const next = good
      ? 0
      : [...Array(300).keys()].find((s) => {
          const x = play(plan, s + 1);
          return x.win === 0 && x.ko && x.t >= 9 && x.t <= 22;
        });
    expect(good, `FIRST_SEED.${plan} の候補: ${(next ?? -1) + 1}`).toBe(true);
  });
});
