import { describe, expect, it } from 'vitest';
import type { Build, League } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, SHOP } from '@toybot/data';
import { START, afterMatch, canFight, nextOpponent, sanitizeProgress, type Progress } from './league';
import { settleSolo } from './solo';
import { startWallet } from './wallet';
import { factsOf, leagueStars, type WinFacts } from './stars';

const L: League[] = [
  { key: 'a', name: 'A', npcs: ['x'], stage: 'open' },
  {
    key: 's',
    name: 'S',
    npcs: ['p', 'q', 'boss'],
    stage: 'open',
    stars: { need: 3, tasks: { p: ['hp50', 'newMain'], q: ['ko', 'loot'] } },
  },
];
const b = (main = 'blaster', opts?: Build['opts']): Build => ({ ...DEFAULT_BUILD, main, ...(opts ? { opts } : {}) });
const f = (x: Partial<WinFacts> = {}): WinFacts => ({ hpLeft: 0.2, reads: 0, t: 30, ko: false, build: b(), ...x });
const inS: Progress = { league: 1, beaten: 0, lostTo: null };

describe('星のリーグ（ADR-217）', () => {
  it('前半の勝ち抜きのリーグを抜けると星のリーグ。既定の相手は星の残る最初の相手', () => {
    const o = afterMatch(START, L, 0);
    expect(o.promotedTo?.key).toBe('s');
    expect(nextOpponent(o.progress, L)).toBe('p');
  });
  it('初めて勝つと星 1 つ、課題を満たすと増える。同じ勝ち方では増えない', () => {
    let o = afterMatch(inS, L, 0, 'p', f());
    expect(o.stars).toEqual(['first']);
    o = afterMatch(o.progress, L, 0, 'p', f());
    expect(o.stars).toEqual([]);
    // 体力を半分以上残し、前と違う主武器で勝つ
    o = afterMatch(o.progress, L, 0, 'p', f({ hpLeft: 0.6, build: b('rifle') }));
    expect(o.stars).toEqual(['hp50', 'newMain']);
    expect(o.progress.stars?.p).toBe(7);
  });
  it('1 回の勝ちで 3 つまとめてもらえる（前と違う主武器は 2 回目から）', () => {
    const o = afterMatch(inS, L, 0, 'q', f({ ko: true, build: b('blaster', { main: ['fast'] }) }));
    expect(o.stars).toEqual(['first', 'ko', 'loot']);
  });
  it('昇格戦は星が need 個たまってから。選んでも挑めなければ既定の相手', () => {
    expect(canFight(inS, L, 'boss')).toBe(false);
    expect(nextOpponent(inS, L, 'boss')).toBe('p');
    const p: Progress = { ...inS, stars: { p: 3, q: 1 } };
    expect(leagueStars(p.stars, L[1])).toBe(3);
    expect(canFight(p, L, 'boss')).toBe(true);
    // 選んでいなければ昇格戦が既定
    expect(nextOpponent(p, L)).toBe('boss');
    expect(nextOpponent(p, L, 'q')).toBe('q');
    const o = afterMatch(p, L, 0, 'boss', f());
    expect(o.champion).toBe(true);
  });
  it('負けは進まず、再挑戦の印', () => {
    const o = afterMatch(inS, L, 1, 'q', f());
    expect(o.progress.lostTo).toBe('q');
    expect(o.progress.stars).toBeUndefined();
  });
  it('勝ち抜きだった頃に倒した相手は、初めての星に移す', () => {
    expect(sanitizeProgress({ league: 1, beaten: 2, lostTo: null }, L)).toEqual({
      league: 1,
      beaten: 0,
      lostTo: null,
      stars: { p: 1, q: 1 },
    });
    expect(sanitizeProgress({ league: 1, beaten: 0, lostTo: null, stars: { p: 9, zz: 1, q: 3 } }, L).stars).toEqual({
      q: 3,
    });
  });
  it('エンジンの結果から課題の中身を取る', () => {
    const x = factsOf({ t: 12, ko: true, M: [{ hp: 300, reads: 2, s: { hp: 600 } }] }, b());
    expect(x).toMatchObject({ hpLeft: 0.5, reads: 2, t: 12, ko: true });
  });
});

describe('星のリーグの報酬（実データ）', () => {
  const rc = LEAGUES.findIndex((l) => l.key === 'rc');
  const s0 = { wallet: startWallet(SHOP, []), progress: { league: rc, beaten: 0, lostTo: null } as Progress };
  const opp = LEAGUES[rc].npcs[0];
  it('新しい星 1 つにつき星の額、新しい星がなければフリー対戦の額', () => {
    const x = settleSolo(s0, GAME_DATA, SHOP, LEAGUES, 0, 'league', () => 0.99, { opp, facts: f() });
    expect(x.coins).toBe(SHOP.prize.star![rc] * x.outcome!.stars!.length);
    const y = settleSolo(x.state, GAME_DATA, SHOP, LEAGUES, 0, 'league', () => 0.99, { opp, facts: f() });
    expect(y.outcome!.stars).toEqual([]);
    expect(y.coins).toBe(SHOP.prize.free[rc]);
  });
  it('星の節目でかけら、全部そろえると固定シール', () => {
    const lg = LEAGUES[rc];
    const stars = Object.fromEntries(lg.npcs.slice(0, -1).map((n) => [n, 7]));
    stars[opp] = 3; // あと 1 つで全部
    const tasks = lg.stars!.tasks[opp];
    const facts = f({ hpLeft: 1, reads: 5, t: 5, ko: true, build: b('rifle', { main: ['fast'] }) });
    const st = { ...s0, progress: { ...s0.progress, stars, mains: { [opp]: ['blaster'] } } };
    const x = settleSolo(st, GAME_DATA, SHOP, LEAGUES, 0, 'league', () => 0.99, { opp, facts });
    expect(x.outcome!.stars).toEqual([tasks[1]]);
    expect(x.bonus).toEqual({ shards: SHOP.starBonus!.shards, locks: SHOP.starBonus!.fullLocks });
    expect(x.state.wallet.locks).toBe(SHOP.starBonus!.fullLocks);
  });
});

describe('ランクマッチのコイン（ADR-221）', () => {
  it('1 日の最初の数勝だけフリー対戦の額。日が変わると戻る。負けは 0', async () => {
    const { rankCoins, rankCoinsLeft } = await import('./rank-coins');
    const per = SHOP.rankCoinsPerDay!;
    let got: { day: number; n: number } | undefined;
    let sum = 0;
    for (let i = 0; i < per + 2; i++) {
      const x = rankCoins(SHOP, 2, 0, 5, got);
      sum += x.coins;
      got = x.got;
    }
    expect(sum).toBe(per * SHOP.prize.free[2]!);
    expect(rankCoinsLeft(SHOP, 5, got)).toBe(0);
    expect(rankCoinsLeft(SHOP, 6, got)).toBe(per);
    expect(rankCoins(SHOP, 2, 1, 6, got).coins).toBe(0);
  });
});
