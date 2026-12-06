import { describe, expect, it } from 'vitest';
import type { Build } from '@toybot/types';
import { DEFAULT_BUILD, LEAGUES } from '@toybot/data';
import { rngF } from '@toybot/engine';
import { canTeam, lineup, pickFoes, pickOwn, sanitizePref, type OwnPick } from './team-pick';

const own = (...xs: [string, boolean?][]): OwnPick[] =>
  xs.map(([name, ok = true]) => ({ build: { ...DEFAULT_BUILD, name } as Build, ok }));
const NONE = { me: null, mate: null };

describe('チーム戦の顔ぶれ', () => {
  it('出せるマシンが 2 台そろわなければ、チーム戦は遊べない', () => {
    expect(canTeam(own(['一号']))).toBe(false);
    expect(lineup(own(['一号']), 0, NONE)).toBeNull();
    // 2 台あっても、片方が出せない（持っていないパーツがある・重量オーバー）なら遊べない
    expect(canTeam(own(['一号'], ['二号', false]))).toBe(false);
    expect(lineup(own(['一号'], ['二号', false]), 0, NONE)).toBeNull();
    expect(canTeam(own(['一号'], ['二号']))).toBe(true);
  });

  it('何も選んでいなければ、今のマシンと、ほかの出せる 1 台', () => {
    expect(lineup(own(['一号'], ['二号'], ['三号']), 0, NONE)).toEqual({ me: 0, mate: 1 });
    expect(lineup(own(['一号'], ['二号'], ['三号']), 2, NONE)).toEqual({ me: 2, mate: 0 });
    // 出せないマシンは飛ばす
    expect(lineup(own(['一号'], ['二号', false], ['三号']), 0, NONE)).toEqual({ me: 0, mate: 2 });
    // 今のマシンが出せないときは、出せるマシンの先頭から
    expect(lineup(own(['一号', false], ['二号'], ['三号']), 0, NONE)).toEqual({ me: 1, mate: 2 });
  });

  it('選んだ名前のマシンを使う。無い・出せない・同じ名前を 2 回選んだときは、決まりどおりに埋める', () => {
    const o = own(['一号'], ['二号'], ['三号']);
    expect(lineup(o, 0, { me: '三号', mate: '二号' })).toEqual({ me: 2, mate: 1 });
    expect(lineup(o, 0, { me: 'いない', mate: '三号' })).toEqual({ me: 0, mate: 2 });
    expect(lineup(o, 0, { me: '二号', mate: '二号' })).toEqual({ me: 1, mate: 0 });
    expect(lineup(own(['一号'], ['二号', false], ['三号']), 0, { me: '一号', mate: '二号' })).toEqual({
      me: 0,
      mate: 2,
    });
  });

  it('もう片方にいるマシンを選ぶと、2 台が入れ替わる', () => {
    const o = own(['一号'], ['二号'], ['三号']);
    const now = { me: 0, mate: 1 };
    expect(pickOwn(o, now, 'me', 2)).toEqual({ me: '三号', mate: '二号' });
    expect(pickOwn(o, now, 'mate', 2)).toEqual({ me: '一号', mate: '三号' });
    expect(pickOwn(o, now, 'me', 1)).toEqual({ me: '二号', mate: '一号' });
    expect(pickOwn(o, now, 'mate', 0)).toEqual({ me: '二号', mate: '一号' });
    // 選んだ後の顔ぶれは、いつも別々の 2 台
    for (const slot of ['me', 'mate'] as const)
      for (let i = 0; i < 3; i++) {
        const l = lineup(o, 0, pickOwn(o, now, slot, i))!;
        expect(l.me).not.toBe(l.mate);
        expect(slot === 'me' ? l.me : l.mate).toBe(i);
      }
  });

  it('保存から読んだ顔ぶれは、形を確かめる', () => {
    expect(sanitizePref(null)).toEqual(NONE);
    expect(sanitizePref({ me: 3, mate: '' })).toEqual(NONE);
    expect(sanitizePref({ me: '一号', mate: '二号', helper: true })).toEqual({ me: '一号', mate: '二号' });
  });

  it('相手は別々の 2 台で、今いるリーグから選ぶ', () => {
    for (let lg = 0; lg <= LEAGUES.length; lg++) {
      const r = rngF(lg + 1);
      for (let n = 0; n < 40; n++) {
        const [a, b] = pickFoes(lg, r);
        expect(a.name).not.toBe(b.name);
        if (LEAGUES[lg]) for (const x of [a, b]) expect(LEAGUES[lg].npcs).toContain(x.name);
      }
    }
  });
});
