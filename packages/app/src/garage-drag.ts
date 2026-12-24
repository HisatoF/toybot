/**
 * ガレージの装着をドラッグ＆ドロップでもできるようにする（ADR-300）。押して付ける操作はそのまま残す（パッド・キーボードも同じ）。
 * - 行に触れると、マシンの付く場所が光る（主武器・サブ・装置・車体）
 * - 行をつかむと、パーツの絵が指に付いてくる。付く場所に受け皿を出し、点線でつなぐ
 * - マシンの面のどこで離しても付く（小さな的を狙わせない）。外で離すと、元の行へ戻る
 * - 選んでいる行のすぐ横（マシンの側）に案内を出し、行を移ると付いてくる。初めて運べるまでは、何も選んでいなくても
 *   いちばん上の運べる行に出し、手がパーツを運ぶ動きを見せる
 */
import type { Build } from '@toybot/types';
import type { Mount, ShowroomView } from '@toybot/render';
import type { Entry } from './part-detail';
import { goodsPicture } from './gain-box';
import { sound } from './audio/player';
import { t, type UiKey } from './i18n';
import { h } from './dom';

const LABEL: Record<Mount, UiKey> = {
  main: 'slotMain',
  sub: 'slotSub',
  device: 'slotDevice',
  chassis: 'tabChassis',
};
const LEARNED = 'toybot.drag.v1';
/** つかんだと見なす動き（px）。指は縦の送りと分けるので、横へ動いたときだけ */
const GRIP = 6;
const TOUCH_GRIP = 12;

const HAND =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12V5.5a1.8 1.8 0 0 1 3.6 0V10l5.6 1.2c1.5.3 2.4 1.6 2.2 3.1l-.6 4c-.3 1.9-1.6 3.2-3.5 3.2H11c-1.1 0-2-.5-2.7-1.4L4.6 15c-.7-1 .1-2.4 1.4-2.2z" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/></svg>';

const mountOf = (e: Entry): Mount => (e.loot?.slot ?? e.id.split('.')[0]) as Mount;
const pictureKey = (e: Entry): string => (e.loot ? `${e.loot.slot}.${e.loot.part}` : e.id);
const learned = (): boolean => {
  try {
    return localStorage.getItem(LEARNED) === '1';
  } catch {
    return false;
  }
};

interface Held {
  entry: Entry;
  row: HTMLElement;
  ghost: HTMLElement;
  over: boolean;
}

export interface DragHost {
  readonly build: Build;
  preview(patch: Entry['patch'] | null, label?: string): void;
}

export class GarageDrag {
  private readonly layer = h('div', 'gdrop');
  private readonly socket = h('div', 'gsocket');
  private readonly line = h('div', 'gline');
  private readonly seam = h('div', 'gseam');
  private mount: Mount | null = null;
  /** 選んでいる行（運べる行だけ） */
  private row: HTMLElement | null = null;
  /** 何も選んでいないときに案内を出す行（初めて運べるまで） */
  private first: HTMLElement | null = null;
  private held: Held | null = null;
  private pointer = { x: 0, y: 0 };

  constructor(
    private stage: HTMLElement,
    private view: ShowroomView,
    private host: DragHost,
  ) {
    this.line.innerHTML = '<svg><path/></svg>';
    this.layer.setAttribute('aria-hidden', 'true');
    this.layer.append(this.line, this.socket);
    this.stage.append(this.layer, this.seam);
  }

  /** 行の横の案内を作り直す。案内を出さない画面では null */
  guide(list: HTMLElement | null): void {
    this.first = learned() ? null : (list?.querySelector<HTMLElement>('.prow:has(.pcard:not(.on))') ?? null);
    this.row = null;
    this.seam.className = 'gseam' + (learned() ? '' : ' teach');
    const card = h('span', 'gscard');
    card.innerHTML = HAND;
    this.seam.replaceChildren(h('i'), h('i'), h('i'), h('b', '', t('dragHint')), card);
    this.follow();
  }

  /** 触れている行のパーツが付く場所を光らせる（null で消す） */
  point(e: Entry | null, row: HTMLElement | null = null): void {
    if (this.held) return;
    this.row = e && !e.on && e.state === 'owned' ? row : null;
    this.mount = e && !e.on ? mountOf(e) : null;
    this.label(this.mount ? t(LABEL[this.mount]) : '');
    this.place();
  }

  /** 案内を、選んでいる行の高さへ合わせる。一覧を送って行が見えなくなったら隠す */
  private follow(): void {
    const row = this.row?.isConnected ? this.row : this.first;
    const box = !this.held && row?.isConnected ? row.getBoundingClientRect() : null;
    const list = box && row!.closest('#glist')?.getBoundingClientRect();
    const mid = box ? box.top + box.height / 2 : 0;
    this.seam.hidden = !box?.height || (!!list && (mid < list.top || mid > list.bottom));
    if (this.seam.hidden) return;
    const r = this.stage.getBoundingClientRect();
    // 数値の札にかかる高さでは、矢じりだけの細い形にする（比べる数字を隠さない）
    const nums = document.getElementById('gstats')?.getBoundingClientRect();
    this.seam.classList.toggle('slim', !!nums && mid > nums.top - this.seam.offsetHeight);
    this.seam.style.top = `${((mid - r.top) / r.height) * 100}%`;
  }

