import { describe, expect, it } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, NPCS, PRESETS } from '@toybot/data';
import { stats } from '@toybot/engine';
import { NEED_SHORT, actUsable, deviceWithoutPlaceChip, lackingActs, needName, withPlaceChip } from './tactics-needs';

const D = GAME_DATA;

describe('作戦が、今の構成のパーツで使えるか', () => {
  const acts = stats(D, DEFAULT_BUILD).acts;

  it('パーツの要らない行動と、付けているパーツの行動は使える。付けていないパーツの行動は使えない', () => {
    expect(actUsable(D, 'approach', acts)).toBe(true);
    for (const k of acts) expect([k, actUsable(D, k, acts)]).toEqual([k, true]);
    const no = Object.keys(D.actions).filter((k) => D.actions[k].need && k !== 'hide' && !acts.includes(k));
    expect(no.length).toBeGreaterThan(0);
    for (const k of no) expect([k, actUsable(D, k, acts)]).toEqual([k, false]);
  });

  it('「障害物に隠れる」はステージで決まるので、パーツでは止めない', () => {
    expect(actUsable(D, 'hide', [])).toBe(true);
  });

  it('見本の作戦は、元になった相手の構成でなら全部使える（見本そのものが使えない物を持たない）', () => {
    for (const p of PRESETS.filter((x) => x.from)) {
      const from = NPCS.find((x) => x.name === p.from)!;
      expect([p.name, lackingActs(D, from.chips, stats(D, from).acts)]).toEqual([p.name, []]);
    }
  });

  it('見本だけの作戦（chips を直に書いた物）は、最初の構成のパーツで全部使える（ADR-176）', () => {
    const own = PRESETS.filter((x) => x.chips);
    expect(own.length).toBeGreaterThanOrEqual(6);
    for (const p of own) expect([p.name, lackingActs(D, p.chips!, acts)]).toEqual([p.name, []]);
  });

  it('足りない行動は、重なりなしで返す', () => {
    const chips = {
      mv: [],
      at: [
        { if: 'near', do: 'lunge' },
        { if: 'always', do: 'lunge' },
      ],
      df: [{ if: 'near', do: 'dodge' }],
    };
    expect(lackingActs(D, chips, [])).toEqual(['lunge', 'dodge']);
    expect(lackingActs(D, chips, ['lunge', 'dodge'])).toEqual([]);
  });

  it('パーツが要る行動には、札に出す短い呼び名がある', () => {
    const need = Object.keys(D.actions).filter((k) => D.actions[k].need && k !== 'hide');
    expect(need.filter((k) => !NEED_SHORT[k])).toEqual([]);
    expect(needName(D, 'guard', false)).toBe('盾');
    expect(needName(D, 'guard', true)).toBe('Shield');
  });
});

describe('装置と設置チップ（ADR-212）', () => {
  it('攻撃の先頭にだけ設置を足す。重複・満杯・装置なしなら変えない', () => {
    const fire = { if: 'always', do: 'sub' };
    const before = { ...DEFAULT_BUILD.chips, at: [fire] };
    const after = withPlaceChip(D, 'mine', before)!;
    expect(after.at).toEqual([{ if: 'always', do: 'place' }, fire]);
    expect(before.at).toEqual([fire]);
    expect(withPlaceChip(D, 'mine', after)).toBeUndefined();
    expect(withPlaceChip(D, 'none', before)).toBeUndefined();
    expect(withPlaceChip(D, 'mine', { ...before, at: Array(D.rules.maxChips).fill(fire) })).toBeUndefined();
  });
  it('装置を付けていて設置チップがなければ、置かれない構成として分かる', () => {
    const noChip = { ...DEFAULT_BUILD.chips, at: [] };
    expect(deviceWithoutPlaceChip(D, 'decoy', noChip)).toBe(true);
    expect(deviceWithoutPlaceChip(D, 'mine', noChip)).toBe(true);
    expect(deviceWithoutPlaceChip(D, 'none', noChip)).toBe(false);
    const withChip = { ...DEFAULT_BUILD.chips, at: [{ if: 'always', do: 'place' }] };
    expect(deviceWithoutPlaceChip(D, 'decoy', withChip)).toBe(false);
  });
});
