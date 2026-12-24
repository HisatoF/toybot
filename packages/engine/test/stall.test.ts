// 待ち続けられない決まり（rules.stall）と、撃ち筋の帯（rules.motion.clearShot）。ADR-242。
// お互いが物陰に隠れたまま動かない膠着（見ている側には何も起きない時間）をなくす。
// 決まり: どのマシンにも傷が入らない時間が after 秒続いたら、次に傷が入るまで 隠れる・距離をとる・留まる は選べない。
// 作戦は次のチップへ進み、選べるチップがなければ「詰める」。傷が入ったら、また選べる。
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { Build, GameData } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import type { Battle } from '../src/sim';
import { restless } from '../src/chips';
import { hurt } from '../src/combat';
import { laneClear } from '../src/steer';

const FPS = 30;
const RULE = GAME_DATA.rules.stall!;
/** 決まりを外したデータ（今までどおりの動き） */
const OFF: GameData = { ...GAME_DATA, rules: { ...GAME_DATA.rules, stall: undefined } };

/** 移動のチップが 1 枚だけの構成 */
const only = (act: string, over: Partial<Build> = {}): Build => ({
  name: 't',
  frame: 'M',
  main: 'blaster',
  sub: 'none',
  device: 'none',
  legs: 'dash',
  defense: 'none',
  chips: { mv: [{ if: 'always', do: act }], at: [], df: [] },
  ...over,
});
const run = (b: Battle, sec: number) => {
  for (let f = 0; f < sec * FPS; f++) if (!stepBattle(b)) break;
};
/** 終わりまで進めて、どちらの耐久も減らない時間の最長（秒）を返す */
function longestQuiet(b: Battle): number {
  const M = b.ctx.M;
  let hp = M.map((m) => m.hp),
    quiet = 0,
    best = 0;
  while (stepBattle(b)) {
    if (M.some((m, i) => m.hp < hp[i])) quiet = 0;
    else quiet++;
    best = Math.max(best, quiet);
    hp = M.map((m) => m.hp);
  }
  return best / FPS;
}
const npc = (name: string) => NPCS.find((n) => n.name === name)!;

describe('待ち続けられない決まり', () => {
  it('データの値: 4 秒で、隠れる・距離をとる・留まるが選べなくなり、選べるチップがなければ詰める', () => {
    expect(RULE).toEqual({ after: 4, acts: ['hide', 'retreat', 'hold'], then: 'approach' });
  });

  it('決まりがなければ、隠れ合ったまま最後まで傷が入らない（直す前の膠着）', () => {
    const b = createBattle(OFF, only('hide'), only('hide'), 'blocks', 1, false);
    run(b, 30);
    expect(restless(b.ctx)).toBe(false);
    expect(b.ctx.M.map((m) => m.act.mv)).toEqual(['hide', 'hide']);
    expect(b.ctx.M.map((m) => m.hp)).toEqual(b.ctx.M.map((m) => m.s.hp));
  });

  it('隠れ合って 4 秒たつと、隠れるをやめて詰める。傷が入ると、また隠れる', () => {
    const b = createBattle(GAME_DATA, only('hide'), only('hide'), 'blocks', 1, false),
      { ctx } = b,
      M = ctx.M;
    run(b, RULE.after - 0.5);
    expect(restless(ctx)).toBe(false);
    expect(M.map((m) => m.act.mv)).toEqual(['hide', 'hide']);
    run(b, 1);
    expect(restless(ctx)).toBe(true);
    // 隠れるは選べない → 選べるチップがない → 既定の「留まる」も選べない → 詰める
    expect(M.map((m) => m.act.mv)).toEqual(['approach', 'approach']);
    // 傷が入るまで進める（詰めれば撃ち合いになる）
    let f = 0;
    while (M.every((m) => m.hp === m.s.hp) && f++ < 20 * FPS) stepBattle(b);
    expect(f).toBeLessThan(20 * FPS);
    expect(restless(ctx)).toBe(false);
    // 行動の持続（0.4 秒）が明けたら、また隠れるを選ぶ
    run(b, 0.6);
    expect(M.some((m) => m.act.mv === 'hide')).toBe(true);
  });

  it('距離をとり続ける相手も、4 秒たつと詰めてくる', () => {
    const b = createBattle(GAME_DATA, only('retreat'), only('retreat'), 'open', 1, false),
      M = b.ctx.M;
    run(b, RULE.after - 0.5);
    expect(M.map((m) => m.act.mv)).toEqual(['retreat', 'retreat']);
    run(b, 1);
    expect(M.map((m) => m.act.mv)).toEqual(['approach', 'approach']);
  });

  it('次のチップがあれば、詰めるではなく次のチップへ進む', () => {
    const two = only('hide');
    two.chips.mv.push({ if: 'always', do: 'strafe' });
    const b = createBattle(GAME_DATA, two, only('hide'), 'blocks', 1, false),
      M = b.ctx.M;
    run(b, RULE.after + 0.5);
    expect(M[0].act.mv).toBe('strafe');
    expect(M[0].rule.mv).toBe(1);
  });

  it('傷が入った時刻から数え直す（傷が 0 の命中は数えない）', () => {
    const b = createBattle(GAME_DATA, only('hide'), only('hide'), 'blocks', 1, false),
      { ctx } = b;
    run(b, RULE.after + 1);
    expect(restless(ctx)).toBe(true);
    hurt(ctx, ctx.M[0], ctx.M[1], 0, 'main');
    expect(restless(ctx)).toBe(true);
    hurt(ctx, ctx.M[0], ctx.M[1], 5, 'main');
    expect(restless(ctx)).toBe(false);
    run(b, 1);
    expect(ctx.M.map((m) => m.act.mv)).toEqual(['hide', 'hide']);
  });

  it('手で動かしているマシンには掛からない', () => {
    const b = createBattle(GAME_DATA, only('hide'), only('hide'), 'blocks', 1, false),
      M = b.ctx.M;
    for (let f = 0; f < (RULE.after + 1) * FPS; f++) stepBattle(b, [[0, 0], null]);
    expect(M[0].act.mv).toBe('hold');
    expect(M[1].act.mv).toBe('approach');
  });
});

