import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { Build, GameData } from '@toybot/types';
import { sim, stats } from '../src';

type Ev = { f: number; from: number; out?: boolean; launch?: boolean; tx?: number; ty?: number };
const npc = (name: string): Build => NPCS.find((n) => n.name === name)!;
const outOf = (E: readonly unknown[]) => (E as Ev[]).find((e) => e.out);
const RIM = GAME_DATA.stages.desk.fall!;
/** そのフレームの 2 台の位置 */
const at = (F: readonly { a: unknown[]; b: unknown[] }[], f: number) =>
  [F[f].a, F[f].b].map((m) => [m[0] as number, m[1] as number]);

/**
 * 場外（机のはし）と「ふち」。
 * hisato:「場外に落として勝つという選択肢も用意したい。例えば対空するようなパーツ、相手を弾く弾、相手を浮かす時に重量差などに応じて、方向/距離が変わるなど」
 *        「大前提（作戦を組まないでも守るルール）として、場外エリアの場合は、壁的に認識して自律的に踏み入れない領域というものがあるべき（淵？）」
 *        「前提の考え方として、押し出しの場外と、掬い上げてガードレールを超えて場外の2パターンがあると思っている」
 *        「対空バルカンは、対空時の敵にヒットした場合に特攻的にダメージが入る武装のイメージ。押し出し用の武装は別で用意したほうがいい」
 */
