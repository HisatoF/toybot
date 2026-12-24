/**
 * ゲームパッド（Steam Deck・Xbox 系の標準の並び）。毎フレーム読んで「押された瞬間」だけを返す。
 * 十字キーと左スティックは押し続けると繰り返す（最初は 0.32 秒、その後 0.11 秒ごと）。
 *
 * 画面の中の移動は moveFocus（見えているボタンの中から、押した向きにいちばん近いもの）。
 * パッドを使っている間だけ html に pad-mode を付け、焦点の枠と下のボタン案内を出す。
 */
export type PadButton =
  'a' | 'b' | 'x' | 'y' | 'lb' | 'rb' | 'lt' | 'rt' | 'start' | 'select' | 'up' | 'down' | 'left' | 'right';
export type Dir = 'up' | 'down' | 'left' | 'right';

/** 標準の並びのボタン番号 */
const BUTTONS: [number, PadButton][] = [
  [0, 'a'],
  [1, 'b'],
  [2, 'x'],
  [3, 'y'],
  [4, 'lb'],
  [5, 'rb'],
  [6, 'lt'],
  [7, 'rt'],
  [8, 'select'],
  [9, 'start'],
];
const DIRS: Dir[] = ['up', 'down', 'left', 'right'];
const DPAD: Record<Dir, number> = { up: 12, down: 13, left: 14, right: 15 };
const STICK = 0.55;
const REPEAT_FIRST = 0.32;
const REPEAT_NEXT = 0.11;

export class Pad {
  /** 最後に触ったのがパッドなら true（案内と焦点の枠を出す） */
  active = false;
  private held = new Set<PadButton>();
  private repeat: Partial<Record<Dir, number>> = {};

  constructor(private onActive: (on: boolean) => void) {
    // マウスやキーボードに持ち替えたら案内を消す
    const off = () => this.setActive(false);
    window.addEventListener('mousedown', off);
    window.addEventListener('keydown', (e) => {
      if (e.isTrusted) off();
    });
  }

  private setActive(on: boolean): void {
    if (this.active === on) return;
    this.active = on;
    this.onActive(on);
  }

  /** 今も押されたままか（poll の後に読む） */
  holds(b: PadButton): boolean {
    return this.held.has(b);
  }

  /** 今のフレームで押されたボタン（押し続けた向きは繰り返しも含む） */
  poll(dt: number): PadButton[] {
    const pads = navigator.getGamepads?.() ?? [];
    const now = new Set<PadButton>();
    for (const p of pads) {
      if (!p || !p.connected) continue;
      const on = (i: number) => !!p.buttons[i]?.pressed;
      for (const [i, b] of BUTTONS) if (on(i)) now.add(b);
      const [x = 0, y = 0] = p.axes;
      if (on(DPAD.up) || y < -STICK) now.add('up');
      if (on(DPAD.down) || y > STICK) now.add('down');
      if (on(DPAD.left) || x < -STICK) now.add('left');
      if (on(DPAD.right) || x > STICK) now.add('right');
    }
    const out: PadButton[] = [];
    for (const b of now) {
      const dir = DIRS.includes(b as Dir) ? (b as Dir) : null;
      if (!this.held.has(b)) {
        out.push(b);
        if (dir) this.repeat[dir] = REPEAT_FIRST;
      } else if (dir) {
        const left = (this.repeat[dir] ?? REPEAT_FIRST) - dt;
        if (left <= 0) {
          out.push(b);
          this.repeat[dir] = REPEAT_NEXT;
        } else this.repeat[dir] = left;
      }
    }
    this.held = now;
    if (out.length) this.setActive(true);
    return out;
  }
}

/** 押せる要素のうち、いま見えているもの */
export function focusables(root: ParentNode): HTMLElement[] {
  const els = root.querySelectorAll<HTMLElement>('button, input, select, summary, [tabindex]:not([tabindex="-1"])');
  return [...els].filter((e) => {
    if ((e as HTMLButtonElement).disabled || e.closest('[hidden], [inert]') || inClosedDetails(e)) return false;
    const r = e.getBoundingClientRect();
    return r.width > 0 && r.height > 0;
  });
}

/** 閉じたたたみ（details）の中身か（見出しの summary は除く） */
function inClosedDetails(e: HTMLElement): boolean {
  for (let d = e.parentElement?.closest('details'); d; d = d.parentElement?.closest('details'))
    if (!d.open && !(e.tagName === 'SUMMARY' && e.parentElement === d)) return true;
  return false;
}

export function moveFocus(root: HTMLElement, dir: Dir, first?: HTMLElement | null): void {
  const els = focusables(root);
  if (!els.length) return;
  const cur = document.activeElement as HTMLElement | null;
  if (!cur || !root.contains(cur) || !els.includes(cur)) {
    focusEl(first && els.includes(first) ? first : els[0]);
    return;
  }
  const c = cur.getBoundingClientRect();
  let best: HTMLElement | null = null,
    bestScore = Infinity;
  for (const e of els) {
    if (e === cur) continue;
    const score = directionScore(c, e.getBoundingClientRect(), dir);
    if (score < bestScore) {
      bestScore = score;
      best = e;
    }
  }
  if (best) focusEl(best);
}

export function focusEl(e: HTMLElement): void {
  e.focus({ preventScroll: true });
  e.scrollIntoView({ block: 'nearest', inline: 'nearest' });
}

type Bounds = Pick<DOMRect, 'left' | 'right' | 'top' | 'bottom'>;

/** まず同じ列や行の近い縁を選ぶ。全幅の主操作からも、その直上に並ぶ小さなボタンへ移れる。 */
export function directionScore(c: Bounds, p: Bounds, dir: Dir): number {
  const horizontal = dir === 'left' || dir === 'right';
  const dx = (p.left + p.right - c.left - c.right) / 2,
    dy = (p.top + p.bottom - c.top - c.bottom) / 2;
  const along = (horizontal ? dx : dy) * (dir === 'left' || dir === 'up' ? -1 : 1);
  if (along <= 4) return Infinity;
  const across = Math.abs(horizontal ? dy : dx);
  const gapX = Math.max(c.left - p.right, p.left - c.right);
  const gapY = Math.max(c.top - p.bottom, p.top - c.bottom);
  // 横は同じ段だけ。縦は隣の列へも移れるが、横に大きく外れた物には飛ばない。
  if (horizontal ? gapY >= 0 : gapY < 0 || gapX > along * 2) return Infinity;
  const distance = horizontal ? gapX : gapY;
  const drift = horizontal ? gapY : gapX;
  return Math.max(0, distance) + Math.max(0, drift) * 2 + across * 0.12 + along * 0.08;
}

/**
 * 焦点の要素を押す。押した後に画面が描き直されて焦点が消えたら、同じ位置の要素に戻す
 * （ガレージのカードは選ぶと並べ直すため）。
 */
export function pressFocused(root: HTMLElement): void {
  const cur = document.activeElement as HTMLElement | null;
  if (!cur || !root.contains(cur)) return;
  const idx = focusables(root).indexOf(cur);
  if (idx < 0) return;
  cur.click();
  requestAnimationFrame(() => {
    const a = document.activeElement;
    if (a && a !== document.body) return;
    const els = focusables(root);
    if (els.length) focusEl(els[Math.min(idx, els.length - 1)]);
  });
}
