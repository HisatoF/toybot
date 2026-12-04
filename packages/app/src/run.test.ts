import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, validateBuild } from '@toybot/data';
import { sim, stats } from '@toybot/engine';
import { afterBattle, applyOffer, candidates, newRun, pickOffer, rand, runFoe, RUN_ROUNDS, sanitizeRun } from './run';

describe('勝ち抜き戦: ランの始まり', () => {
  it('相手は決まった数で、弱いリーグから順。同じ相手は出ない。最後は机のはし', () => {
    const run = newRun(7);
    expect(run.foes).toHaveLength(RUN_ROUNDS.length);
    expect(new Set(run.foes).size).toBe(run.foes.length);
    run.foes.forEach((name, i) => expect(LEAGUES.find((l) => l.key === RUN_ROUNDS[i].league)!.npcs).toContain(name));
    // 最初の 1 戦は、いちばん弱い 2 台のどちらかと、ひらけた広場。最後は机のはし
    expect(LEAGUES[0].npcs.slice(0, 2)).toContain(run.foes[0]);
    expect(run.stages[0]).toBe('open');
    expect(run.stages.at(-1)).toBe('desk');
    expect(runFoe(run)?.name).toBe(run.foes[0]);
  });
  it('最初の構成は、最初から持っている構成。名前と塗りだけ自分の物', () => {
    const run = newRun(1, { name: 'あおぞら号', paint: { c1: '#112233', c2: '#445566', pat: 'stripe', em: 'star' } });
    expect(run.build.main).toBe(DEFAULT_BUILD.main);
    expect(run.build.chips).toEqual(DEFAULT_BUILD.chips);
    expect(run.build.name).toBe('あおぞら号');
    expect(run.build.paint?.c1).toBe('#112233');
  });
  it('同じ種なら、同じ相手・同じ 3 択', () => {
    expect(newRun(42)).toEqual(newRun(42));
    expect(newRun(42).foes).not.toEqual(newRun(43).foes);
    const won = afterBattle(newRun(42), 0);
    expect(won.offers).toEqual(afterBattle(newRun(42), 0).offers);
  });
});

describe('勝ち抜き戦: 3 択の強化', () => {
  it('3 つ出て、重ならない。どれを選んでも重さと出力に収まり、データとして正しい構成になる', () => {
    for (let seed = 1; seed <= 40; seed++) {
      let run = newRun(seed);
      const r = rand(seed);
      while (!run.over) {
        run = afterBattle(run, 0);
        if (!run.offers) break;
        expect(run.offers).toHaveLength(3);
        expect(new Set(run.offers.map((o) => `${o.kind}:${o.slot}:${o.key}`)).size).toBe(3);
        for (const o of run.offers) {
          const b = applyOffer(run.build, o);
          const s = stats(GAME_DATA, b);
          expect(s.valid && !s.overO, `${seed}: ${JSON.stringify(o)}`).toBe(true);
          expect(validateBuild(b)).toEqual([]);
        }
        run = pickOffer(run, Math.floor(r() * 3));
      }
      expect(run.over).toBe('clear');
      expect(run.picks).toHaveLength(RUN_ROUNDS.length - 1);
    }
  });
  it('今の構成で起こせない物は出さない（盾がなければ「構えで受けた直後」、ブースターがなければ「避けた直後」）', () => {
    const noShield = { ...DEFAULT_BUILD, defense: 'none', chips: { ...DEFAULT_BUILD.chips, df: [] } };
    const c = candidates(noShield);
    const whenOf = (k: string) => GAME_DATA.specials![k]?.when ?? GAME_DATA.quirks![k]?.when;
    expect([...c.special, ...c.quirk].map((o) => whenOf(o.key))).not.toContain('guarded');
    expect([...c.special, ...c.quirk].map((o) => whenOf(o.key))).not.toContain('dodge');
    // 盾を付けていれば出る
    expect(candidates(DEFAULT_BUILD).special.map((o) => whenOf(o.key))).toContain('guarded');
  });
  it('パーツの付け替えは、今の作戦がそのまま使える物だけ。作戦の差し替えは、今のパーツで使える見本だけ', () => {
    const c = candidates(DEFAULT_BUILD);
    expect(c.part.length).toBeGreaterThan(5);
    // 最初の構成は「近ければ盾を構える」を使うので、盾は替えの対象にしない（枠は主・サブ・装置だけ）
    expect(c.part.every((o) => ['main', 'sub', 'device'].includes(o.slot!))).toBe(true);
    for (const o of c.tactics) {
      const b = applyOffer(DEFAULT_BUILD, o);
      expect(b.chips).not.toEqual(DEFAULT_BUILD.chips);
    }
  });
  it('癖は主武器から埋まり、同じ枠に組がそろうと「化ける組」の名前が付く', () => {
    const withNet = { ...DEFAULT_BUILD, sub: 'net', opts: { main: ['nagamochi'] } };
    const hit = candidates(withNet).quirk.find((o) => o.key === 'oiuchi');
    expect(hit?.slot).toBe('main');
    expect(hit?.combo).toBe('狩人');
    const b = applyOffer(withNet, hit!);
    expect(b.opts?.main).toEqual(['nagamochi', 'oiuchi']);
    // 2 つ埋まったら、次の癖はサブ武器へ
    expect(candidates(b).quirk.every((o) => o.slot === 'sub')).toBe(true);
  });
  it('強化は、同じ枠の同じ数値に重ねない', () => {
    const b = applyOffer(DEFAULT_BUILD, { kind: 'ench', key: 'dmg', slot: 'main', stat: 'dmg' });
    expect(b.ench?.main).toEqual([{ k: 'stat', stat: 'dmg', v: 0.15 }]);
    expect(candidates(b).ench.some((o) => o.slot === 'main' && o.stat === 'dmg')).toBe(false);
  });
});

