/**
 * ガレージ（ADR-098）: 起動して最初に入る中心の画面。
 * 自分のマシンを展示台で立体に見せ、車体・武装・塗りを変えるとその場で形と数値が変わる。
 * ここから試合（今はリーグ戦の代わりに NPC との1戦）へ出る。
 */
import type { Build, Slot } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import { stats } from '@toybot/engine';
import { ShowroomView } from '@toybot/render';
import { renderChips } from './chips';
import {
  EMBLEM_KEYS,
  PATTERN_KEYS,
  actionName,
  chassisName,
  descText,
  frameName,
  emblemName,
  npcName,
  partName,
  patternName,
  t,
  type UiKey,
} from './i18n';

/** 塗りに使える色（黄色は溜めの光り用に外してある、ADR-055） */
const PAINTS = [
  '#F1EDE2',
  '#3A3F55',
  '#D9473B',
  '#3C7BD9',
  '#3BA55C',
  '#F08A3C',
  '#B45CD6',
  '#F2A7C3',
  '#7A5536',
  '#8FD3E8',
];
type Tab = 'chassis' | 'arms' | 'chips' | 'paint';
const TAB_LABEL: Record<Tab, UiKey> = { chassis: 'tabChassis', arms: 'tabArms', chips: 'tabChips', paint: 'tabPaint' };
const ARMS: [Slot, UiKey][] = [
  ['main', 'slotMain'],
  ['sub', 'slotSub'],
  ['device', 'slotDevice'],
];

/** 小さな要素づくり。文字は textContent で入れる（名前に記号が入っても安全） */
function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

export class GarageScreen {
  readonly view: ShowroomView;
  private tab: Tab = 'chassis';
  private canvas = document.getElementById('showroom') as HTMLCanvasElement;
  private list = document.getElementById('glist')!;
  private tabs = document.getElementById('gtabs')!;
  private statsEl = document.getElementById('gstats')!;
  private nameEl = document.getElementById('gname')!;
  private oppEl = document.getElementById('gopp')!;
  private fightBtn = document.getElementById('fightBtn') as HTMLButtonElement;
  private hint = document.getElementById('ghint')!;
  opponent: Build;

  constructor(
    pixelRatio: number,
    public build: Build,
    private onChange: (b: Build) => void,
    private onFight: (me: Build, opp: Build) => void,
  ) {
    this.view = new ShowroomView(this.canvas, { pixelRatio });
    this.opponent = this.pickOpponent();
    // ドラッグで展示台を回す
    let lastX: number | null = null;
    this.canvas.addEventListener('pointerdown', (e) => {
      lastX = e.clientX;
      this.canvas.setPointerCapture(e.pointerId);
    });
    this.canvas.addEventListener('pointermove', (e) => {
      if (lastX === null) return;
      this.view.drag(e.clientX - lastX);
      lastX = e.clientX;
    });
    const up = () => {
      lastX = null;
      this.view.release();
    };
    this.canvas.addEventListener('pointerup', up);
    this.canvas.addEventListener('pointercancel', up);
    this.fightBtn.onclick = () => {
      if (stats(GAME_DATA, this.build).valid) this.onFight(this.build, this.opponent);
    };
    this.view.setBuild(build, GAME_DATA.frames[build.frame].r);
    this.render();
  }

  /** 次の相手（リーグの並びは段階3。今は NPC から選ぶ） */
  pickOpponent(): Build {
    this.opponent = NPCS[Math.floor(Math.random() * NPCS.length)];
    return this.opponent;
  }

  private set(patch: Partial<Build>): void {
    this.build = { ...this.build, ...patch, paint: { ...this.build.paint!, ...(patch.paint ?? {}) } };
    this.onChange(this.build);
    this.view.setBuild(this.build, GAME_DATA.frames[this.build.frame].r);
    this.render();
  }

  render(): void {
    const b = this.build;
    const s = stats(GAME_DATA, b);
    const chKey = Object.entries(GAME_DATA.chassis).find(
      ([, c]) => c.frame === b.frame && c.legs === b.legs && c.defense === b.defense,
    )?.[0];
    const ch = chKey ? GAME_DATA.chassis[chKey] : null;

    // 名前と車体
    this.nameEl.replaceChildren(
      h('div', 'big', b.name),
      h('div', 'sub', ch ? chassisName(chKey!, ch.name) : frameName(b.frame, GAME_DATA.frames[b.frame].name)),
    );

    // 数値（耐久・速さ・重量・出力・使える行動）
    const bar = (label: string, v: number, cap: number) => {
      const row = h('div', 'meter' + (v > cap ? ' over' : ''));
      row.append(h('span', 'k', label), h('span', 'v', `${v} / ${cap}`));
      const track = h('div', 'track');
      const fill = h('i');
      fill.style.width = `${Math.min(100, (100 * v) / cap)}%`;
      track.append(fill);
      row.append(track);
      return row;
    };
    const nums = h('div', 'nums');
    for (const [k, v] of [
      ['hp', s.hp],
      ['spd', s.spd],
    ] as [UiKey, number][]) {
      const n = h('div', 'num');
      n.append(h('b', '', String(v)), h('span', '', t(k)));
      nums.append(n);
    }
    const acts = h('div', 'acts');
    acts.append(h('span', 'k', t('acts')));
    for (const a of s.acts) acts.append(h('span', 'pill', actionName(a, GAME_DATA.actions[a]?.name ?? a)));
    const warn = h('div', 'warn');
    warn.textContent = !s.valid ? t('overO') : s.overW ? t('overW') : '';
    warn.hidden = s.valid && !s.overW;
    this.statsEl.replaceChildren(
      nums,
      bar(t('weight'), s.weight, s.wcap),
      bar(t('output'), s.output, s.ocap),
      acts,
      warn,
    );

    // タブ
    this.tabs.replaceChildren(
      ...(Object.keys(TAB_LABEL) as Tab[]).map((k) => {
        const btn = h('button', k === this.tab ? 'on' : '', t(TAB_LABEL[k]));
        btn.onclick = () => {
          this.tab = k;
          this.render();
        };
        return btn;
      }),
    );

    // 一覧
    if (this.tab === 'chassis') this.renderChassis(chKey);
    else if (this.tab === 'arms') this.renderArms();
    else if (this.tab === 'chips') this.list.replaceChildren(...renderChips(b, (chips) => this.set({ chips })));
    else this.renderPaint();

    // 相手と出撃
    const o = this.opponent;
    this.oppEl.replaceChildren(
      h('span', 'k', t('nextOpp')),
      h('b', '', npcName(o.name)),
      h('span', 'sub', frameName(o.frame, GAME_DATA.frames[o.frame].name)),
    );
    this.fightBtn.textContent = t('fight');
    this.fightBtn.disabled = !s.valid;
    this.hint.textContent = t('drag');
  }

