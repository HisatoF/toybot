import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import { FMT, TIPS_LIST, TIP_CATS, TIP_ORDER, tips } from './tips';
import { tipArt } from './tips-art';
import { TIPS } from './i18n-tips';

const ja = FMT.ja;

describe('ヒント集（ADR-170）', () => {
  it('どのヒントにも、両方の言語の見出しと本文・絵がある', () => {
    for (const tip of TIPS_LIST) {
      for (const k of [tip.title, tip.body]) {
        const s = (TIPS as Record<string, { ja: string; en: string }>)[k];
        expect(s, `${tip.id}: ${k}`).toBeDefined();
        expect(s.ja.length).toBeGreaterThan(0);
        expect(s.en.length).toBeGreaterThan(0);
      }
      expect(tipArt(tip.id, ja)).toMatch(/^<svg[^>]*>.+<\/svg>$/s);
      expect(tipArt(tip.id, ja)).not.toContain('NaN');
    }
  });
  it('本文の {名前} は、すべて数字で埋まる。要の数字の札も数字を指す', () => {
    for (const tip of tips()) {
      const v = tip.vals?.(ja) ?? {};
      for (const lang of ['ja', 'en'] as const) {
        const body = (TIPS as Record<string, { ja: string; en: string }>)[tip.body][lang];
        for (const [, name] of body.matchAll(/\{(\w+)\}/g)) expect(v[name], `${tip.id} {${name}}`).toBeTruthy();
      }
      if (tip.key) expect(v[tip.key], `${tip.id} key`).toBeTruthy();
      for (const x of Object.values(v)) expect(x).not.toMatch(/NaN|undefined/);
    }
  });
  it('数字はデータから: 背後の倍率を変えれば、ヒントの数字も変わる', () => {
    const facing = tips().find((x) => x.id === 'facing')!;
    expect(facing.vals!(ja).back).toBe(`${GAME_DATA.rules.facing!.back} 倍`);
    const was = GAME_DATA.rules.facing!.back;
    GAME_DATA.rules.facing!.back = 1.45;
    try {
      expect(facing.vals!(ja).back).toBe('1.45 倍');
      expect(tipArt('facing', ja)).toContain('1.45 倍');
    } finally {
      GAME_DATA.rules.facing!.back = was;
    }
  });
  it('ジャスト防御の見出しには受け付け時間、本文には成功後の効果時間も出す', () => {
    const tip = tips().find((x) => x.id === 'read')!;
    for (const f of [FMT.ja, FMT.en]) {
      const vals = tip.vals!(f);
      expect(vals[tip.key!]).toBe(f.sec(GAME_DATA.rules.readThreat.dodgeAt));
      expect(vals.sec).toBe(f.sec(GAME_DATA.rules.crit!.read!));
    }
  });
  it('決まりがデータに無ければ、そのヒントは出さない', () => {
    const was = GAME_DATA.rules.facing;
    delete GAME_DATA.rules.facing;
    try {
      const ids = tips().map((x) => x.id);
      expect(ids).not.toContain('facing');
      expect(ids).not.toContain('arc');
      expect(ids).toContain('armor');
    } finally {
      GAME_DATA.rules.facing = was;
    }
  });
  it('場が縮む札は、縮むステージの名前と、そのステージの数字を出す。縮むステージが無ければ出さない', () => {
    const st = GAME_DATA.stages.factory;
    const was = st.shrink;
    expect(was).toBeDefined();
    st.shrink = { t: 20, ramp: 5, inset: 150 };
    try {
      const v = tips().find((x) => x.id === 'shrink')!.vals!(ja);
      expect(v.where).toBe(st.name);
      expect(v.t).toBe('20 秒');
      expect(v.left).toBe('50%');
      expect(tipArt('shrink', ja)).toContain('20 秒');
      delete st.shrink;
      expect(tips().map((x) => x.id)).not.toContain('shrink');
    } finally {
      st.shrink = was;
    }
  });
  it('分類ごとに 1 件以上。同じ id は 2 度出さない。あわせて読む先は在る物', () => {
    for (const c of TIP_CATS) expect(tips().some((x) => x.cat === c)).toBe(true);
    // 分類の中の並びに、どのヒントもちょうど 1 回、自分の分類で出る
    const ordered = TIP_CATS.flatMap((c) => TIP_ORDER[c].map((id) => [c, id] as const));
    expect(ordered.map(([, id]) => id).sort()).toEqual(TIPS_LIST.map((x) => x.id).sort());
    for (const [c, id] of ordered) expect(TIPS_LIST.find((x) => x.id === id)!.cat).toBe(c);
    const ids = TIPS_LIST.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const x of TIPS_LIST) for (const s of x.see ?? []) expect(ids).toContain(s);
  });
  it('「運」と書かない（試合は決まった手順で進む）', () => {
    for (const s of Object.values(TIPS)) expect(s.ja).not.toContain('運');
  });
});
