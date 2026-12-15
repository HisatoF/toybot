import type { BattleRecord } from '@toybot/record';
import { GAME_DATA } from '@toybot/data';
import { FPS } from '@toybot/render';
import { $, h } from './dom';
import { actionName, condName, getLang, t } from './i18n';
import { activeChips, replayMoments, type ReplayMoment } from './replay-moments';
import type { EditTarget } from './result-tuning';

export interface MomentLinks {
  items: ReplayMoment[];
  play: (moment: ReplayMoment) => void;
}

function momentName(item: ReplayMoment): string {
  const name = t(({ hit: 'rpHit', dodge: 'rpDodge', finish: 'rpFinish' } as const)[item.kind]);
  return item.damage ? name + ' −' + item.damage : name;
}

export function momentButtons({ items, play }: MomentLinks, subject?: string) {
  const box = h('div', 'rmoments');
  h('b', '', subject ? t('rpScenes') + ' · ' + subject : t('rpScenes'), box);
  for (const item of items) {
    const button = h('button', 'rmoment', '', box);
    button.type = 'button';
    button.title = t('rpPause');
    button.dataset.kind = item.kind;
    h('span', '', momentName(item), button);
    h('b', '', item.seconds.toFixed(1) + t('sec'), button);
    button.onclick = () => play(item);
  }
  return box;
}

/** 結果から開いた場面だけで使う。再生は同じ記録をたどり、試合をやり直さない。 */
export class ReplayPanel {
  private strip = h('div', 'replay-strip');
  private chips = h('div', 'replay-chips');
  private repeat = h('button', 'replay-repeat');
  private target?: ReplayMoment;
  private lastKey = '';
  private lastFrame = -1;
  private edit?: (target: EditTarget) => void;
  private pauseAt?: number;
  private savedRate = 1;
  get active() {
    return !!this.target;
  }

  constructor() {
    this.strip.id = 'replayStrip';
    this.strip.hidden = true;
    this.repeat.type = 'button';
    this.strip.append(this.repeat, this.chips);
    $('bar').before(this.strip);
  }

  links(rec: BattleRecord, play: MomentLinks['play']): MomentLinks {
    return { items: replayMoments(rec), play };
  }

  open(item: ReplayMoment, rate: number, repeat: () => void, edit?: (target: EditTarget) => void) {
    if (!this.active) this.savedRate = rate;
    this.edit = edit;
    this.target = item;
    this.pauseAt = item.frame;
    this.lastKey = '';
    this.lastFrame = -1;
    this.strip.hidden = false;
    this.repeat.onclick = repeat;
    $('playBtn').focus({ preventScroll: true });
    return Math.max(0, item.frame - Math.round(1.4 * FPS));
  }

  replay() {
    this.repeat.click();
  }

  close() {
    this.strip.hidden = true;
    this.target = this.pauseAt = this.edit = undefined;
    this.repeat.onclick = null;
    this.chips.replaceChildren();
    return this.savedRate;
  }

  seek() {
    this.pauseAt = undefined;
  }

  /** 早送りでフレームをまたいだ場合も、選んだコマで一度だけ止める。 */
  stopAt(frame: number) {
    if (this.pauseAt === undefined || frame < this.pauseAt) return;
    const pos = this.pauseAt;
    this.pauseAt = undefined;
    return pos;
  }

  update(rec: BattleRecord, frame: number) {
    if (!this.target || (this.lastFrame === frame && this.lastKey.startsWith(getLang()))) return;
    this.lastFrame = frame;
    const list = this.edit ? activeChips(rec, frame) : [];
    const key = getLang() + list.map((c) => c.role + c.n).join('/');
    if (this.lastKey === key) return;
    this.lastKey = key;
    this.repeat.textContent = '↻ ' + momentName(this.target) + '　' + this.target.seconds.toFixed(1) + t('sec');
    this.repeat.title = t('rpRepeat');
    const title = h('b', '', this.edit ? t('rpTactics') : rec.input.a.name);
    this.chips.replaceChildren(title);
    if (!this.edit) return;
    if (!list.length) h('span', '', t('rpNone'), this.chips);
    for (const c of list) {
      const btn = h('button', 'replay-chip', '', this.chips);
      btn.type = 'button';
      const role = t(({ mv: 'roleMv', at: 'roleAt', df: 'roleDf' } as const)[c.role]);
      const when = condName(c.if, GAME_DATA.conditions[c.if]?.name ?? c.if);
      const action = actionName(c.do, GAME_DATA.actions[c.do]?.name ?? c.do);
      h('small', '', role + ' ' + (c.n + 1), btn);
      h('span', '', when + ' → ' + action, btn);
      btn.title = when + ' → ' + action + ' · ' + t('rvFix');
      btn.setAttribute('aria-label', role + ' ' + (c.n + 1) + ' ' + btn.title);
      btn.onclick = () => this.edit?.({ tab: 'chips', role: c.role, n: c.n });
    }
  }
}