describe('勝ち抜き戦: 進み方', () => {
  it('勝つと次へ進んで 3 択が出る。選ぶまでは次の結果を受け取らない', () => {
    const run = afterBattle(newRun(3), 0);
    expect(run.step).toBe(1);
    expect(run.offers).toHaveLength(3);
    expect(afterBattle(run, 1)).toBe(run);
    const next = pickOffer(run, 0);
    expect(next.offers).toBeNull();
    expect(next.picks).toEqual([run.offers![0]]);
  });
  it('負けたら終わり。引き分けは同じ相手と、種を変えてやり直し', () => {
    const run = newRun(3);
    expect(afterBattle(run, 1).over).toBe('lost');
    const again = afterBattle(run, -1);
    expect(again.step).toBe(0);
    expect(again.over).toBeNull();
    expect(again.seeds[0]).not.toBe(run.seeds[0]);
  });
  it('最後の相手に勝つと、勝ち抜き', () => {
    let run = newRun(3);
    for (let i = 0; i < RUN_ROUNDS.length; i++) run = pickOffer(afterBattle(run, 0), 0);
    expect(run.over).toBe('clear');
    expect(run.offers).toBeNull();
  });
  it('強化を重ねた構成で、最後まで試合を計算できる', () => {
    let run = newRun(11);
    while (!run.over) {
      const r = sim(GAME_DATA, run.build, runFoe(run)!, run.stages[run.step], run.seeds[run.step], false);
      expect([0, 1, -1]).toContain(r.win);
      run = pickOffer(afterBattle(run, 0), 1);
    }
  });
});

describe('勝ち抜き戦: 保存してあったラン', () => {
  it('途中のランは、保存して読み直しても同じ', () => {
    const run = pickOffer(afterBattle(newRun(5), 0), 2);
    expect(sanitizeRun(JSON.parse(JSON.stringify(run)))).toEqual(run);
  });
  it('形が違う・データにない名前がある物は捨てる（最初から）', () => {
    const run = newRun(5);
    expect(sanitizeRun(null)).toBeNull();
    expect(sanitizeRun({ ...run, v: 2 })).toBeNull();
    expect(sanitizeRun({ ...run, foes: ['いない相手', ...run.foes.slice(1)] })).toBeNull();
    expect(sanitizeRun({ ...run, build: { ...run.build, main: 'ない武器' } })).toBeNull();
    expect(sanitizeRun({ ...run, stages: run.stages.slice(1) })).toBeNull();
  });
});