describe('場外とふち', () => {
  it('机のはしは場外のあるステージで、ふちの幅を持つ。ほかのステージに場外はない', () => {
    expect(RIM).toBeGreaterThan(0);
    for (const [k, st] of Object.entries(GAME_DATA.stages))
      if (k !== 'desk') expect([k, st.fall]).toEqual([k, undefined]);
    // 柵のあるステージでは、押す技の使い手がいても場外は起きない
    for (let seed = 1; seed <= 6; seed++)
      expect(outOf(sim(GAME_DATA, npc('ウチアゲ'), npc('イレカエ'), 'open', seed, true).E)).toBeUndefined();
  });

  it('大前提: 押す技がなければ、どんな作戦でも自分からはふちに入らない（場外も起きない）', () => {
    // 押す技（打ち上げ・はじき弾・近接の一撃・着地の衝撃・対空）を持たない構成どうし。下がる・離れる・回避・回り込みを混ぜる
    const plain = (mv: Build['chips']['mv'], legs: string): Build => ({
      ...DEFAULT_BUILD,
      sub: 'missile',
      device: 'none',
      legs,
      chips: { mv, at: [], df: [{ if: 'near', do: 'dodge' }] },
    });
    const builds = [
      plain([{ if: 'always', do: 'retreat' }], 'dash'),
      plain([{ if: 'always', do: 'keep' }], 'dash'),
      plain([{ if: 'always', do: 'strafe' }], 'booster'),
      plain([{ if: 'always', do: 'approach' }], 'dash'),
    ].filter((b) => stats(GAME_DATA, b).valid);
    expect(builds.length).toBeGreaterThanOrEqual(3);
    let frames = 0;
    for (const a of builds)
      for (const b of builds)
        for (let seed = 1; seed <= 3; seed++) {
          const r = sim(GAME_DATA, a, b, 'desk', seed, true);
          expect(outOf(r.E)).toBeUndefined();
          const lim = [stats(GAME_DATA, a).r + RIM, stats(GAME_DATA, b).r + RIM];
          for (let f = 0; f < r.F.length; f++)
            at(r.F, f).forEach(([x, y], k) => {
              frames++;
              expect(Math.min(x, y, 600 - x, 600 - y)).toBeGreaterThanOrEqual(lim[k] - 1e-6);
            });
        }
    expect(frames).toBeGreaterThan(5000);
  });

  /** 場外になった試合を探す（a が b を落とす）。stage のデータを差し替えて試す */
  const findOut = (d: GameData, a: Build, b: Build, n = 40) => {
    for (let seed = 1; seed <= n; seed++) {
      const r = sim(d, a, b, 'desk', seed, true);
      const o = outOf(r.E);
      if (o) return { r, o };
    }
    return null;
  };
  const withRails = (rails: NonNullable<GameData['stages'][string]['rails']>): GameData => {
    const d: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    d.stages.desk.rails = rails;
    return d;
  };
  /** 押し出し用の弾（スーパーボール）だけを持つ構成と、掬い上げ（うちあげアーム）だけを持つ構成。相手は軽い車体 */
  const pusher: Build = {
    ...DEFAULT_BUILD,
    sub: 'superball',
    device: 'none',
    chips: { mv: [{ if: 'always', do: 'approach' }], at: [], df: [] },
  };
  const scooper: Build = {
    ...DEFAULT_BUILD,
    main: 'upper',
    sub: 'none',
    device: 'none',
    chips: { mv: [{ if: 'always', do: 'approach' }], at: [], df: [] },
  };
  const light: Build = { ...npc('イレカエ'), chips: { mv: [{ if: 'always', do: 'retreat' }], at: [], df: [] } };
  /** 掬い上げの相手（S の車体）。入れ替え（イレカエ）は場外へ運ぶ前に位置が飛び、落ちる試合がまれで測りにくい（ADR-241 の経路探索で 40 試合に 0 になった） */
  const scoopee: Build = { ...npc('モチモチ号'), chips: { mv: [{ if: 'always', do: 'retreat' }], at: [], df: [] } };

  it('場外になったら、落ちた側の負けで、その場で試合が終わる', () => {
    const x = findOut(withRails([]), scooper, scoopee);
    expect(x).not.toBeNull();
    const { r, o } = x!;
    expect(o.f).toBe(r.F.length - 1);
    expect(r.win).toBe(1 - o.from);
    expect(r.ko).toBe(true);
    const [px, py] = at(r.F, o.f)[o.from];
    expect(px < 0 || px > 600 || py < 0 || py > 600).toBe(true);
  });

  it('場外は2通り: 柵のない辺は押し出しで越える。ガードレールのある辺は、押し出しでは越えられず、掬い上げて浮いている間だけ越える', () => {
    const ALL = ['left', 'right', 'top', 'bottom'] as const;
    // 柵のない辺だけの場: 押し出し（スーパーボール）で落とせる
    expect(findOut(withRails([]), pusher, light)).not.toBeNull();
    // 四辺ともガードレールの場: 押し出しでは落とせない（ふちへ押し込めても、レールで止まる）
    expect(findOut(withRails([...ALL]), pusher, light)).toBeNull();
    // 四辺ともガードレールでも、掬い上げれば上を越えて落とせる。越えた瞬間、落ちた側は浮いている
    const x = findOut(withRails([...ALL]), scooper, scoopee);
    expect(x).not.toBeNull();
    expect(x!.r.M[x!.o.from].airT).toBeGreaterThan(0);
  });

  it('対空の武器は押し出しの道具ではない（浮いている相手への特攻で、傷が増えるだけ）', () => {
    expect(GAME_DATA.parts.sub.aa.kb).toBeUndefined();
    expect(GAME_DATA.parts.sub.superball.kb).toBeGreaterThan(0);
    // 対空だけを持つ構成では、どの辺からも場外にできない
    const aa: Build = {
      ...DEFAULT_BUILD,
      sub: 'aa',
      device: 'none',
      chips: { mv: [{ if: 'always', do: 'approach' }], at: [], df: [] },
    };
    expect(findOut(withRails([]), aa, light, 12)).toBeNull();
  });

  it('打ち上げは重さの差で飛ぶ距離が変わる（軽い相手ほど遠くへ）', () => {
    const still = (frame: Build['frame'], legs: string, defense: string): Build => ({
      ...DEFAULT_BUILD,
      frame,
      main: 'blaster',
      sub: 'none',
      device: 'none',
      legs,
      defense,
      chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] },
    });
    const upper = (frame: Build['frame'], legs: string, defense: string): Build => ({
      ...DEFAULT_BUILD,
      frame,
      main: 'upper',
      sub: 'none',
      device: 'none',
      legs,
      defense,
      chips: { mv: [{ if: 'always', do: 'approach' }], at: [], df: [] },
    });
    /** 打ち上げた瞬間から、浮いている間（0.6 秒ぶん）に動いた距離 [打ち上げた側, 相手] */
    const flown = (a: Build, b: Build): [number, number] => {
      for (let seed = 1; seed <= 10; seed++) {
        const r = sim(GAME_DATA, a, b, 'open', seed, true);
        const e = (r.E as Ev[]).find((x) => x.launch && x.from === 0);
        if (!e || e.f + 18 >= r.F.length) continue;
        const p0 = at(r.F, e.f - 1),
          p1 = at(r.F, e.f + 18);
        return [0, 1].map((k) => Math.hypot(p1[k][0] - p0[k][0], p1[k][1] - p0[k][1])) as [number, number];
      }
      throw new Error('打ち上げが起きない');
    };
    // 大きさごとの車体（足回りと防御の組）を1つずつ借りる
    const ch = (frame: string) => Object.values(GAME_DATA.chassis).find((c) => c.frame === frame)!;
    const light = still('S', ch('S').legs, ch('S').defense),
      heavy = still('L', ch('L').legs, ch('L').defense);
    expect(stats(GAME_DATA, heavy).weight).toBeGreaterThan(stats(GAME_DATA, light).weight);
    const m = upper('M', ch('M').legs, ch('M').defense);
    const [, farLight] = flown(m, light),
      [, farHeavy] = flown(m, heavy);
    expect(farLight).toBeGreaterThan(farHeavy);
    expect(farLight).toBeGreaterThan(10);
  });

  it('押し出しの決まりがないデータでは、打ち上げても飛ばない（今までどおり、その場で浮く）', () => {
    const none: GameData = JSON.parse(JSON.stringify(GAME_DATA));
    delete none.rules.ringOut;
    // 着地の衝撃波は打ち上げとは独立に押し出せるため、ここではジャンプを外す。
    const upper = structuredClone(npc('ウチアゲ'));
    upper.chips.at = upper.chips.at.filter((chip) => chip.do !== 'jump');
    let launches = 0;
    for (let seed = 1; seed <= 4; seed++) {
      const { E } = sim(none, upper, npc('イレカエ'), 'desk', seed, true);
      launches += E.filter((e) => e.launch).length;
      expect(outOf(E)).toBeUndefined();
    }
    expect(launches).toBeGreaterThan(0);
  });
});
