/**
 * ガレージの装着をドラッグ＆ドロップでもできるようにする（ADR-300）。押して付ける操作はそのまま残す（パッド・キーボードも同じ）。
 * - 行に触れると、マシンの付く場所が光る（主武器・サブ・装置・車体）
 * - 行をつかむと、パーツの立体が、付いたときと同じ大きさ・向きで指に付いてくる（札やアイコンにはしない）
 * - マシンの面のどこで離しても付く（小さな的を狙わせない）。付く場所へ滑り込んで本物と入れ替わる。外で離すと元の行へ戻る
 * - 取り違えを防ぐ: 指はマシンの方（左）へはっきり動いたときだけつかみ、先に縦へ動いたら一覧の送りに任せる。
 *   押したままの小さなずれはクリックのまま。面の端では付けない
 * - 選んでいる行のすぐ横（マシンの側）に案内を出し、行を移ると付いてくる。初めて運べるまでは、何も選んでいなくても
 *   いちばん上の運べる行に出し、手がパーツを運ぶ動きを見せる
 */
import type { Build } from '@toybot/types';
import type { Mount, ShowroomView } from '@toybot/render';
import type { Entry } from './part-detail';
import { GAME_DATA } from '@toybot/data';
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
/** つかんだと見なす動き（px）。指は縦の送りと分けるので、左へ、縦の 1.5 倍より大きく動いたときだけ */
const GRIP = 8;
const TOUCH_GRIP = 14;
const TOUCH_SLANT = 1.5;
/** マウスで、押した所からこの近さで離したら、手がずれただけのクリックと見る */
const SLIP = 24;
/** 行の左端はマシンの面のすぐ隣なので、面へこれだけ入るまでは付けない */
const INSIDE = 40;
/** 離したパーツが、付く場所へ滑り込む時間（ミリ秒） */
const DOCK = 130;

const HAND =
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 12V5.5a1.8 1.8 0 0 1 3.6 0V10l5.6 1.2c1.5.3 2.4 1.6 2.2 3.1l-.6 4c-.3 1.9-1.6 3.2-3.5 3.2H11c-1.1 0-2-.5-2.7-1.4L4.6 15c-.7-1 .1-2.4 1.4-2.2z" fill="var(--paper)" stroke="var(--ink)" stroke-width="1.8" stroke-linejoin="round"/></svg>';

