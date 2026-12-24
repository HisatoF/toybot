/** 下の操作帯。クリック・キー・パッドは BattleScreen の同じ再生操作を呼ぶ。 */
import { FPS } from '@toybot/render';
import { $ } from './dom';
import { t } from './i18n';

type PlayAction = 'hudSkip' | 'play' | 'pause' | 'again';

const rates = [1, 2, 4, 0.5, 0.25];
export function nextRate(current: number): number {
  return rates[(rates.indexOf(current) + 1) % rates.length];
}

export function playAction(intro: boolean, ended: boolean, playing: boolean): PlayAction {
  return intro ? 'hudSkip' : ended ? 'again' : playing ? 'pause' : 'play';
}

/** 時間切れまでのコマ数。決着を見るまでは帯の右端をここに置き、長さから決着の時刻を読めなくする。 */
const FULL_MATCH = 60 * FPS - 1;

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

  private duration = 0;
  private end = 1;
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
    this.speed.title = t('speed') + ' · ' + rates.join('× / ') + '×';
    this.speed.classList.toggle('fast', speed > 1);
    this.speed.classList.toggle('slow', speed < 1);
  }

  labels(action: PlayAction, speed: number, next: string): void {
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
  reset(end: number, duration: number): void {
    this.duration = duration;
    this.end = end;
    this.seek.max = String(Math.max(end, FULL_MATCH));
    this.update(0);
  }

  /** 決着を見た後は、試合の長さを帯いっぱいに使う。 */
  reveal(): void {
    this.seek.max = String(this.end);
  }

  private time(frame: number): void {
    const text = elapsed(frame, this.end, this.duration).toFixed(1) + t('sec');
    if (this.clock.textContent === text) return;
    this.clock.textContent = text;
    this.seek.setAttribute('aria-valuetext', text);
  }

  update(frame: number): void {
    this.seek.value = String(Math.floor(frame));
    this.seek.style.setProperty('--p', ((100 * frame) / Math.max(1, Number(this.seek.max))).toFixed(2) + '%');
    this.time(frame);
  }
}