  private card(on: boolean, title: string, lines: string[], badge?: { text: string; hit: boolean }): HTMLButtonElement {
    const c = h('button', 'opt' + (on ? ' on' : '')) as HTMLButtonElement;
    const top = h('div', 'top');
    top.append(h('b', '', title));
    if (badge) top.append(h('span', 'fit' + (badge.hit ? ' hit' : ''), badge.text));
    c.append(top);
    for (const l of lines) if (l) c.append(h('small', '', l));
    return c;
  }

  private renderChassis(cur: string | undefined): void {
    const out: HTMLElement[] = [];
    for (const z of ['S', 'M', 'L'] as const) {
      out.push(h('div', 'group', frameName(z, GAME_DATA.frames[z].name)));
      for (const [k, c] of Object.entries(GAME_DATA.chassis)) {
        if (c.frame !== z) continue;
        const lg = GAME_DATA.parts.legs[c.legs],
          df = GAME_DATA.parts.defense[c.defense];
        const acts = [lg.act, df.act]
          .filter((a): a is string => !!a)
          .map((a) => actionName(a, GAME_DATA.actions[a]?.name ?? a))
          .join('・');
        const card = this.card(k === cur, chassisName(k, c.name), [
          descText(c.d),
          `${partName(c.legs, lg.name)} · ${partName(c.defense, df.name)}${acts ? ` · ${acts}` : ''}`,
        ]);
        card.onclick = () => this.set({ frame: c.frame, legs: c.legs, defense: c.defense });
        out.push(card);
      }
    }
    this.list.replaceChildren(...out);
  }

  private renderArms(): void {
    const b = this.build;
    const out: HTMLElement[] = [];
    for (const [slot, label] of ARMS) {
      out.push(h('div', 'group', t(label)));
      for (const [k, p] of Object.entries(GAME_DATA.parts[slot])) {
        const lines = [descText(p.d), `${t('weight')} ${p.w} · ${t('output')} ${p.o}`];
        if (p.act) lines.push(`${t('acts')}: ${actionName(p.act, GAME_DATA.actions[p.act]?.name ?? p.act)}`);
        const badge = p.fit ? { text: `${p.fit}${t('fit')}`, hit: p.fit === b.frame } : undefined;
        const card = this.card(b[slot] === k, k === 'none' ? t('none') : partName(k, p.name), lines, badge);
        card.onclick = () => this.set({ [slot]: k } as Partial<Build>);
        out.push(card);
      }
    }
    this.list.replaceChildren(...out);
  }

  private renderPaint(): void {
    const b = this.build,
      p = b.paint!;
    const out: HTMLElement[] = [];
    out.push(h('div', 'group', t('name')));
    const input = h('input', 'name') as HTMLInputElement;
    input.maxLength = 12;
    input.value = b.name;
    input.onchange = () => this.set({ name: input.value.trim() || b.name });
    out.push(input);
    const swatches = (key: 'c1' | 'c2', label: UiKey) => {
      out.push(h('div', 'group', t(label)));
      const row = h('div', 'swrow');
      for (const c of PAINTS) {
        const sw = h('button', 'sw' + (p[key] === c ? ' on' : '')) as HTMLButtonElement;
        sw.style.background = c;
        sw.setAttribute('aria-label', c);
        sw.onclick = () => this.set({ paint: { ...p, [key]: c } });
        row.append(sw);
      }
      out.push(row);
    };
    swatches('c1', 'body');
    swatches('c2', 'accent');
    const choice = (label: UiKey, keys: string[], cur: string, name: (k: string) => string, k2: 'pat' | 'em') => {
      out.push(h('div', 'group', t(label)));
      const row = h('div', 'chiprow');
      for (const k of keys) {
        const btn = h('button', 'chip' + (cur === k ? ' on' : ''), name(k)) as HTMLButtonElement;
        btn.onclick = () => this.set({ paint: { ...p, [k2]: k } });
        row.append(btn);
      }
      out.push(row);
    };
    choice('pattern', PATTERN_KEYS, p.pat, patternName, 'pat');
    choice('emblem', EMBLEM_KEYS, p.em, emblemName, 'em');
    out.push(h('p', 'note', t('paintNote')));
    this.list.replaceChildren(...out);
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number): void {
    this.view.draw(dt);
  }
}
