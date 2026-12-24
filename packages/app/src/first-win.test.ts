import { describe, expect, it } from 'vitest';
import { FIRST_WIN } from '@toybot/render';
import { FirstWinFlow, WAIT } from './first-win';

const DT = 1 / 60;

describe('初めて勝った後の場面の進み方（ADR-310）', () => {
  it('決着の動きを待って、着く・話す・誘う・カップの順に 1 回ずつ進み、10 秒かからずに終わる', () => {
    const f = new FirstWinFlow();
    const seen: string[] = [];
    let waited = 0,
      long = 0;
    while (!f.done) {
      seen.push(...f.step(DT));
      if (!seen.length) waited += DT;
      long += DT;
    }
    expect(seen).toEqual(['in', 'say', 'goal', 'cup']);
    expect(waited).toBeCloseTo(WAIT, 1);
    expect(long).toBeLessThan(10);
  });

  it('せりふは 2 つ。どちらも読める長さだけ出て、カップへ寄るときは消える', () => {
    const f = new FirstWinFlow();
    const time = [0, 0, 0];
    while (!f.done) {
      f.step(DT);
      time[f.line] += DT;
      if (f.t > FIRST_WIN.cup + 0.5) expect(f.line).toBe(0);
    }
    expect(time[1]).toBeGreaterThan(1.8);
    expect(time[2]).toBeGreaterThan(1.8);
  });
});
