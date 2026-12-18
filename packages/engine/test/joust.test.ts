// ワンオフ機体「ナイト号」のそろいのパーツ（ADR-277）の仕組みを固定する
import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import { createBattle, stepBattle } from '../src';
import { hurt } from '../src/combat';
import { joustMul, lungeSpec } from '../src/joust';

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
/** 左の a（x=150）が右を向き、右の t が gap だけ離れて向かい合う。クリティカルは出さない */
function pair(a: Build, t: Build, gap = 150) {
  const B = createBattle(GAME_DATA, a, t, 'open', 5, false);
  const [m, e] = B.ctx.M;
  for (const k of B.ctx.M) k.vx = k.vy = k.kbx = k.kby = 0;
  m.x = 150;
  m.y = e.y = 300;
  e.x = 150 + gap;
  m.head = m.face = 0;
  e.head = e.face = Math.PI;
  m.cd = 0;
  B.ctx.crit = null;
  return { B, ctx: B.ctx, m, e };
}
const knight = (over: Partial<Build> = {}) =>
  build({
    main: 'lance',
    legs: 'gallop',
    defense: 'crest',
    chips: { mv: [{ if: 'always', do: 'hold' }], at: [{ if: 'always', do: 'lunge' }], df: [] },
    ...over,
  });
const J = GAME_DATA.parts.main.lance.joust!;
/** ナイト号（M）のギャロップホイールの、次の踏み込みまで。読まれた時の立て直し（miss）は、これより長い */
const GALLOP_CD = GAME_DATA.parts.legs.gallop.bonus!.gallop!.cd;

describe('いっきうちランス', () => {
  it('読まれた時の立て直しは、足回りの間より長い', () => {
    expect(J.miss).toBeGreaterThan(GALLOP_CD);
  });
  it('助走の倍率: 走らずに当てると low、span 以上走ると max、間は直線', () => {
    const { m } = pair(knight(), build());
    const at = (run: number, lunging = true) => {
      m.runX = m.x - run;
      m.runY = m.y;
      m.lungeT = lunging ? 0.3 : 0;
      return joustMul(m, false);
    };
    expect(at(0)).toBeCloseTo(J.low, 6);
    expect(at(J.span / 2)).toBeCloseTo((J.low + J.max) / 2, 6);
    expect(at(J.span * 3)).toBeCloseTo(J.max, 6);
    // 踏み込まずに当てた一撃は、走らずに当てた扱い
    expect(at(J.span, false)).toBeCloseTo(J.low, 6);
    // 助走は 1 回の一撃で使い切る
    expect(m.runX).toBeUndefined();
  });
  it('遠くから突っ込むと、槍先が届いた所で突いて深く入り、相手の横を走り抜ける', () => {
    const still = build({ frame: 'L' });
    const far = pair(knight(), still, 160);
    let hitAt = -1,
      hits = 0;
    for (let i = 0; i < 40; i++) {
      const hp = far.e.hp;
      stepBattle(far.B);
      // 押された分は数えない（走り抜けるかどうかだけを見る）
      far.e.x = 310;
      far.e.y = 300;
      far.e.kbx = far.e.kby = 0;
      if (far.e.hp < hp) {
        hits++;
        if (hitAt < 0) hitAt = Math.hypot(far.e.x - far.m.x, far.e.y - far.m.y);
      }
    }
    // 届いた瞬間（槍の長さ＋相手の体）で 1 回だけ当たる。体が触れ合う距離（2 台の半径＋8）までは寄らない
    expect(hits).toBe(1);
    expect(hitAt).toBeGreaterThan(far.m.s.r + far.e.s.r + 8);
    // 突いたあとも止まらず、相手の向こう側へ抜ける（体は重ならない）
    expect(far.m.x).toBeGreaterThan(far.e.x);
    expect(Math.hypot(far.e.x - far.m.x, far.e.y - far.m.y)).toBeGreaterThanOrEqual(far.m.s.r + far.e.s.r - 1);
    const deep = far.e.s.hp - far.e.hp;
    // 槍が届く近さから踏み込むと助走がなく、浅い
    const near = pair(knight(), still, 75);
    for (let i = 0; i < 40 && near.e.hp >= near.e.s.hp; i++) stepBattle(near.B);
    const shallow = near.e.s.hp - near.e.hp;
    expect(shallow).toBeGreaterThan(0);
    expect(deep).toBeGreaterThan(shallow * 2);
  });
  it('構えた盾に前からはじかれると、助走が無駄になり、次の踏み込みまでが長くなる', () => {
    const run = (guarding: boolean) => {
      // 相手は動かず、盾を構えたまま（または構えないまま）受ける
      const df = guarding ? [{ if: 'always' as const, do: 'guard' as const }] : [];
      const foe = build({ frame: 'L', defense: 'shield', chips: { mv: [{ if: 'always', do: 'hold' }], at: [], df } });
      const { B, m, e } = pair(knight(), foe, 160);
      let dealt = 0;
      for (let i = 0; i < 40 && !dealt; i++) {
        const hp = e.hp;
        stepBattle(B);
        dealt = hp - e.hp;
      }
      return { dealt, cd: m.lungeCd };
    };
    const open = run(false),
      parried = run(true);
    expect(open.dealt).toBeGreaterThan(0);
    // はじかれた一撃は、走らずに当てた威力（low 倍）を、さらに盾が減らす
    expect(parried.dealt).toBeLessThan(open.dealt * (J.low / J.max) * 0.6);
    // 当てたあとは足回りの間（ギャロップホイール）で次が出せる。はじかれると miss 秒まで戻る
    expect(open.cd).toBeLessThan(GALLOP_CD);
    expect(parried.cd).toBeGreaterThan(J.miss - 0.1);
  });
  it('回避でよけられると、次の踏み込みまでが長くなる。ただの空振りでは長くならない', () => {
    const run = (dodging: boolean) => {
      const { B, m, e } = pair(knight(), build({ frame: 'L' }), 160);
      let cd = 0;
      for (let i = 0; i < 40; i++) {
        if (dodging) e.dodgeT = 0.2;
        const shots = m.shots;
        stepBattle(B);
        if (m.shots > shots) {
          cd = m.lungeCd;
          break;
        }
      }
      return { cd, hp: e.hp, full: e.s.hp };
    };
    const hit = run(false),
      dodged = run(true);
    expect(dodged.hp).toBe(dodged.full);
    expect(hit.hp).toBeLessThan(hit.full);
    expect(dodged.cd).toBeGreaterThan(J.miss - 0.1);
    expect(hit.cd).toBeLessThan(GALLOP_CD);
  });
  it('突っ込む間は曲がれない: 溜めのあとで遠くへ動いた相手には当たらず、行き過ぎる', () => {
    const { B, m, e } = pair(knight(), build({ frame: 'S' }), 190);
    let moved = false,
      head: number | undefined;
    for (let i = 0; i < 45; i++) {
      stepBattle(B);
      if (m.lungeT > 0 && !moved) {
        e.y += 160;
        moved = true;
        head = m.head;
      }
      if (m.lungeT > 0) expect(m.head).toBeCloseTo(head!, 9);
    }
    expect(moved).toBe(true);
    expect(e.hp).toBe(e.s.hp);
    expect(m.x).toBeGreaterThan(e.x - 40);
    // 空振りでは立て直しはのびない（足回りの間のまま）
    expect(m.lungeCd).toBeLessThan(GALLOP_CD);
  });
});

