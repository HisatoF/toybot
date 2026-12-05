import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_BUILD } from '@toybot/data';
import type { Loot } from '@toybot/economy';
import type { Build } from '@toybot/types';
import {
  addMachine,
  dropMachine,
  freeName,
  heldByOthers,
  keepMachine,
  machines,
  MAX_MACHINES,
  nameFor,
  NAME_MAX,
  refit,
  renameMachine,
  resetMachines,
  sanitizeMachines,
  useMachine,
} from './machines';

const named = (name: string, more: Partial<Build> = {}): Build => ({
  ...structuredClone(DEFAULT_BUILD),
  ...more,
  name,
});

describe('マシンの名前（名前で見分ける）', () => {
  it('かぶらない名前はそのまま。かぶるなら後ろに番号を付ける', () => {
    expect(freeName(['A'], 'B')).toBe('B');
    expect(freeName(['はやぶさ'], 'はやぶさ')).toBe('はやぶさ 2');
    expect(freeName(['はやぶさ', 'はやぶさ 2'], 'はやぶさ')).toBe('はやぶさ 3');
    // 番号の付いた名前を写したら、次の番号
    expect(freeName(['はやぶさ', 'はやぶさ 2'], 'はやぶさ 2')).toBe('はやぶさ 3');
    // 数字で終わるだけの名前は、番号とは見ない
    expect(freeName(['R2'], 'R2')).toBe('R2 2');
  });

  it('長い名前は、番号が入るように切る', () => {
    const long = 'あ'.repeat(NAME_MAX);
    const got = freeName([long], long);
    expect(got).toHaveLength(NAME_MAX);
    expect(got.endsWith(' 2')).toBe(true);
  });
});

describe('控えの読み込み', () => {
  const me = named('マイマシン');

  it('保存が無い・壊れているなら、今のマシンの 1 台だけ', () => {
    for (const x of [null, 3, 'x', {}, { cur: 0 }, { list: 'x' }])
      expect(sanitizeMachines(x, me)).toEqual({ cur: 0, list: [me] });
  });

  it('今のマシンは、前からの保存（current）を正にする', () => {
    const got = sanitizeMachines({ cur: 1, list: [named('A'), named('古い'), named('B')] }, me);
    expect(got.cur).toBe(1);
    expect(got.list.map((b) => b.name)).toEqual(['A', 'マイマシン', 'B']);
  });

  it('使えない構成は捨てる。今のマシンの番号はずれない', () => {
    const bad = { ...named('こわれた'), main: 'そんな武器はない' };
    const got = sanitizeMachines({ cur: 2, list: [named('A'), bad, named('古い'), null] }, me);
    expect(got.list.map((b) => b.name)).toEqual(['A', 'マイマシン']);
    expect(got.cur).toBe(1);
  });

  it('同じ名前は付け直す（今のマシンの名前が先）', () => {
    const got = sanitizeMachines({ cur: 1, list: [named('マイマシン'), named('x'), named('マイマシン')] }, me);
    expect(got.list.map((b) => b.name)).toEqual(['マイマシン 2', 'マイマシン', 'マイマシン 3']);
  });

  it('数は上限まで。今のマシンは残す', () => {
    const many = Array.from({ length: MAX_MACHINES + 3 }, (_, i) => named(`M${i}`));
    const got = sanitizeMachines({ cur: MAX_MACHINES + 2, list: many }, me);
    expect(got.list).toHaveLength(MAX_MACHINES);
    expect(got.list[got.cur].name).toBe('マイマシン');
  });
});

