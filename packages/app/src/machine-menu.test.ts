import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD } from '@toybot/data';
import { GarageScreen } from './garage';
import { MachineMenu } from './machine-menu';
import { addMachine, keepMachine, machines, resetMachines } from './machines';

afterEach(() => {
  vi.unstubAllGlobals();
  resetMachines();
});

it('狙いの札がある機体から空の機体に替えても、保存・再読込後まで混ざらない', () => {
  const store = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => store.set(k, v),
  });
  // DOM と展示台の描画だけ省き、メニューからガレージを通して実際に保存する。
  const garage: GarageScreen = Object.assign(Object.create(GarageScreen.prototype), {
    build: structuredClone(DEFAULT_BUILD),
    onChange: keepMachine,
    view: { setBuild() {} },
    render() {},
  });
  const menu: MachineMenu = Object.assign(Object.create(MachineMenu.prototype), {
    garage,
    wallet: () => ({ loot: [] }),
  });
  keepMachine(garage.build);
  const other = addMachine();
  const aim = { if: 'always', to: 'weak' } as const;
  garage.set({ aims: [aim] });
  menu['use'](other);
  expect(garage.build.aims).toBeUndefined();
  resetMachines();
  expect(machines().list.map((b) => b.aims)).toEqual([[aim], undefined]);
  menu['use'](0);
  expect(garage.build.aims).toEqual([aim]);
  menu['use'](other);
  expect(garage.build.aims).toBeUndefined();
});