describe('膠着の長かった組み合わせ（宿題の例）', () => {
  // ADR-242 で膠着を再現した種 1 の初期位置。開始ガイドが固定された後も同じ物陰から試す。
  function originalPositions(data: GameData, st: string, a: string, bn: string): Battle {
    const battle = createBattle(data, npc(a), npc(bn), st, 1, false);
    battle.ctx.M[0].y = 325.41478811763227;
    battle.ctx.M[1].y = 256.2207005918026;
    return battle;
  }
  // 直す前は、どれも 40〜60 秒どちらにも傷が入らなかった組み合わせ
  const CASES: [string, string, string][] = [
    ['blocks', 'ドッカン改', 'ヨミスケ改'],
    ['blocks', 'ハネカエシ', 'イレカエ'],
    ['corridor', 'カクレンボ', 'イレカエ'],
    ['factory', 'カクレンボ', 'イレカエ'],
    ['town', 'オトリン改', 'イレカエ'],
    ['town', 'カクレンボ', 'ネライ'],
  ];
  for (const [st, a, bn] of CASES) {
    it(`${st} ${a} 対 ${bn}: 8 秒以上どちらにも傷が入らない時間がない`, () => {
      expect(longestQuiet(originalPositions(GAME_DATA, st, a, bn))).toBeLessThan(8);
    });
    it(`${st} ${a} 対 ${bn}: 左右対称のガイドから始めても最初の8秒以内に傷が入る`, () => {
      const battle = createBattle(GAME_DATA, npc(a), npc(bn), st, 1, false);
      run(battle, 8);
      expect(battle.ctx.M.some((m) => m.hp < m.s.hp)).toBe(true);
    });
  }
  it('決まりを外すと、同じ組み合わせで 40 秒以上傷が入らない', () => {
    expect(longestQuiet(originalPositions(OFF, 'corridor', 'カクレンボ', 'イレカエ'))).toBeGreaterThan(40);
  });

  // 回避と隠れ場所の選び方で軌道が変わる（ADR-264）。従来の種も長い膠着がないことを確認する。
  it.each([[...CASES[0], 1] as const, [...CASES[0], 81] as const, [...CASES[5], 1] as const])(
    '%s の固定位置で %s 対 %s の最長の無傷時間が8秒未満（種 %i）',
    (st, a, bn, seed) => {
      expect(longestQuiet(createBattle(GAME_DATA, npc(a), npc(bn), st, seed, false))).toBeLessThan(8);
    },
  );

  it('固定位置のドッカン改 対 ヨミスケ改は、種 3 では膠着の決まりが働く前に傷が入る', () => {
    const [st, a, bn] = CASES[0];
    const longest = (data: GameData) => longestQuiet(createBattle(data, npc(a), npc(bn), st, 3, false));
    const off = longest(OFF);
    expect(off).toBeLessThan(RULE.after);
    expect(longest(GAME_DATA)).toBe(off);
  });

  // 待ち続けられない決まりを外すと 4 秒を超えて無傷のまま待ってしまう組み合わせで比べる。
  it.each([[...CASES[0], 49] as const, [...CASES[4], 1] as const, [...CASES[5], 2] as const])(
    '%s の固定位置でも %s 対 %s の最長の無傷時間が短くなる（種 %i）',
    (st, a, bn, seed) => {
      const longest = (data: GameData) => longestQuiet(createBattle(data, npc(a), npc(bn), st, seed, false));
      const off = longest(OFF);
      expect(off).toBeGreaterThan(RULE.after);
      expect(longest(GAME_DATA)).toBeLessThan(off);
    },
  );
});

describe('撃ち筋の帯', () => {
  it('見通しの線は通るが、弾が柱の角に当たる位置では「通らない」と見る', () => {
    const b = createBattle(GAME_DATA, only('keep'), only('hold'), 'factory', 1, false),
      { ctx } = b,
      [me, en] = ctx.M,
      [cx, cy, cr] = ctx.solid[0],
      size = me.s.p.main.sh!.size,
      gap = GAME_DATA.rules.motion.clearShot!;
    // 柱の真横を、柱の縁から 2px だけ離れて通る線
    const y = cy + cr + 2;
    Object.assign(me, { x: cx - 150, y });
    Object.assign(en, { x: cx + 150, y });
    expect(size + gap).toBeGreaterThan(2);
    expect(laneClear(ctx, me, en)).toBe(false);
    // 帯の幅より離れれば通る
    me.y = en.y = cy + cr + size + gap + 1;
    expect(laneClear(ctx, me, en)).toBe(true);
    // 決まりがなければ、線が通るだけで「通る」（今までどおり）
    me.y = en.y = y;
    const off = createBattle(
      { ...GAME_DATA, rules: { ...GAME_DATA.rules, motion: { ...GAME_DATA.rules.motion, clearShot: undefined } } },
      only('keep'),
      only('hold'),
      'factory',
      1,
      false,
    ).ctx;
    expect(laneClear(off, me, en)).toBe(true);
  });
});