describe('控えを足す・替える・消す', () => {
  beforeEach(() => {
    resetMachines();
    keepMachine(named('一号'));
  });

  it('足すと、今のマシンの写しが別の名前で増える。今のマシンは替わらない', () => {
    const i = addMachine();
    const m = machines();
    expect(i).toBe(1);
    expect(m.cur).toBe(0);
    expect(m.list.map((b) => b.name)).toEqual(['一号', '一号 2']);
    expect(m.list[1]).not.toBe(m.list[0]);
    expect({ ...m.list[1], name: '一号' }).toEqual(m.list[0]);
  });

  it('上限を超えては足せない', () => {
    for (let n = 1; n < MAX_MACHINES; n++) expect(addMachine()).toBe(n);
    expect(addMachine()).toBe(-1);
    expect(machines().list).toHaveLength(MAX_MACHINES);
  });

  it('替えたあとの組み替えは、替えた先のマシンにだけ残る', () => {
    addMachine();
    expect(useMachine(1).name).toBe('一号 2');
    keepMachine({ ...machines().list[1], frame: 'S' });
    expect(machines().list.map((b) => b.frame)).toEqual([DEFAULT_BUILD.frame, 'S']);
  });

  it('名前は、ほかのマシンとかぶらないように付く', () => {
    addMachine();
    expect(nameFor('一号 2')).toBe('一号 3');
    expect(nameFor('  ')).toBe('一号');
    renameMachine(1, '一号');
    expect(machines().list[1].name).toBe('一号 2');
    renameMachine(1, 'はやぶさ');
    expect(machines().list[1].name).toBe('はやぶさ');
  });

  it('今のマシンと、最後の 1 台は消せない。前のマシンを消すと、今の番号は 1 つ詰まる', () => {
    expect(dropMachine(0)).toBe(false);
    addMachine();
    addMachine();
    useMachine(2);
    expect(dropMachine(2)).toBe(false);
    expect(dropMachine(0)).toBe(true);
    expect(machines().cur).toBe(1);
    expect(machines().list.map((b) => b.name)).toEqual(['一号 2', '一号 3']);
  });
});

describe('拾い物（癖つきのパーツ）と控え', () => {
  const part = DEFAULT_BUILD.main;
  const loot = (id: number, opts: string[], ench?: Loot['ench']): Loot => ({
    id,
    slot: 'main',
    part,
    opts,
    ...(ench ? { ench } : {}),
  });
  const e1 = [{ k: 'dmg', v: 3 }] as unknown as NonNullable<Loot['ench']>;
  const e2 = [{ k: 'dmg', v: 5 }] as unknown as NonNullable<Loot['ench']>;

  it('替える時、エンチャントは今持っている物の値になる', () => {
    const b = named('控え', { opts: { main: ['q1'] }, ench: { main: e1 } });
    expect(refit(b, [loot(1, ['q1'], e2)]).ench?.main).toEqual(e2);
    // エンチャントを外した物なら、構成からも外れる
    expect(refit(b, [loot(1, ['q1'])]).ench?.main).toBeUndefined();
    // 同じエンチャントの物を持っていれば、そのまま
    expect(refit(b, [loot(1, ['q1'], e2), loot(2, ['q1'], e1)]).ench?.main).toEqual(e1);
  });

  it('替える時、持っていない癖は外れる', () => {
    const b = named('控え', { opts: { main: ['q1'] } });
    expect(refit(b, []).opts?.main).toBeUndefined();
    expect(refit(b, [loot(1, ['q1'])]).opts?.main).toEqual(['q1']);
  });

  it('控えが付けている拾い物は、ほかに同じ物が無ければ分解できない', () => {
    const one = loot(1, ['q1']);
    const m = { cur: 0, list: [named('今'), named('控え', { opts: { main: ['q1'] } })] };
    expect(heldByOthers(m, one, [one])).toBe(true);
    // 同じ物を 2 つ持っていれば、1 つは分解できる
    expect(heldByOthers(m, one, [one, loot(2, ['q1'])])).toBe(false);
    // 今のマシンだけが付けている物は、ここでは止めない（今のマシンの分は、前からの決まりで止める）
    expect(heldByOthers({ cur: 1, list: m.list }, one, [one])).toBe(false);
    // 癖の違う物は別の物
    expect(heldByOthers(m, loot(3, ['q2']), [one, loot(3, ['q2'])])).toBe(false);
  });
});