const mountOf = (e: Entry): Mount => (e.loot?.slot ?? e.id.split('.')[0]) as Mount;
/** 運べる行か。「なし」は運ぶ物がないので、押して外すだけ */
export const movable = (e: Entry): boolean => !e.on && e.state === 'owned' && !e.id.endsWith('.none');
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
  /** 付いたときの絵の中心（マシンの面の中の割合） */
  dock: [number, number];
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
    this.first = learned() ? null : (list?.querySelector<HTMLElement>('.prow.movable') ?? null);
    this.row = null;
    this.seam.className = 'gseam' + (learned() ? '' : ' teach');
    const card = h('span', 'gscard');
    // 手が運ぶのは、案内を出している行のパーツそのもの
    const key = this.first?.dataset.id ?? '';
    if (/^(main|sub|device|chassis)\./.test(key)) card.append(goodsPicture(key, this.host.build));
    card.insertAdjacentHTML('beforeend', HAND);
    this.seam.replaceChildren(h('i'), h('i'), h('i'), h('b', '', t('dragHint')), card);
    this.follow();
  }

  /** 触れている行のパーツが付く場所を光らせる（null で消す） */
  point(e: Entry | null, row: HTMLElement | null = null): void {
    if (this.held) return;
    this.row = e && movable(e) ? row : null;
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
    if (!movable(entry) || ev.button !== 0 || !ev.isPrimary || this.held) return;
    const { clientX: x0, clientY: y0, pointerId } = ev;
    const touch = ev.pointerType !== 'mouse';
    const stop = () => {
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', esc, true);
      window.removeEventListener('blur', lost);
    };
    const move = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      const left = x0 - e.clientX,
        dy = Math.abs(e.clientY - y0);
      if (!this.held) {
        if (Math.hypot(left, dy) < (touch ? TOUCH_GRIP : GRIP)) return;
        // 縦や右へ動いた指は、つかむつもりではない。この指が離れるまで、もうつかまない
        if (touch && left < dy * TOUCH_SLANT) return stop();
        this.grab(entry, row);
      }
      this.move(e.clientX, e.clientY);
    };
    const up = (e: PointerEvent) => {
      if (e.pointerId !== pointerId) return;
      stop();
      if (!this.held) return;
      const slip = !touch && !this.held.over && Math.hypot(e.clientX - x0, e.clientY - y0) < SLIP;
      // 運んだ後の click で、行を押したことにしない
      const eat = (c: Event) => {
        c.stopPropagation();
        c.preventDefault();
      };
      window.addEventListener('click', eat, { capture: true, once: true });
      setTimeout(() => {
        window.removeEventListener('click', eat, true);
        // 押した所から少しずれただけなら、行を押したのと同じにする
        if (slip) row.querySelector<HTMLElement>('.pcard')?.click();
      });
      if (slip) this.release(false);
      else this.drop();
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
    const lost = () => {
      stop();
      this.release(false);
    };
    window.addEventListener('blur', lost);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', esc, true);
  }

  private grab(entry: Entry, row: HTMLElement): void {
    this.point(entry);
    const next = { ...this.host.build, ...entry.patch };
    const mount = mountOf(entry);
    const shot = this.view.lift(next, GAME_DATA.frames[next.frame].r, mount);
    const ghost = h('div', `gghost ${mount}`);
    const [x, y, w, hgt] = shot?.box ?? [0.5, 0.5, 0, 0];
    if (shot) {
      const r = this.stage.getBoundingClientRect();
      const zoom = Number(document.documentElement.style.zoom) || 1;
      shot.image.style.width = `${(w * r.width) / zoom}px`;
      shot.image.style.height = `${(hgt * r.height) / zoom}px`;
      ghost.append(shot.image);
    }
    document.body.append(ghost);
    this.held = { entry, row, ghost, dock: [x + w / 2, y + hgt / 2], over: false };
    row.classList.add('held');
    document.documentElement.classList.add('part-drag');
    this.stage.classList.add('accept');
    this.host.preview(entry.patch, entry.title);
    sound.play('tap');
  }

  private move(x: number, y: number): void {
    const held = this.held!;
    this.pointer = { x, y };
    this.carry(held.ghost, x, y);
    const r = this.stage.getBoundingClientRect();
    held.over = x >= r.left && x <= r.right - INSIDE && y >= r.top && y <= r.bottom;
    this.stage.classList.toggle('on-machine', held.over);
    held.ghost.classList.toggle('on-machine', held.over);
    this.view.vacate(held.over ? this.mount : null);
    this.label(held.over ? t('dragDrop') : t(LABEL[this.mount!]));
    this.host.preview(held.entry.patch, held.entry.title);
    this.place();
  }

  /** 運ぶ絵を置く。狭い窓では画面全体を縮めている（fit-zoom.ts）ので、位置も同じ割合で直す */
  private carry(ghost: HTMLElement, x: number, y: number): void {
    const zoom = Number(document.documentElement.style.zoom) || 1;
    ghost.style.left = `${x / zoom}px`;
    ghost.style.top = `${y / zoom}px`;
  }

  private drop(): void {
    const { entry, over, ghost, dock } = this.held!;
    if (!over) return this.release(false);
    const r = this.stage.getBoundingClientRect();
    ghost.classList.add('dock');
    this.carry(ghost, r.left + dock[0] * r.width, r.top + dock[1] * r.height);
    // 滑り込む間に別の行をつかませない（held を残しておく）
    setTimeout(() => this.fix(entry), DOCK);
  }

  private fix(entry: Entry): void {
    if (this.held?.entry !== entry) return;
    this.release(true);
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
    this.view.settle();
    this.host.preview(null);
    if (took) return held.ghost.remove();
    // 付けずに離したら、元の行へ戻る
    const r = held.row.getBoundingClientRect();
    held.ghost.classList.add('back');
    this.carry(held.ghost, r.left + 60, r.top + r.height / 2);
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
