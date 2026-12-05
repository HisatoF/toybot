/**
 * マシンの控え（プリセット、ADR-198）を選ぶ窓と、それを開くガレージのボタン。
 * 窓には、持っているマシンを 1 台 1 行で並べる（絵・名前・車体・装備のアイコン）。
 * 行を押すとそのマシンに替わる。名前を変える・消す（2 回押し）は行の右、足す（今のマシンの写し）は下。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, SHOP } from '@toybot/data';
import { chassisOf, missingItem, type Wallet } from '@toybot/economy';
import { chassisName, frameName, partName, t } from './i18n';
import {
  addMachine,
  dropMachine,
  machines,
  MAX_MACHINES,
  NAME_MAX,
  nameFor,
  refit,
  renameMachine,
  useMachine,
} from './machines';
import { portrait } from './menu-panels';
import { focusEl } from './pad';
import { partIcon, partKind } from './part-icons';

// main.ts は、組み替えの保存（keepMachine）もここから受け取る
export { keepMachine } from './machines';

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const svg = (d: string, size = 18) =>
  `<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
/** 入れ替え・鉛筆・ごみ箱・足す の線の絵 */
const SWAP = svg('<path d="M4 8h13l-3.5-3.5M20 16H7l3.5 3.5"/>');
const PEN = svg('<path d="M4 20l1-4L16.5 4.5l3 3L8 19z"/><path d="M14 7l3 3"/>');
const BIN = svg('<path d="M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13"/>');
const PLUS = svg('<path d="M12 5v14M5 12h14"/>');
/** 行に並べる装備の順 */
const GEAR = ['main', 'sub', 'device', 'defense'] as const;

export class MachineMenu {
  private root = document.getElementById('machModal')!;
  private box = h('div', 'setbox machbox');
  private btn = document.getElementById('gmach')!;
  private back: HTMLElement | null = null;
  /** 名前を変えている行・消すのを確かめている行（どちらも無ければ -1） */
  private editing = -1;
  private armed = -1;

  /**
   * @param garage ガレージ（今のマシンの構成と、その書き換え）
   * @param wallet 今の持ち物（替える前に、持っているパーツだけで組めるかを見る）
   */
  constructor(
    private garage: { readonly build: Build; set(patch: Partial<Build>): void },
    private wallet: () => Wallet,
  ) {
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-modal', 'true');
    this.root.append(this.box);
    // 外側を押したら閉じる
    this.root.addEventListener('mousedown', (e) => {
      if (e.target === this.root) this.close();
    });
    // ガレージが名前を描き直すたびに（組み替え・言語の切り替え）、ボタンも描き直す
    new MutationObserver(() => this.renderBtn()).observe(document.getElementById('gname')!, { childList: true });
    this.renderBtn();
  }

  get isOpen(): boolean {
    return !this.root.hidden;
  }
  /** 中の要素（パッドの移動の範囲） */
  get el(): HTMLElement {
    return this.box;
  }

  open(): void {
    this.back = document.activeElement as HTMLElement | null;
    this.editing = this.armed = -1;
    this.root.hidden = false;
    this.render();
    const on = this.box.querySelector<HTMLElement>('.mpick.on');
    if (on) focusEl(on);
  }

  close(): void {
    if (!this.isOpen) return;
    this.root.hidden = true;
    this.renderBtn();
    (this.back?.isConnected ? this.back : this.btn.querySelector('button'))?.focus({ preventScroll: true });
  }

  /** Esc: 名前の欄を開いていれば欄だけ閉じる。そうでなければ窓を閉じる */
  key(e: KeyboardEvent): void {
    if (e.code !== 'Escape') return;
    e.preventDefault();
    if (this.editing >= 0) {
      this.editing = -1;
      this.render();
    } else this.close();
  }

  /** ガレージの名前の下のボタン（今が何台目か） */
  private renderBtn(): void {
    const m = machines();
    const b = h('button', 'ghost machbtn') as HTMLButtonElement;
    b.innerHTML = SWAP;
    b.append(h('span', '', t('machBtn')), h('small', '', `${m.cur + 1} / ${m.list.length}`));
    b.onclick = () => this.open();
    this.btn.replaceChildren(b);
  }

  /** i 番のマシンに替える（持ち物に合わせ直してから、ガレージへ渡す） */
  private use(i: number): void {
    const b = refit(useMachine(i), this.wallet().loot ?? []);
    // 前のマシンの癖・特殊チップが残らないように、無い項目は消してから入れる
    this.garage.set({
      opts: undefined,
      ench: undefined,
      special: undefined,
      specialSub: undefined,
      tip: undefined,
      ...b,
    });
  }

