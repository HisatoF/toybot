import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { startWallet } from '@toybot/economy';
import type { Build } from '@toybot/types';
import { GarageScreen } from './garage';
import { t } from './i18n';
import { addMachine, keepMachine, machines, resetMachines, useMachine } from './machines';
import type { ShopAccess } from './shop-access';
import type { Trial } from './trial';
import { restoreTrial, trialChanges } from './trial-changes';
import { trialView } from './trial-view';

vi.mock('@toybot/render');

const wallet = startWallet(SHOP, Object.keys(SHOP.items));
const original: Build = structuredClone(DEFAULT_BUILD);
const edited: Build = { ...original, sub: 'none', chips: { ...original.chips, mv: original.chips.mv.slice(1) } };
const trial: Trial = { a: original, b: NPCS[0], stage: 'open', seed: 0, hp: 0, dealt: 120, taken: 160, chips: [] };
const report = { ...trial, a: edited, source: trial };

afterEach(() => {
  resetMachines();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('比較元の構成と変更点', () => {
  it('車体・装備の付加効果・特殊チップ・作戦の順番を見分ける', () => {
    const c = Object.values(GAME_DATA.chassis).find((c) => c.frame !== original.frame)!;
    const a = structuredClone(original);
    const b: Build = {
      ...a,
      frame: c.frame,
      legs: c.legs,
      defense: c.defense,
      special: 'guts',
      specialSub: 'opening',
      ench: { main: [{ k: 'stat', stat: 'dmg', v: 0.1 }] },
      opts: { sub: [Object.keys(GAME_DATA.quirks!)[0]] },
      chips: { ...a.chips, mv: [...a.chips.mv].reverse() },
    };
    const rows = trialChanges(a, b);
    expect(rows.map((x) => x.label)).toEqual([
      t('tabChassis'),
      t('slotMain'),
      t('slotSub'),
      t('spTitle'),
      t('trialSpecialSub'),
      t('roleMv') + ' 1',
      t('roleMv') + ' 3',
    ]);
    expect(rows.every((x) => x.before !== x.after)).toBe(true);
    expect(rows[1].after).toContain('+10%');
    expect(trialChanges(a, { ...a, opts: { main: [] }, ench: {} })).toEqual([]);
  });

  it('名前と塗装と狙いを保ち、現在の機体にも比較元にも触れず、外した装備や作戦を復元する', () => {
    const current: Build = {
      ...edited,
      name: '今の名前',
      paint: { ...edited.paint!, c1: '#000088' },
      aims: [{ if: 'always', to: 'weak' }],
    };
    const restored = restoreTrial(original, current, wallet)!;
    expect(restored).toMatchObject({ name: current.name, paint: current.paint, aims: current.aims });
    expect(restored.sub).toBe(original.sub);
    expect(restored.chips).toEqual(original.chips);
    expect(restored.chips).not.toBe(original.chips);
    expect(current.sub).toBe('none');
    expect(trialChanges(original, restored)).toEqual([]);
  });

  it('失った装備・分解した拾い物・引き直した特殊チップの副効果は取り戻せない', () => {
    expect(restoreTrial(original, edited, { ...wallet, owned: [] })).toBeUndefined();
    const q = Object.keys(GAME_DATA.quirks!)[0];
    expect(restoreTrial({ ...original, opts: { sub: [q] } }, edited, wallet)).toBeUndefined();
    expect(restoreTrial({ ...original, special: 'guts', specialSub: 'opening' }, edited, wallet)).toBeUndefined();
  });
});

/** 比較に関係のない展示台と一覧は描かず、実際のガレージの入退室と控えへの保存を通す。 */
function garageFixture() {
  const nodes: HTMLElement[] = [];
  const create = () => {
    const el = {
      addEventListener() {},
      before() {},
      append() {},
      replaceChildren() {},
      setAttribute() {},
      querySelector() {},
    } as unknown as HTMLElement;
    nodes.push(el);
    return el;
  };
  vi.stubGlobal('window', { addEventListener: vi.fn() });
  vi.stubGlobal('document', {
    addEventListener: vi.fn(),
    createElement: create,
    getElementById: create,
    querySelector: create,
  });
  vi.spyOn(GarageScreen.prototype, 'render').mockImplementation(function (this: GarageScreen) {
    this['renderLast'](true);
  });
  const fight = vi.fn();
  keepMachine(edited);
  const garage = new GarageScreen(
    1,
    edited,
    keepMachine,
    { opp: NPCS[0], league: LEAGUES[0], beaten: 0, retry: false },
    {} as ShopAccess,
    fight,
    vi.fn(),
    () => wallet,
  );
  const action = (cls: string) => {
    const el = nodes.filter((n) => n.className === cls).at(-1)!;
    return () => el.onclick!.call(el, {} as PointerEvent);
  };
  return { garage, fight, action, nodes };
}

describe('ガレージと結果からの復元', () => {
  it('結果で比較前に戻すと、その構成でガレージが開き、控えの現在の1台だけが変わる', () => {
    const { garage, action, nodes } = garageFixture();
    addMachine();
    trialView([trial, report], undefined, () => garage.afterMatch(report, undefined, report, true));
    expect(nodes.some((n) => n.textContent === t('slotSub'))).toBe(true);
    action('rtrial-undo')();
    expect(garage.build.sub).toBe(original.sub);
    expect(machines().list.map((m) => m.sub)).toEqual([original.sub, edited.sub]);
  });

  it('固定と解除は次の試運転に反映し、通常の練習には基準を渡さない', () => {
    const { garage, action, fight } = garageFixture();
    garage.afterMatch(report, undefined, report);
    action('gtrial-pin')();
    action('gtrial')();
    expect(fight.mock.calls[0][2].compare).toMatchObject({ a: edited, pinned: true, seed: 0 });
    action('gtrial-pin')();
    action('gtrial')();
    expect(fight.mock.calls[1][2].compare.pinned).toBeFalsy();
    action('grehearse')();
    expect(fight.mock.calls[2][2]).not.toHaveProperty('compare');
    action('gtrial-undo')();
    expect(garage.build.chips).toEqual(original.chips);
  });

  it('複製先に切り替えると前の操作が届いても書き込まない', () => {
    const { garage, action, fight } = garageFixture();
    garage.afterMatch(report, undefined, report);
    const undo = action('gtrial-undo'),
      run = action('gtrial');
    const i = addMachine();
    garage.replaceBuild(useMachine(i));
    const copy = structuredClone(garage.build);
    undo();
    run();
    garage.afterMatch(report, undefined, report, true);
    expect(fight).not.toHaveBeenCalled();
    expect(garage.build).toEqual(copy);
    expect(machines().list).toEqual([edited, copy]);
  });
});
