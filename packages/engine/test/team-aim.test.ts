// チーム戦の作戦（ADR-201）: 狙いの札（Build.aims）と、チーム向けの条件（conditions.json の分類「チーム」）
import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS } from '@toybot/data';
import type { AimChip, Build } from '@toybot/types';
import { createBattle, sim, stepBattle } from '../src';
import { cond } from '../src/chips';

const npc = (k: number): Build => structuredClone(NPCS[k % NPCS.length]);
const withAims = (b: Build, aims: AimChip[]): Build => ({ ...b, aims });
/** 2 対 2 を用意する（0・2 が A チーム、1・3 が B チーム）。aims は 0 番（自分）の狙いの札 */
const battle = (aims?: AimChip[], seed = 7) =>
  createBattle(GAME_DATA, aims ? withAims(npc(0), aims) : npc(0), npc(1), 'open', seed, false, [npc(2), npc(3)]);
/**
 * 4 台を並べ直す: 1 番を自分（0 番）のすぐ右、味方（2 番）を自分の gap 下、3 番を味方のすぐ右に置く。
 * 1 番は自分を、3 番は味方を狙う並びになる。gap が小さければ、3 番は自分からも届く範囲にいる
 */
function line(M: { x: number; y: number }[], gap = 100): void {
  M[0].x = 200;
  M[0].y = 120;
  M[1].x = 240;
  M[1].y = 120;
  M[2].x = 200;
  M[2].y = 120 + gap;
  M[3].x = 240;
  M[3].y = 120 + gap;
}
const TEAM_CONDS = Object.entries(GAME_DATA.conditions)
  .filter(([, c]) => c.g === 'チーム')
  .map(([k]) => k);

describe('狙いの札', () => {
  it('札が無ければ、近い敵を狙う（今までどおり）。空の札も同じ結果', () => {
    const run = (b: Build) => sim(GAME_DATA, b, npc(1), 'open', 11, true, undefined, [npc(2), npc(3)]);
    const a = run(npc(0)),
      b = run(withAims(npc(0), []));
    expect(b.win).toBe(a.win);
    expect(b.t).toBe(a.t);
    expect(JSON.stringify(b.F[b.F.length - 1])).toBe(JSON.stringify(a.F[a.F.length - 1]));
  });

  it('1 対 1 では、狙いの札があっても結果は変わらない', () => {
    const plain = sim(GAME_DATA, npc(0), npc(1), 'open', 5, true),
      aimed = sim(GAME_DATA, withAims(npc(0), [{ if: 'always', to: 'weak' }]), npc(1), 'open', 5, true);
    expect(aimed.win).toBe(plain.win);
    expect(aimed.t).toBe(plain.t);
    expect(JSON.stringify(aimed.F)).toBe(JSON.stringify(plain.F));
  });

  it('弱っている敵: 耐久の割合がはっきり少ない敵へ狙いを替える。差が小さい間は替えない', () => {
    const b = battle([{ if: 'always', to: 'weak' }]),
      M = b.ctx.M;
    stepBattle(b);
    const first = M[0].tg as number,
      other = first === 1 ? 3 : 1;
    // 差が遊び幅（weakBand）より小さい: 替えない
    M[other].hp = M[other].s.hp * 0.95;
    M[first].hp = M[first].s.hp;
    stepBattle(b);
    expect(M[0].tg).toBe(first);
    // はっきり弱った: 替える
    M[other].hp = M[other].s.hp * 0.4;
    stepBattle(b);
    expect(M[0].tg).toBe(other);
  });

  it('味方と同じ敵: 味方が狙っている敵を狙う', () => {
    const b = battle([{ if: 'always', to: 'mate' }]),
      M = b.ctx.M;
    for (let k = 0; k < 3; k++) stepBattle(b);
    // 味方（2 番）は 3 番を狙う。自分（0 番）に近いのは 1 番だが、味方と同じ 3 番を狙う
    line(M);
    for (let k = 0; k < 2; k++) stepBattle(b);
    expect(M[2].tg).toBe(3);
    expect(M[0].tg).toBe(3);
  });

  it('味方を狙っている敵: 味方を狙う敵がいれば、その敵を狙う', () => {
    const b = battle([{ if: 'always', to: 'cover' }]),
      M = b.ctx.M;
    stepBattle(b);
    line(M);
    for (let k = 0; k < 2; k++) stepBattle(b);
    expect(M[3].tg).toBe(2);
    expect(M[0].tg).toBe(3);
  });

  it('届く範囲（近い敵までの距離 + rules.team.reach）の外の敵は選ばない。近い敵を狙う', () => {
    for (const to of ['weak', 'mate', 'cover'] as const) {
      const b = battle([{ if: 'always', to }]),
        M = b.ctx.M;
      stepBattle(b);
      // 3 番（味方を狙っていて、弱っている）を、届く範囲の外へ置く
      line(M, b.ctx.teamRule.reach + 200);
      M[3].hp = M[3].s.hp * 0.3;
      for (let k = 0; k < 2; k++) stepBattle(b);
      expect(M[2].tg, to).toBe(3);
      expect(M[0].tg, to).toBe(1);
    }
  });

  it('条件つきの札: 条件が成り立たない間は近い敵、成り立つと札の狙い方になる', () => {
    const b = battle([{ if: 'mhp50', to: 'cover' }]),
      M = b.ctx.M;
    stepBattle(b);
    line(M);
    for (let k = 0; k < 2; k++) stepBattle(b);
    expect(M[0].tg).toBe(1);
    M[2].hp = M[2].s.hp * 0.4;
    stepBattle(b);
    expect(M[0].tg).toBe(3);
  });

  it('同じ入力なら同じ結果になる（狙いの札つき）', () => {
    const aims: AimChip[] = [
      { if: 'mhp50', to: 'cover' },
      { if: 'always', to: 'weak' },
    ];
    const run = () => sim(GAME_DATA, withAims(npc(4), aims), npc(9), 'open', 21, true, undefined, [npc(12), npc(17)]);
    const a = run(),
      b = run();
    expect(b.win).toBe(a.win);
    expect(JSON.stringify(b.F[b.F.length - 1])).toBe(JSON.stringify(a.F[a.F.length - 1]));
  });
});

