/** アプリ内の戻る先。試合へ入っても、整備とリーグ表を開いた経路を保持する。 */
import type { PadScreen } from './padnav';
import type { MenuPlace } from './menu-screens';
import { UNDER_PLAY } from './nav';
import { focusables, moveFocus, type Dir } from './pad';

/** 始まりの場面は試合の画面に重ねて出すので、行き先としては数えない */
export type Screen = Exclude<PadScreen, 'opening'>;

export class ScreenFlow {
  garage: 'home' | 'play' | 'versus' | 'team' | 'run' = 'home';
  league: 'home' | 'play' = 'play';

  visit(from: Screen, to: Screen): void {
    if (to === 'versus' && (from === 'home' || from === 'play')) this.league = from;
    if (to === 'home' || to === 'play') this.league = 'play';
    if (to !== 'garage' && to !== 'battle') return;
    if (from === 'versus' || from === 'team' || from === 'run' || from === 'play' || from === 'home')
      this.garage = from;
  }

  parent(screen: Screen): Screen {
    if (screen === 'garage') return this.garage;
    if (screen === 'versus') return this.league;
    if (screen === 'home') return 'title';
    return UNDER_PLAY.includes(screen) ? 'play' : 'home';
  }
}

const arrows: Record<string, Dir | undefined> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
};

/** メニュー内の選択位置は、札を描き直しても行き先の名前で戻せる。 */
export class MenuFocus {
  private selected = new Map<MenuPlace, string>();

  leave(screen: MenuPlace): void {
    const id = (document.activeElement as HTMLElement | null)?.dataset.route;
    if (id) this.selected.set(screen, id);
  }

  enter(screen: MenuPlace, first: HTMLElement | null): void {
    const id = this.selected.get(screen);
    this.selected.delete(screen);
    const target = id
      ? document.getElementById(screen + 'Scr')?.querySelector<HTMLElement>('[data-route="' + id + '"]:not(:disabled)')
      : null;
    (target ?? first)?.focus({ preventScroll: true });
  }

  /** Tab が開いた窓の背後へ抜けるのを防ぐ。閉じるキーは各窓に任せる。 */
  dialog(e: KeyboardEvent, modal: { el: HTMLElement; key: (e: KeyboardEvent) => void }): void {
    if (e.key !== 'Tab') return modal.key(e);
    const els = focusables(modal.el);
    const i = els.indexOf(document.activeElement as HTMLElement);
    if (i < 0 || (e.shiftKey ? i === 0 : i === els.length - 1)) {
      e.preventDefault();
      (e.shiftKey ? els.at(-1) : els[0])?.focus();
    }
  }
  key(e: KeyboardEvent, screen: MenuPlace, first: HTMLElement | null): void {
    const dir = arrows[e.code];
    if (!dir || e.altKey || e.ctrlKey || e.metaKey) return;
    e.preventDefault();
    moveFocus(document.getElementById(screen + 'Scr')!, dir, first);
  }
}
