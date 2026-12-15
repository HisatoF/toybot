/** 下の操作帯。クリック・キー・パッドは BattleScreen の同じ再生操作を呼ぶ。 */
import { FPS } from '@toybot/render';
import { liveHintText } from './guide';
import { $ } from './dom';
import { t } from './i18n';

type PlayAction = 'hudSkip' | 'play' | 'pause' | 'again' | 'rpRepeat';

const rates = [1, 2, 4, 0.5, 0.25];
export function nextRate(current: number, live = false): number {
  return rates[(rates.indexOf(current) + 1) % (live ? 3 : rates.length)];
}

export function playAction(intro: boolean, ended: boolean, playing: boolean): PlayAction {
  return intro ? 'hudSkip' : ended ? 'again' : playing ? 'pause' : 'play';
}

/** 先頭が 0 コマ目なので、最終コマだけは決着時刻で結果の表示とそろえる。 */
export function elapsed(frame: number, end: number, seconds: number): number {
  return frame >= end ? seconds : frame / FPS;
}

export class PlaybackBar {
  private seek = $<HTMLInputElement>('seek');
  private clock = $('clock');
  private play = $<HTMLButtonElement>('playBtn');
  private speed = $<HTMLButtonElement>('speedBtn');
  private next = $<HTMLButtonElement>('nextBtn');
  private back = document.createElement('button');
  private forward = document.createElement('button');

  private drove = false;
  private live = false;
  private duration = 0;
  constructor(
    private actions: {
      toggle(): void;
      faster(): number;
      leave(): void;
      jump(frame: number): void;
      step(direction: number): void;
    },
  ) {
    this.play.onclick = actions.toggle;
    this.play.setAttribute('aria-keyshortcuts', 'Space');
    this.speed.onclick = () => this.rate(actions.faster());
    this.next.onclick = actions.leave;
    this.seek.oninput = () => actions.jump(Number(this.seek.value));
    this.back.className = this.forward.className = 'jump';
    this.seek.before(this.back);
    this.seek.after(this.forward);
    this.back.onclick = () => actions.step(-1);
    this.forward.onclick = () => actions.step(1);
    this.back.setAttribute('aria-keyshortcuts', 'ArrowLeft');
    this.forward.setAttribute('aria-keyshortcuts', 'ArrowRight');
  }

  /** 手で動かす間はシークの代わりに操作の説明を出す。 */
  liveHint(live: boolean, mine: boolean, replaying: boolean, driving?: boolean): void {
    if (driving === this.drove) return;
    this.drove = driving ?? (live && this.drove);
    $('liveHint').textContent = liveHintText(this.drove, live, mine, replaying);
  }

  key(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
    if (e.code === 'Space') {
      e.preventDefault();
      this.actions.toggle();
    } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      this.actions.step(e.code === 'ArrowLeft' ? -1 : 1);
    } else if (e.code === 'Escape') this.actions.leave();
  }

  private rate(speed: number): void {
    const label = speed + '×';
    this.speed.textContent = label;
    this.speed.setAttribute('aria-label', t('speed') + ' ' + label);
    this.speed.title = t('speed') + ' · ' + rates.slice(0, this.live ? 3 : rates.length).join('× / ') + '×';
    this.speed.classList.toggle('fast', speed > 1);
    this.speed.classList.toggle('slow', speed < 1);
  }

  labels(action: PlayAction, speed: number, next: string, live = false): void {
    this.live = live;
    this.play.textContent = t(action);
    this.play.dataset.action = action;
    this.play.title = t(action) + ' · Space';
    this.next.textContent = next;
    this.rate(speed);
    this.back.textContent = '−1' + t('sec');
    this.forward.textContent = '+1' + t('sec');
    this.back.setAttribute('aria-label', t('hudBack'));
    this.forward.setAttribute('aria-label', t('hudForward'));
    this.back.title = t('hudBack') + ' · ←';
    this.forward.title = t('hudForward') + ' · →';
    this.seek.setAttribute('aria-label', t('hudSeek'));
    this.seek.title = t('padSeek') + ' · ← →';
    this.time(Number(this.seek.value));
  }

  /** 前の試合の再生位置を次の試合の紹介中に残さない。 */
  reset(end: number, duration: number, frame = 0): void {
    this.duration = duration;
    this.seek.max = String(end);
    this.update(frame, end);
  }

  private time(frame: number): void {
    const text = elapsed(frame, Number(this.seek.max), this.duration).toFixed(1) + t('sec');
    if (this.clock.textContent === text) return;
    this.clock.textContent = text;
    this.seek.setAttribute('aria-valuetext', text);
  }

  update(frame: number, end: number): void {
    this.seek.value = String(Math.floor(frame));
    this.seek.style.setProperty('--p', ((100 * frame) / Math.max(1, end)).toFixed(2) + '%');
    this.time(frame);
  }
}
