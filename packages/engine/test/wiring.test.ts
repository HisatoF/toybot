// 機能接続テスト: 効果処理があるのに「装備→発動条件→効果適用」の接続・条件・範囲の欠陥で
// 機能しない問題（発射角の迂回、装置が装備だけでは発動しない等）を CI で検出するための一式。
// 仕様と実装が乖離している既知の欠陥は it.fails で固定する: 修正されるとこのテストが落ちるので、
// そのとき it.fails を外して通常のテストにすること（黙って直る／黙って壊れる、の両方を防ぐ）。
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build, Slot } from '@toybot/types';
import { createBattle, stats, stepBattle } from '../src';
import { faceMul, facingOK, turnFace } from '../src/facing';
import { aimPoint } from '../src/queries';
import type { Battle } from '../src/sim';
import type { Machine } from '../src/state';
import type { World } from '../src/world';

const P = GAME_DATA.parts;
const SLOTS: Slot[] = ['main', 'sub', 'device', 'legs', 'defense'];

/** その場に留まり、指定のチップだけを持つ構成 */
const build = (over: Partial<Build> = {}): Build => ({
  ...DEFAULT_BUILD,
  name: 't',
  frame: 'M',
  main: 'blaster',
  sub: 'none',
  device: 'none',
  legs: 'dash',
  defense: 'none',
  chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] },
  ...over,
});
const at = (m: Machine, x: number, y: number) => {
  m.x = x;
  m.y = y;
  m.vx = m.vy = m.kbx = m.kby = 0;
};
/** A(200,300) と B(400,300) を向かい合わせに置く。B は手で止める */
function duel(a: Build, b: Build = build({ main: 'hammer' }), stage: 'open' | 'blocks' = 'open') {
  const B = createBattle(GAME_DATA, a, b, stage, 5, true);
  at(B.ctx.M[0], 200, 300);
  at(B.ctx.M[1], 400, 300);
  B.ctx.M[0].face = 0;
  B.ctx.M[1].face = Math.PI;
  return { b: B, ctx: B.ctx, M: B.ctx.M };
}
const HOLD: Parameters<typeof stepBattle>[1] = [
  [0, 0],
  [0, 0],
];
const run = (b: Battle, sec: number) => {
  for (let k = 0; k < Math.round(sec / b.ctx.dt); k++) stepBattle(b, HOLD);
};

describe('データ整合: 定義とコード側の表記の漏れ', () => {
  it('全パーツに名前と説明があり、枠ごとの必須項目がそろっている', () => {
    const bad: string[] = [];
    for (const s of SLOTS)
      for (const [k, p] of Object.entries(P[s])) {
        if (!p.name || !p.d) bad.push(`${s}.${k}: 名前か説明がない`);
        if (k === 'none') continue;
        if ((s === 'main' || s === 'sub') && !(p.range && p.cd && p.dmg)) bad.push(`${s}.${k}: range/cd/dmg がない`);
        if (s === 'device' && !(p.act === 'place' && p.max && p.cd)) bad.push(`${s}.${k}: act/max/cd がない`);
      }
    expect(bad).toEqual([]);
  });

  it('パーツが足す行動は実在し、装備すると使える行動一覧に入る', () => {
    const bad: string[] = [];
    for (const s of SLOTS)
      for (const [k, p] of Object.entries(P[s])) {
        if (!p.act) continue;
        if (!GAME_DATA.actions[p.act]) bad.push(`${s}.${k}: 行動 ${p.act} がない`);
        else if (!stats(GAME_DATA, build({ [s]: k })).acts.includes(p.act))
          bad.push(`${s}.${k}: 装備しても行動 ${p.act} が使える一覧に入らない`);
      }
    expect(bad).toEqual([]);
  });

  // 既知の欠陥: actions.place の need が装置4種のみで、おとり・ばね床・どっかん地雷・ロケット砲台が漏れている。
  // 修正 PR で need を全装置に直したら、it.fails を外すこと。
  it.fails('行動「設置物を置く」の need が全装置を指している', () => {
    const need = GAME_DATA.actions.place.need ?? '';
    const missing = Object.entries(P.device)
      .filter(([k]) => k !== 'none')
      .filter(([, p]) => !need.includes(p.name) && !need.split('・').some((w) => w && p.name.includes(w)))
      .map(([k]) => k);
    expect(missing).toEqual([]);
  });

  it('装置の説明に、設置チップが要ることが書いてある', () => {
    // 装備だけでは発動しない接続欠落の再発防止。説明文側の明示を固定する。
    // 現行の説明文には無いので、まずは「書かれていない装置の一覧」を既知として固定し、増えたら落ちる。
    const silent = Object.entries(P.device)
      .filter(([k, p]) => k !== 'none' && !/チップ|設置物/.test(p.d ?? ''))
      .map(([k]) => k)
      .sort();
    expect(silent).toEqual(['bigmine', 'chaff', 'decoy', 'magnet', 'mine', 'rocketpod', 'spring', 'turret']);
  });
});