describe('ギャロップホイール', () => {
  it('踏み込みが速く、次の踏み込みまでが短い', () => {
    const plain = pair(build({ main: 'hammer' }), build());
    expect(lungeSpec(plain.m)).toEqual([2.5, 3.5]);
    const g = pair(build({ main: 'hammer', legs: 'gallop' }), build());
    const [v, cd] = lungeSpec(g.m);
    expect(v).toBeGreaterThan(2.5);
    expect(cd).toBeLessThan(3.5);
  });
});

describe('もんしょうシールド', () => {
  const taken = (set: (t: ReturnType<typeof pair>['e']) => void, from: 'front' | 'back' = 'front', kind = 'main') => {
    const { ctx, m, e } = pair(build(), knight());
    if (from === 'back') e.head = 0;
    set(e);
    const hp = e.hp;
    hurt(ctx, m, e, 40, kind);
    return hp - e.hp;
  };
  const k = GAME_DATA.parts.defense.crest.bonus!.tilt!;
  it('踏み込みの溜めと踏み込みの間だけ、前から来る傷が減る', () => {
    const open = taken(() => {});
    const wind = taken((e) => {
      e.windT = 0.3;
      e.windAct = 'lunge';
    });
    const dash = taken((e) => (e.lungeT = 0.3));
    expect(wind).toBeLessThan(open * (k + 0.05));
    expect(dash).toBeCloseTo(wind, 5);
    // ほかの溜め（設置など）の間は守らない
    const place = taken((e) => {
      e.windT = 0.3;
      e.windAct = 'place';
    });
    expect(place).toBeCloseTo(open, 5);
  });
  it('後ろからの傷と地雷は減らせない', () => {
    const dashing = (e: ReturnType<typeof pair>['e']) => (e.lungeT = 0.3);
    expect(taken(dashing, 'back')).toBeGreaterThan(taken(dashing) * 2);
    expect(taken(dashing, 'front', 'mine')).toBeCloseTo(
      taken(() => {}, 'front', 'mine'),
      5,
    );
  });
});
