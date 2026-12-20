import { describe, expect, it } from 'vitest';
import { GAME_DATA, NPCS, SHOP } from '@toybot/data';
import { LOOK_KEYS, MAIN_LOOKS, METAL_PAINTS, specialFxOf } from '@toybot/render';
import { EMBLEM_KEYS, PATTERN_KEYS } from './i18n';
import { COLORS } from './i18n-paint';

/**
 * 見た目の型の点検: データの名前に、見た目の表（render）が1つずつ付いているか。
 * render はデータを知らないので、ここ（app）で突き合わせる。パーツ・模様・エンブレムを足して
 * 表に足し忘れると、ここで止まる（足し方は packages/render/README.md）
 */
describe('見た目の型', () => {
  const parts = GAME_DATA.parts;
  const named = (slot: keyof typeof parts) => Object.keys(parts[slot]).filter((k) => k !== 'none');

  it('車体の大きさ: frames と BODY が同じ', () => {
    expect([...LOOK_KEYS.frame].sort()).toEqual(Object.keys(GAME_DATA.frames).sort());
  });
  it('主武器: どれにも形と砲口がある（MAIN_LOOKS）', () => {
    expect([...LOOK_KEYS.main].sort()).toEqual(named('main').sort());
    // 砲口は付け根より前。口が複数ある武器は左右に並ぶ
    for (const [k, look] of Object.entries(MAIN_LOOKS)) expect([k, look.muzzle.x > 0.5]).toEqual([k, true]);
  });
  it('左右同時に撃つ武器の砲口の間隔が、対戦で弾が出る位置と一致する', () => {
    for (const [k, look] of Object.entries(MAIN_LOOKS)) {
      const gap = parts.main[k].sh?.pair;
      expect(!!look.muzzle.paired, k).toBe(!!gap);
      if (gap) expect(look.muzzle.z, k).toEqual([-gap, gap]);
    }
  });
  it('近接の武器で見た目の先を合わせる物（MAIN_LOOKS の reach）: 先の位置がエンジンの届く距離と同じ', () => {
    // エンジンの届く距離 = 射程 × 大きさの倍率（stats.ts の sized）。中心からの長さを車体の半径で割った値
    for (const [k, look] of Object.entries(MAIN_LOOKS))
      for (const [f, tip] of Object.entries(look.reach ?? {})) {
        const fz = f as keyof typeof GAME_DATA.frames,
          want = (parts.main[k].range! * GAME_DATA.sizeScale[fz].size) / GAME_DATA.frames[fz].r;
        expect([k, f, tip.toFixed(2)]).toEqual([k, f, want.toFixed(2)]);
      }
  });
  it('サブ武器・装置: どれにも背負い物がある（PACK_LOOKS）', () => {
    expect([...LOOK_KEYS.pack].sort()).toEqual([...named('sub'), ...named('device')].sort());
  });
  it('足回り・防御: どれにも見た目がある（LEG_LOOKS・DEFENSE_LOOKS）', () => {
    expect([...LOOK_KEYS.legs].sort()).toEqual(Object.keys(parts.legs).sort());
    expect([...LOOK_KEYS.defense].sort()).toEqual(Object.keys(parts.defense).sort());
  });
  it('特殊チップ: どれにも絵と、効いている間の演出の種類がある（SPECIAL_LOOKS）', () => {
    expect([...LOOK_KEYS.special].sort()).toEqual(Object.keys(GAME_DATA.specials ?? {}).sort());
    // 演出の種類は、効き目に合わせる（与える傷＝炎、クリティカル＝きらめき、受ける傷＝守りの殻、再使用＝風、回復＝緑の光）
    const want = { dmg: 'flame', crit: 'spark', armor: 'shield', cd: 'wind', heal: 'heal' } as Record<string, string>;
    for (const [k, sp] of Object.entries(GAME_DATA.specials ?? {}))
      expect([k, specialFxOf(k)]).toEqual([k, want[sp.eff]]);
  });
  it('すべての弾に形があり、主武器とサブ武器の出所を取り違えない', () => {
    for (const slot of ['main', 'sub', 'device'] as const)
      for (const [name, part] of Object.entries(parts[slot])) {
        if (!part.sh) continue;
        const { shape } = part.sh;
        expect(LOOK_KEYS.shot, name).toContain(shape);
        // 装置の弾は主武器・サブ武器と形を共用するため、形だけでは区別できない。
        if (slot !== 'device') expect(LOOK_KEYS.subShot.includes(shape), name).toBe(slot === 'sub');
      }
    for (const shape of LOOK_KEYS.subShot) expect(LOOK_KEYS.shot).toContain(shape);
  });
  it('すべてのステージにマットの柄があり、障害物の数と種類が見た目の表に合う', () => {
    expect([...LOOK_KEYS.stage].sort()).toEqual(Object.keys(GAME_DATA.stages).sort());
    expect([...LOOK_KEYS.obstacle].sort()).toEqual(Object.keys(GAME_DATA.props ?? {}).sort());
    for (const [k, st] of Object.entries(GAME_DATA.stages)) {
      expect(st.props?.length ?? 0, k).toBe(st.obs.length);
      for (const prop of st.props ?? []) expect(LOOK_KEYS.obstacle, k).toContain(prop);
    }
  });
  it('模様・エンブレム: 選べる名前（i18n）と描き方の表（PATTERNS・EMBLEMS）が同じ', () => {
    expect([...LOOK_KEYS.pattern].sort()).toEqual([...PATTERN_KEYS].sort());
    expect([...LOOK_KEYS.emblem, 'none'].sort()).toEqual([...EMBLEM_KEYS].sort());
  });
  it('見た目の品（shop.looks）: 模様・エンブレムは表にあり、限定の色は金属の塗り（METAL_PAINTS）と名前がある', () => {
    for (const [k, it] of Object.entries(SHOP.looks ?? {})) {
      const [kind, name] = k.split('.');
      if (kind === 'pat') expect(LOOK_KEYS.pattern, k).toContain(name);
      else if (kind === 'em') expect(LOOK_KEYS.emblem, k).toContain(name);
      else {
        expect(kind, k).toBe('col');
        expect(Object.keys(METAL_PAINTS), k).toContain(it.color);
        expect(Object.keys(COLORS), k).toContain(name);
      }
    }
    // 金属の塗りは、どれも限定の色の品になっている（表にない金属は誰でも使えてしまう）
    const colors = Object.values(SHOP.looks ?? {}).map((it) => it.color);
    for (const c of Object.keys(METAL_PAINTS)) expect(colors, c).toContain(c);
  });
  it('NPC の塗りは、どれも表にある模様とエンブレムを使う', () => {
    for (const n of NPCS) {
      if (!n.paint) continue;
      expect([n.name, (LOOK_KEYS.pattern as readonly string[]).includes(n.paint.pat)]).toEqual([n.name, true]);
      expect([n.name, n.paint.em === 'none' || (LOOK_KEYS.emblem as readonly string[]).includes(n.paint.em)]).toEqual([
        n.name,
        true,
      ]);
    }
  });
});