describe('全パーツ接続: 装備→発動→効果', () => {
  it('主武器は全種、射程内で撃つ（近接は接近して振る）', () => {
    const silent: string[] = [];
    for (const k of Object.keys(P.main)) {
      const melee = !!P.main[k].melee;
      const { b, M } = duel(
        build({
          main: k,
          chips: { mv: [{ if: 'always', do: melee ? 'approach' : 'hold' }], at: [], df: [] },
        }),
      );
      // 既定の距離200は、射程180のばらまきショットには射程外で、撃てないのが仕様通り。
      // 「射程内で撃つ」前提に合わせ、非近接は相手を射程内（距離は最大200）へ置き直す。
      if (!melee) at(M[1], 200 + Math.min(200, (P.main[k].range ?? 200) - 20), 300);
      // 接近する構成は手で止めない（B だけ止める）。撃てたらそこで十分なので打ち切る
      for (let i = 0; i < 30 * 8 && M[0].shots === 0; i++) stepBattle(b, melee ? [null, [0, 0]] : HOLD);
      if (M[0].shots === 0) silent.push(k);
    }
    expect(silent).toEqual([]);
  });

  it('サブ武器は全種、射程内で撃つ（締めの一発はチップで撃つ）', () => {
    const silent: string[] = [];
    for (const k of Object.keys(P.sub)) {
      if (k === 'none') continue;
      const chips =
        k === 'shime'
          ? { mv: [{ if: 'always', do: 'hold' }], at: [{ if: 'always', do: 'finish' }], df: [] }
          : { mv: [{ if: 'always', do: 'hold' }], at: [], df: [] };
      // 主武器は届かない近接にして、shots の増加がサブ武器の発射だけを指すようにする
      const { b, M } = duel(build({ main: 'hammer', sub: k, chips: chips as Build['chips'] }));
      run(b, 8);
      if (M[0].shots === 0) silent.push(k);
    }
    expect(silent).toEqual([]);
  });

  it('装置は全種、設置チップがあれば置ける。チップがなければ置けない（接続の前提を固定）', () => {
    const lists = (ctx: World) =>
      ctx.mines.length + ctx.magnets.length + ctx.chaffs.length + ctx.turrets.length + ctx.decoys.length;
    for (const k of Object.keys(P.device)) {
      if (k === 'none') continue;
      const withChip = duel(
        build({
          device: k,
          chips: { mv: [{ if: 'always', do: 'hold' }], at: [{ if: 'always', do: 'place' }], df: [] },
        }),
      );
      let placed = 0;
      for (let i = 0; i < 30 * 3; i++) {
        stepBattle(withChip.b, HOLD);
        placed = Math.max(placed, lists(withChip.ctx));
      }
      expect([k, placed > 0]).toEqual([k, true]);

      const noChip = duel(build({ device: k }));
      run(noChip.b, 3);
      expect([k, lists(noChip.ctx), noChip.M[0].uses]).toEqual([k, 0, 0]);
    }
  });

  it('攻撃チップは上から1枚だけ選ばれる（優先順位の仕様を固定）', () => {
    const { b, M } = duel(
      build({
        device: 'mine',
        chips: {
          mv: [{ if: 'always', do: 'hold' }],
          at: [
            { if: 'always', do: 'focus' },
            { if: 'always', do: 'place' },
          ],
          df: [],
        },
      }),
    );
    stepBattle(b, HOLD);
    // 1フレーム目は上の集中射撃が選ばれ、設置は選ばれない
    expect(M[0].act.at).toBe('focus');
    expect(M[0].fired.at[1]).toBe(0);
    // 集中の再使用待ちの間は、下の設置が選ばれて置ける
    run(b, 3);
    expect(M[0].fired.at[1]).toBeGreaterThan(0);
  });
});

