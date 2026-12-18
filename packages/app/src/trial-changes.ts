/** 1対1の試合で使う構成の差分。名前・塗装とチーム専用の狙いは変えない。 */
import { GAME_DATA, SHOP, validateBuild } from '@toybot/data';
import { chassisOf, missingItem, sameEnch, type Wallet } from '@toybot/economy';
import { stats } from '@toybot/engine';
import { ROLES, type Build, type Chip, type Ench } from '@toybot/types';
import { actionName, condName, itemName, quirkText, sizeName, t } from './i18n';
import { specialName } from './special-text';

export interface TrialChange {
  label: string;
  before: string;
  after: string;
}

function chassis(b: Build): string {
  const key = chassisOf(GAME_DATA, b);
  return key
    ? itemName('chassis.' + key)
    : [sizeName(b.frame), itemName('legs.' + b.legs), itemName('defense.' + b.defense)].join(' · ');
}

function enchant(e: Ench): string {
  if (e.k !== 'stat') return (e.k === 'plus' ? '▲' : '+') + quirkText(e.q)[0];
  const stat = t(e.stat === 'dmg' ? 'dmgK' : e.stat === 'cd' ? 'cdK' : 'rangeK');
  return `${stat} ${e.stat === 'cd' ? '−' : '+'}${Math.round(e.v * 100)}%`;
}

type Arm = 'main' | 'sub' | 'device';
function part(b: Build, slot: Arm): string {
  const opts = (b.opts?.[slot] ?? []).map((q) => quirkText(q)[0]);
  const extras = [...opts, ...(b.ench?.[slot] ?? []).map(enchant)];
  return [itemName(slot + '.' + b[slot]), ...extras].join(' · ');
}

function rule(chip?: Chip): string {
  if (!chip) return t('none');
  const condition = condName(chip.if, GAME_DATA.conditions[chip.if]?.name ?? chip.if);
  return condition + ' → ' + actionName(chip.do, GAME_DATA.actions[chip.do]?.name ?? chip.do);
}

export function trialChanges(before: Build, after: Build): TrialChange[] {
  const changes: TrialChange[] = [];
  if (before.frame !== after.frame || before.legs !== after.legs || before.defense !== after.defense)
    changes.push({ label: t('tabChassis'), before: chassis(before), after: chassis(after) });
  const arms = { main: 'slotMain', sub: 'slotSub', device: 'slotDevice' } as const;
  for (const slot of Object.keys(arms) as Arm[]) {
    const a = before.opts?.[slot] ?? [],
      b = after.opts?.[slot] ?? [];
    if (
      before[slot] !== after[slot] ||
      a.length !== b.length ||
      a.some((q, i) => q !== b[i]) ||
      !sameEnch(before.ench?.[slot], after.ench?.[slot])
    )
      changes.push({ label: t(arms[slot]), before: part(before, slot), after: part(after, slot) });
  }
  for (const key of ['special', 'specialSub'] as const) {
    const a = before[key],
      b = after[key];
    if (a !== b)
      changes.push({
        label: t(key === 'special' ? 'spTitle' : 'trialSpecialSub'),
        before: a ? specialName(a) : t('none'),
        after: b ? specialName(b) : t('none'),
      });
  }
  const roles = { mv: 'roleMv', at: 'roleAt', df: 'roleDf' } as const;
  for (const role of ROLES) {
    const a = before.chips[role],
      b = after.chips[role];
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if (a[i]?.if !== b[i]?.if || a[i]?.do !== b[i]?.do)
        changes.push({ label: `${t(roles[role])} ${i + 1}`, before: rule(a[i]), after: rule(b[i]) });
    }
  }
  return changes;
}

/** 前回の装備と作戦だけを戻す。分解・再抽選で既に失った物を復活させない。 */
export function restoreTrial(before: Build, current: Build, wallet: Wallet): Build | undefined {
  const { frame, legs, defense, main, sub, device, opts, ench, special, specialSub, chips } = before;
  const restored = structuredClone({
    ...current,
    frame,
    legs,
    defense,
    main,
    sub,
    device,
    opts,
    ench,
    special,
    specialSub,
    chips,
  });
  if (
    validateBuild(restored).length ||
    missingItem(wallet, SHOP, GAME_DATA, restored) ||
    !stats(GAME_DATA, restored).valid
  )
    return;
  return restored;
}
