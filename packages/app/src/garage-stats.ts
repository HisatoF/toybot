/** ガレージ・店で共通の数値の札。候補を試すときも、比べる元は常に装備中の構成。 */
import type { Build } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { stats, type MachineStats } from '@toybot/engine';
import { loadWarn } from './picker-num';
import { keyLabel, statLabel } from './stat-icons';
import { actionHelp, actionName, partName, t, type UiKey } from './i18n';
import { h } from './dom';

type Load = Pick<MachineStats, 'weight' | 'output' | 'wcap' | 'ocap'>;
type Meter = 'weight' | 'output';

/** 車体の付け替えでは上限自体も変わる。比率・数値・警告の全てを同じ構成で計算する。 */
export function loadReading(k: Meter, base: Load, shown: Load = base) {
  const capKey = k === 'weight' ? 'wcap' : 'ocap';
  const value = shown[k],
    cap = shown[capKey];
  const changed = value !== base[k] || cap !== base[capKey];
  return {
    value,
    cap,
    prior: changed ? `${base[k]} / ${base[capKey]}` : '',
    percent: Math.min(100, (100 * value) / cap),
    warning: value > cap ? (k === 'weight' ? 'exceed' : 'strain') : '',
  };
}

function meter(k: Meter, base: Load, shown: Load): HTMLElement {
  const { value, cap, prior, percent, warning } = loadReading(k, base, shown);
  const row = h('div', `meter m-${k}` + (warning ? ' ' + warning : ''));
  const key = h('span', 'k');
  key.append(statLabel(k, t(k)));
  const val = h('span', 'v', `${value} / ${cap}`);
  if (prior) val.prepend(h('small', 'from', prior + ' → '));
  const track = h('div', 'track');
  const fill = h('i');
  fill.style.width = `${percent}%`;
  track.append(fill);
  row.append(key, val, track);
  return row;
}

export class GarageStats {
  private actOpen: string | null = null;
  constructor(private el: HTMLElement) {}

  /** 行動の説明の1行: 名前・何をするか・どのパーツで使えるか */
  private actNote(a: string, b: Build): HTMLElement {
    const { parts } = GAME_DATA;
    const from = (['main', 'sub', 'device', 'legs', 'defense'] as const)
      .filter((s) => parts[s][b[s]]?.act === a)
      .map((s) => partName(b[s], parts[s][b[s]].name));
    const p = h('p', 'acthelp');
    p.append(h('b', '', actionName(a, GAME_DATA.actions[a]?.name ?? a)), actionHelp(a));
    if (from.length) p.append(h('small', '', `${from.join('・')}${t('actFrom')}`));
    return p;
  }

  render(build: Build, patch: Partial<Build> | null = null, label = '', trying = false): void {
    const next = patch ? { ...build, ...patch } : null;
    const s = stats(GAME_DATA, build);
    const shown = next ? stats(GAME_DATA, next) : s;
    const nums = h('div', 'nums');
    for (const [k, v, nv] of [
      ['hp', s.hp, shown.hp],
      ['armorS', s.armor, shown.armor],
      ['spd', s.spd, shown.spd],
    ] as [UiKey, number, number][]) {
      const box = h('div', 'num');
      const lab = h('span', '');
      lab.append(keyLabel(k, t(k), false, 14));
      box.append(h('b', '', String(nv)), lab);
      if (nv !== v) box.append(h('span', 'delta ' + (nv > v ? 'up' : 'down'), `${nv > v ? '+' : ''}${nv - v}`));
      nums.append(box);
    }
    const acts = h('div', 'acts');
    acts.append(h('span', 'k', t('acts')));
    const shownActs = shown.acts;
    for (const a of shownActs) {
      const pill = h(
        'button',
        'pill' + (!s.acts.includes(a) ? ' new' : '') + (this.actOpen === a ? ' on' : ''),
        actionName(a, GAME_DATA.actions[a]?.name ?? a),
      );
      pill.title = actionHelp(a) || t('actTap');
      pill.setAttribute('aria-expanded', String(this.actOpen === a));
      pill.onclick = () => {
        this.actOpen = this.actOpen === a ? null : a;
        this.render(build, patch, label, trying);
        this.el.querySelectorAll('button')[shownActs.indexOf(a)]?.focus({ preventScroll: true });
      };
      acts.append(pill);
    }
    if (this.actOpen && !shownActs.includes(this.actOpen)) this.actOpen = null;
    if (this.actOpen) acts.append(this.actNote(this.actOpen, next ?? build));
    if (next)
      for (const a of s.acts)
        if (!shownActs.includes(a)) acts.append(h('span', 'pill gone', actionName(a, GAME_DATA.actions[a]?.name ?? a)));
    const warn = h('div', shown.valid ? 'warn strain' : 'warn', loadWarn(shown));
    this.el.classList.toggle('previewing', !!next);
    this.el.replaceChildren(nums, meter('weight', s, shown), meter('output', s, shown), acts);
    if (warn.textContent) this.el.append(warn);
    if (next) {
      const flag = h('div', 'gcompare');
      flag.append(h('b', '', t(trying ? 'garagePreview' : 'garageCompare')));
      if (label) flag.append(h('span', '', label));
      this.el.append(flag);
    }
  }
}