describe('発射角制約: 全発射経路', () => {
  it('主武器の通常発射は、砲の向きの外では出ない', () => {
    const { b, M } = duel(build());
    M[0].face = Math.PI; // 相手と反対向き
    M[0].cd = 0;
    stepBattle(b, HOLD);
    expect(M[0].shots).toBe(0);
  });

  // 既知の迂回経路。発射角統一の修正が入ったら it.fails を外すこと。
  it.fails('サブ武器も、砲の向きの外では撃たない', () => {
    const { b, M } = duel(build({ main: 'hammer', sub: 'missile' }));
    M[0].face = Math.PI;
    M[0].scd = 0;
    run(b, 1);
    expect(M[0].shots).toBe(0);
  });

  it.fails('連射の残弾も、砲の向きの外では出ない', () => {
    const { b, M } = duel(build());
    M[0].face = Math.PI;
    M[0].burstLeft = 2;
    M[0].burstT = 0;
    stepBattle(b, HOLD);
    expect(M[0].shots).toBe(0);
  });

  it.fails('溜め終わりの一発も、砲の向きの外では出ない', () => {
    const { b, M } = duel(build({ main: 'rifle' }));
    M[0].face = Math.PI;
    M[0].pendingShot = 'fire';
    M[0].aimX = 400;
    M[0].aimY = 300;
    stepBattle(b, HOLD);
    expect(M[0].shots).toBe(0);
  });

  // 跳弾は主武器の通常発射そのものなので、現行でも発射角制約を通る（CIで確認済み）。
  it('跳弾も、砲の向きの外では出ない', () => {
    const { b, M } = duel(build({ main: 'bounce' }), build({ main: 'hammer' }), 'blocks');
    M[0].face = Math.PI;
    M[0].cd = 0;
    stepBattle(b, HOLD);
    expect(M[0].shots).toBe(0);
  });

  it.fails('締めの一発も、砲の向きの外では出ない', () => {
    const { b, M } = duel(
      build({
        main: 'hammer',
        sub: 'shime',
        chips: { mv: [{ if: 'always', do: 'hold' }], at: [{ if: 'always', do: 'finish' }], df: [] },
      }),
    );
    M[0].face = Math.PI;
    M[0].scd = 0;
    stepBattle(b, HOLD);
    expect(M[0].shots).toBe(0);
  });

  it('旋回は大きさ別で、横・背後の倍率が効く', () => {
    const F = GAME_DATA.rules.facing!;
    const ctx = { facing: F, dt: 1 / 30 } as unknown as World;
    const mach = (turn: number): Machine =>
      ({ x: 300, y: 300, face: 0, s: { r: 17, f: { turn } } }) as unknown as Machine;
    const fr = GAME_DATA.frames;
    expect(fr.S.turn!).toBeGreaterThan(fr.M.turn!);
    expect(fr.M.turn!).toBeGreaterThan(fr.L.turn!);
    for (const size of ['S', 'M', 'L'] as const) {
      const m = mach(fr[size].turn!);
      turnFace(ctx, m, 200, 300);
      expect(m.face!).toBeCloseTo((fr[size].turn! * Math.PI) / 180 / 30, 6);
      expect(facingOK(ctx, m, 200, 300)).toBe(false);
    }
    const m = mach(fr.M.turn!);
    expect(faceMul(ctx, m, 400, 300)).toEqual([1, 0]);
    expect(faceMul(ctx, m, 300, 400)).toEqual([F.side, 1]);
    expect(faceMul(ctx, m, 200, 300)).toEqual([F.back, 2]);
    expect(F.side).toBeGreaterThan(1);
    expect(F.back).toBeGreaterThan(F.side);
  });
});

describe('おとりとチャフ: 身代わりの範囲と自傷仕様', () => {
  it('おとりが射程内にあれば狙いがそちらへ向き、射程外では向かない', () => {
    const { ctx, M } = duel(build());
    ctx.decoys.push({ x: 350, y: 300, o: 1, life: 3 });
    const aim = aimPoint(ctx, M[0], M[1], 260);
    expect([aim.x, aim.y]).toEqual([350, 300]);
    expect(aimPoint(ctx, M[0], M[1], 100)).toBe(M[1]);
  });

  it('おとりに当たった相手の弾は止まる', () => {
    const { b, ctx, M } = duel(build(), build({ main: 'hammer' }));
    ctx.decoys.push({ x: 300, y: 300, o: 1, life: 3 });
    const hp = M[1].hp;
    run(b, 2);
    expect(M[0].shots).toBeGreaterThan(0);
    expect(M[1].hp).toBe(hp);
  });

  it('チャフの雲の中では自分の弾も消える（自傷仕様の固定）', () => {
    const { b, ctx, M } = duel(build(), build({ main: 'hammer' }));
    ctx.chaffs.push({ x: 200, y: 300, o: 0, life: 5, rad: 75 });
    const hp = M[1].hp;
    run(b, 2);
    expect(M[0].shots).toBeGreaterThan(0);
    expect(M[1].hp).toBe(hp);
    // 雲が消えれば届く
    ctx.chaffs.length = 0;
    M[0].cd = 0;
    run(b, 2);
    expect(M[1].hp).toBeLessThan(hp);
  });
});