describe('チーム向けの条件', () => {
  it('データに 7 つある', () => {
    expect(TEAM_CONDS.sort()).toEqual(['edown', 'enear2', 'focused', 'mdown', 'mfar', 'mfocused', 'mhp50']);
  });

  it('1 対 1 では、どれも成り立たない', () => {
    const b = createBattle(GAME_DATA, npc(0), npc(1), 'open', 3, false),
      [me, en] = b.ctx.M;
    for (let k = 0; k < 30; k++) stepBattle(b);
    me.hp = 1;
    for (const c of TEAM_CONDS) expect(cond(b.ctx, c, me, en, 100), c).toBe(false);
  });

  it('味方の耐久・味方が倒れた・敵が残り 1 台', () => {
    const b = battle(),
      ctx = b.ctx,
      M = ctx.M;
    stepBattle(b);
    const is = (c: string) => cond(ctx, c, M[0], M[1], 100);
    expect(is('mhp50')).toBe(false);
    expect(is('mdown')).toBe(false);
    expect(is('edown')).toBe(false);
    M[2].hp = M[2].s.hp * 0.5;
    expect(is('mhp50')).toBe(true);
    M[2].hp = 0;
    expect(is('mhp50')).toBe(false);
    expect(is('mdown')).toBe(true);
    M[3].hp = 0;
    expect(is('edown')).toBe(true);
  });

  it('狙われている数・味方との距離・敵 2 台との距離', () => {
    const b = battle(),
      ctx = b.ctx,
      M = ctx.M;
    stepBattle(b);
    const is = (c: string, who = 0) => cond(ctx, c, M[who], M[1], 100);
    M[1].tg = 0;
    M[3].tg = 0;
    expect(is('focused')).toBe(true);
    expect(is('mfocused')).toBe(false);
    expect(is('mfocused', 2)).toBe(true);
    M[3].tg = 2;
    expect(is('focused')).toBe(false);
    // 味方と離れている
    M[2].x = M[0].x;
    M[2].y = M[0].y + 100;
    expect(is('mfar')).toBe(false);
    M[2].y = M[0].y + ctx.teamRule.mateFar + 60;
    expect(is('mfar')).toBe(true);
    // 敵が 2 台とも近い
    for (const k of [1, 3]) {
      M[k].x = M[0].x + 80;
      M[k].y = M[0].y + (k - 2) * 40;
    }
    expect(is('enear2')).toBe(true);
    M[3].x = M[0].x + ctx.teamRule.bothNear + 120;
    expect(is('enear2')).toBe(false);
  });
});