  private row(b: Build, i: number, cur: number, n: number): HTMLElement {
    const on = i === cur;
    const row = h('div', 'mrow');
    const key = chassisOf(GAME_DATA, b);
    const missing = !on && missingItem(this.wallet(), SHOP, GAME_DATA, refit(b, this.wallet().loot ?? [])) !== null;

    const pick = h('button', 'opt mpick' + (on ? ' on' : '')) as HTMLButtonElement;
    pick.setAttribute('aria-pressed', String(on));
    pick.setAttribute('aria-label', `${b.name}: ${t(on ? 'machUsing' : 'machUse')}`);
    pick.disabled = missing;
    const text = h('span', 'mtext');
    const gear = h('span', 'mgear');
    // 装備のアイコンは、行が違っても同じ列に並べる（付けていない所は空ける）
    for (const s of GEAR) {
      const part = GAME_DATA.parts[s][b[s]];
      const ic = h('i');
      if (part && b[s] !== 'none') {
        ic.innerHTML = partIcon(partKind(s, part), 18);
        ic.title = partName(b[s], part.name);
      } else ic.className = 'none';
      gear.append(ic);
    }
    const line = h('span', 'mline');
    line.append(h('b', '', b.name), ...(on ? [h('span', 'mnow', t('machUsing'))] : []));
    text.append(
      line,
      h(
        'small',
        missing ? 'warn' : '',
        missing
          ? t('machMissing')
          : key
            ? chassisName(key, GAME_DATA.chassis[key].name)
            : frameName(b.frame, GAME_DATA.frames[b.frame].name),
      ),
    );
    pick.append(portrait(b, 0, 'mpic', 160), text, gear);
    pick.onclick = () => {
      if (!on) this.use(i);
      this.close();
    };

    if (this.editing === i) {
      // 名前の欄: Enter か欄の外で決める（かぶる名前には番号が付く）
      const input = h('input', 'name mname') as HTMLInputElement;
      input.maxLength = NAME_MAX;
      input.value = b.name;
      input.setAttribute('aria-label', t('machRename'));
      const done = () => {
        if (this.editing !== i) return;
        this.editing = -1;
        const want = input.value.trim();
        if (want && want !== b.name) {
          if (on) this.garage.set({ name: nameFor(want) });
          else renameMachine(i, want);
        }
        this.render();
      };
      input.onkeydown = (e) => e.code === 'Enter' && done();
      input.onblur = done;
      text.replaceChildren(input);
      // ボタンの中に入力欄は置けないので、欄は行の上に重ねる
      const wrap = h('div', 'opt mpick medit' + (on ? ' on' : ''));
      wrap.append(...pick.childNodes);
      row.append(wrap);
      queueMicrotask(() => (input.focus(), input.select()));
    } else row.append(pick);

    const acts = h('div', 'macts');
    const pen = h('button', 'ghost micon') as HTMLButtonElement;
    pen.innerHTML = PEN;
    pen.title = t('machRename');
    pen.setAttribute('aria-label', `${b.name}: ${t('machRename')}`);
    pen.onclick = () => {
      this.editing = this.editing === i ? -1 : i;
      this.armed = -1;
      this.render();
    };
    const armed = this.armed === i;
    const bin = h('button', 'ghost micon mbin' + (armed ? ' armed' : '')) as HTMLButtonElement;
    // 確かめている間は、2 つのボタンの幅いっぱいに「本当に消す」と出す（行の幅は変えない）
    if (armed) bin.textContent = t('machDeleteSure');
    else bin.innerHTML = BIN;
    // 使っているマシンと、最後の 1 台は消せない
    bin.disabled = on || n < 2;
    bin.title = on ? t('machNoDelete') : t(armed ? 'machDeleteSure' : 'machDelete');
    bin.setAttribute('aria-label', `${b.name}: ${bin.title}`);
    bin.onclick = () => {
      if (armed) dropMachine(i);
      this.armed = armed ? -1 : i;
      this.editing = -1;
      this.render();
    };
    acts.append(...(armed ? [bin] : [pen, bin]));
    row.append(acts);
    return row;
  }

  private render(): void {
    const m = machines();
    const head = h('div', 'sethead');
    const x = h('button', 'ghost setclose', t('close')) as HTMLButtonElement;
    x.onclick = () => this.close();
    head.append(h('h2', '', t('machTitle')), x);

    const list = h('div', 'mlist');
    m.list.forEach((b, i) => list.append(this.row(i === m.cur ? this.garage.build : b, i, m.cur, m.list.length)));

    const full = m.list.length >= MAX_MACHINES;
    const add = h('button', 'ghost madd') as HTMLButtonElement;
    add.innerHTML = PLUS;
    add.append(t('machAdd'));
    add.disabled = full;
    add.onclick = () => {
      const i = addMachine();
      if (i < 0) return;
      // 足したマシンに替えて、すぐ名前を付けられるようにする
      this.use(i);
      this.editing = i;
      this.armed = -1;
      this.render();
    };
    const foot = h('div', 'mfoot');
    foot.append(add, h('span', 'mcount', full ? t('machFull') : `${m.list.length} / ${MAX_MACHINES}`));

    this.box.replaceChildren(head, h('p', 'mnote', t('machNote')), list, foot);
    this.renderBtn();
  }
}
