import { describe, expect, it } from 'vitest';
import { FIRST_WIN, LEAGUE_WIN } from '@toybot/render';
import { LEAGUES } from '@toybot/data';
import { promoOf } from '@toybot/economy';
import { SceneFlow, WAIT, type Script } from './after-scene';
import { FIRST_WIN_SCRIPT } from './first-win';
import { leagueScript, leagueShow } from './league-show';

const DT = 1 / 60;

function run(script: Script) {
  const f = new SceneFlow(script);
  const cues: string[] = [];
  const time = script.lines.map(() => 0);
  let waited = 0,
    long = 0;
  while (!f.done) {
    const beats = f.step(DT);
    cues.push(...beats.map((b) => b.cue));
    if (!f.started) waited += DT;
    if (f.line >= 0) time[f.line] += DT;
    long += DT;
  }
  return { cues, time, waited, long };
}

describe('決着の後の場面の進み方', () => {
  it('初めて勝った後（ADR-310）: 着く・話す・誘う・カップの順に 1 回ずつ進む', () => {
    expect(run(FIRST_WIN_SCRIPT).cues).toEqual(['in', 'say', 'goal', 'cup']);
    // カップへ寄るときは、せりふが消えている
    expect(FIRST_WIN_SCRIPT.lines.at(-1)!.to).toBeLessThan(FIRST_WIN.cup + 0.5);
  });

  const scripts: [string, Script][] = [
    ['初勝利', FIRST_WIN_SCRIPT],
    ...LEAGUES.map((l): [string, Script] => [l.name, leagueScript(l, leagueShow(l))]),
  ];
  it.each(scripts)('%s: 決着の動きを待って始まり、せりふは読める長さで 2 つ、10 秒かからずに終わる', (_, script) => {
    const { time, waited, long, cues } = run(script);
    expect(waited).toBeCloseTo(WAIT, 1);
    expect(long).toBeLessThan(10);
    expect(time).toHaveLength(2);
    for (const s of time) expect(s).toBeGreaterThan(1.6);
    // どの音も 1 回ずつ
    expect(cues).toHaveLength(script.beats.length);
  });
});

describe('リーグごとの優勝の場面（ADR-311）', () => {
  it('1 周目は 3・2・2・1 の台と登り、チャンピオンリーグで初めてカップを受け取る', () => {
    const first = LEAGUES.filter((l) => (l.lap ?? 1) === 1).map((l) => leagueShow(l));
    expect(first.map((s) => s.step)).toEqual([3, 2, 2, 1]);
    expect(first.map((s) => s.crown)).toEqual([false, false, false, true]);
    expect(first.every((s) => !s.guests.length)).toBe(true);
  });

  it('カップの前に立つ強敵は、次に戦うリーグの最後の相手', () => {
    const with_ = LEAGUES.filter((l) => leagueShow(l).guard);
    expect(with_.map((l) => l.key)).toEqual(['rc']);
    expect(leagueShow(with_[0]).guard!.build.name).toBe(promoOf(LEAGUES[LEAGUES.indexOf(with_[0]) + 1]));
  });

  it('改リーグは 1 の台でカップを守り、倒した最後の相手が 1 台ずつ増える', () => {
    const kai = LEAGUES.filter((l) => l.lap === 2);
    kai.forEach((l, i) => {
      const s = leagueShow(l);
      expect([s.step, s.crown, s.guests.length]).toEqual([1, true, i + 1]);
      expect(s.guests.at(-1)!.build.name).toBe(promoOf(l));
    });
  });

  it('せりふは 16 とおり全部違い、相手の名前が入る', () => {
    const lines = LEAGUES.flatMap((l) => leagueScript(l, leagueShow(l)).lines.map((x) => x.text()));
    expect(new Set(lines).size).toBe(LEAGUES.length * 2);
    expect(lines.every((x) => !x.includes('{0}'))).toBe(true);
    expect(lines.filter((x) => x.includes('ボウソウ'))).toHaveLength(1);
  });

  it('札は、最後のせりふが消えるころに出る', () => {
    for (const l of LEAGUES) expect(leagueScript(l, leagueShow(l)).lines[1].to).toBeLessThan(LEAGUE_WIN.end);
  });
});