  private label(text: string): void {
    this.socket.replaceChildren(h('b', '', text));
  }

  /** 行を押し始めた。動いたらつかむ。動かさずに離せば、いつものクリックになる */
  press(entry: Entry, row: HTMLElement, ev: PointerEvent): void {
    if (entry.on || entry.state !== 'owned' || ev.button !== 0 || !ev.isPrimary || this.held) return;
    const { clientX: x0, clientY: y0, pointerId } = ev;
    const touch = ev.pointerType === 'touch';
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', esc, true);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const dx = Math.abs(e.clientX - x0),
        dy = Math.abs(e.clientY - y0);
      if (!this.held) {
        if (touch ? dx < TOUCH_GRIP || dx < dy : Math.hypot(dx, dy) < GRIP) return;
        this.grab(entry, row);
      }
      this.move(e.clientX, e.clientY);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop();
      if (!this.held) return;
      // 運んだ後の click で、行を押したことにしない
      const eat = (c: Event) => {
        c.stopPropagation();
        c.preventDefault();
      };
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => window.removeEventListener('click', eat, true));
      this.drop();
    };
    const cancel = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop();
      this.release(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.code !== 'Escape' || !this.held) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      stop();
      this.release(false);
    };
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', esc, true);
  }

  private grab(entry: Entry, row: HTMLElement): void {
    this.point(entry);
    const ghost = h('div', 'gghost');
    ghost.append(goodsPicture(pictureKey(entry), this.host.build), h('b', '', entry.title));
    document.body.append(ghost);
    this.held = { entry, row, ghost, over: false };
    row.classList.add('held');
    document.documentElement.classList.add('part-drag');
    this.stage.classList.add('accept');
    // 運ぶ間は台を止め、受け皿が逃げないようにする
    this.view.drag(0);
    this.host.preview(entry.patch, entry.title);
    sound.play('tap');
  }

  private move(x: number, y: number): void {
    const held = this.held!;
    // 狭い窓では画面全体を縮めている（fit-zoom.ts）ので、置く位置も同じ割合で直す
    const zoom = Number(document.documentElement.style.zoom) || 1;
    this.pointer = { x, y };
    held.ghost.style.left = `${x / zoom}px`;
    held.ghost.style.top = `${y / zoom}px`;
    const r = this.stage.getBoundingClientRect();
    held.over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
    this.stage.classList.toggle('on-machine', held.over);
    held.ghost.classList.toggle('on-machine', held.over);
    this.label(held.over ? t('dragDrop') : t(LABEL[this.mount!]));
    this.host.preview(held.entry.patch, held.entry.title);
    this.place();
  }

  private drop(): void {
    const { entry, over } = this.held!;
    this.release(over);
    if (!over) return;
    try {
      localStorage.setItem(LEARNED, '1');
    } catch {
      /* 覚えられなくても付けられる */
    }
    sound.play('stampWood');
    this.mount = mountOf(entry);
    this.place();
    this.stage.classList.add('snap');
    setTimeout(() => {
      this.stage.classList.remove('snap');
      this.point(null);
    }, 450);
    entry.onRow();
  }

  private release(took: boolean): void {
    const held = this.held;
    if (!held) return;
    this.held = null;
    held.row.classList.remove('held');
    document.documentElement.classList.remove('part-drag');
    this.stage.classList.remove('accept', 'on-machine');
    this.view.release();
    this.host.preview(null);
    if (took) return held.ghost.remove();
    // 付けずに離したら、元の行へ戻る
    const r = held.row.getBoundingClientRect();
    const zoom = Number(document.documentElement.style.zoom) || 1;
    held.ghost.classList.add('back');
    held.ghost.style.left = `${(r.left + 60) / zoom}px`;
    held.ghost.style.top = `${(r.top + r.height / 2) / zoom}px`;
    setTimeout(() => held.ghost.remove(), 220);
    this.point(null);
  }

  /** 受け皿と点線を、今のマシンの付く場所へ合わせる（毎フレーム呼ぶ） */
  place(): void {
    this.follow();
    this.layer.classList.toggle('on', !!this.mount);
    if (!this.mount) return;
    const [fx, fy] = this.view.anchor(this.mount);
    this.socket.style.left = `${fx * 100}%`;
    this.socket.style.top = `${fy * 100}%`;
    const svg = this.line.firstElementChild!,
      path = svg.firstElementChild!;
    if (!this.held) return path.setAttribute('d', '');
    const r = this.stage.getBoundingClientRect();
    svg.setAttribute('viewBox', `0 0 ${r.width} ${r.height}`);
    const x = this.pointer.x - r.left,
      y = this.pointer.y - r.top,
      tx = fx * r.width,
      ty = fy * r.height;
    path.setAttribute('d', `M${x} ${y} Q${(x + tx) / 2} ${Math.min(y, ty) - 60} ${tx} ${ty}`);
  }
}
