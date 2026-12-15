import type { BattleView } from '@toybot/render';
import { $ } from './dom';
import { motionReduced } from './settings';

/** 決着と読み勝ちを画面全体の光で伝える。 */
export class BattleLight {
  private flash = document.createElement('div');
  private vignette = document.createElement('div');
  constructor() {
    this.flash.id = 'flash';
    this.vignette.id = 'vignette';
    $('stage').insertBefore(this.vignette, $('hud'));
    $('stage').insertBefore(this.flash, $('hud'));
  }
  /** 画面全体の光: KO の瞬間は白く光り、読み勝ちでは紫のふちが脈打つ */
  update(view: BattleView, pos: number, ko: boolean, post: number): void {
    const flash = ko && post > 0 && !motionReduced() ? Math.max(0, 1 - post / 0.16) ** 2 * 0.28 : 0;
    this.flash.style.opacity = flash.toFixed(3);
    let read = 0;
    for (const { e, age } of view.eventsAround(Math.floor(pos), 14))
      if ((e as { read?: boolean }).read) read = Math.max(read, 1 - age);
    this.vignette.style.opacity = (post > 0 ? 0 : read * 0.9).toFixed(3);
  }
}
