/**
 * 立体の画面に重ねる表示: 上の名札と時間、マシンの頭上の耐久のゲージと、切り替わったときだけの行動名、命中の数字。結果は result.ts。
 * 文字は HTML で出す（くっきり読め、日英の切り替えが楽。ADR-095）。
 */
import type { BattleEvent, Build } from '@toybot/types';
import { readMachine } from '@toybot/record';
import type { BattleView } from '@toybot/render';
import { actionName, npcName, t } from './i18n';

export interface HudMatch {
  builds: [Build, Build];
  maxHp: [number, number];
  frameNames: [string, string];
  actions: Record<string, { name: string }>;
  /** A が自分のマシン（名前はそのまま出す） */
  mine?: boolean;
}

type Ev = BattleEvent & {
  hit?: boolean;
  fire?: boolean;
  boom?: boolean;
  read?: boolean;
  finish?: boolean;
  launch?: boolean;
  beam?: boolean;
  bank?: boolean;
  bounceAt?: boolean;
  dmg?: number;
  n?: number;
  g?: boolean;
  kind?: string;
  tx: number;
  ty: number;
};

const el = (cls: string, parent: HTMLElement, tag = 'div') => {
  const e = document.createElement(tag);
  e.className = cls;
  parent.appendChild(e);
  return e;
};

/** 行動名を出す長さ（試合の 30 フレーム = 1 秒）と、終わりに薄れていく長さ */
const TAG_FRAMES = 18;
const TAG_FADE = 5;

/** 頭上の札1台分: 行動名と耐久のゲージ（ADR-113: どのモードでも全員分を頭上に出す） */
interface Over {
  box: HTMLElement;
  tag: HTMLElement;
  bar: HTMLElement;
  ghost: HTMLElement;
  num: HTMLElement;
}

/** 頭上の札が重ならないように、近い札を上へずらす（画面の上にある順に見る） */
export function unstack(at: { x: number; y: number }[], w = 140, h = 44): void {
  const order = at.map((_, k) => k).sort((p, q) => at[q].y - at[p].y);
  for (let n = 1; n < order.length; n++) {
    const me = at[order[n]];
    for (let j = 0; j < n; j++) {
      const o = at[order[j]];
      if (Math.abs(me.x - o.x) < w && Math.abs(me.y - o.y) < h) me.y = o.y - h;
    }
  }
}

/** 上の端の名札・時間が占める四角（#hud の中の座標。b は下の端） */
export interface Band {
  l: number;
  r: number;
  b: number;
}

/**
 * 頭上の札が上の端の名札・時間の下に潜らないよう、重なるときは帯の下まで下げる（hisato: 時間よりHPが前に出ている）。
 * y は札の下の端（札は translate(-50%, -100%) で置く）。横に重ならない帯は見ない
 */
export function belowBand(x: number, y: number, w: number, h: number, bands: readonly Band[]): number {
  for (const z of bands) if (x - w / 2 < z.r && x + w / 2 > z.l && y - h < z.b) y = z.b + h;
  return y;
}

export class Hud {
  /** 上の端の名札（誰がどちらかだけ。耐久は頭上で見る） */
  private plates: { box: HTMLElement; name: HTMLElement; sub: HTMLElement }[] = [];
  private overs: Over[] = [];
  private timer: HTMLElement;
  private popPool: HTMLElement[] = [];
  private m: HudMatch | null = null;
  /** 大きく見せる1台（自分のマシンなど）。無ければ全員同じ大きさ */
  private focus = -1;

  constructor(
    private root: HTMLElement,
    private pops: HTMLElement,
  ) {
    for (const side of ['a', 'b']) {
      const p = el(`plate ${side}`, root);
      this.plates.push({ box: p, name: el('name', p), sub: el('sub', p) });
      const box = el(`over ${side}`, root);
      const tag = el('tag', box);
      const g = el('ohp', box);
      const track = el('track', g);
      // 減った分は少し遅れて消える（どれだけ削られたかが目で追える）
      const ghost = el('ghost', track, 'b');
      this.overs.push({ box, tag, ghost, bar: el('', track, 'i'), num: el('onum', g) });
    }
    this.timer = el('timer', root);
  }

  load(m: HudMatch): void {
    this.m = m;
    this.setFocus(m.mine ? 0 : -1);
    this.relabel();
  }

  /** 注目の1台を大きく見せる（-1 で無し）。全員分の頭上ゲージはそのまま出す */
  setFocus(k: number): void {
    this.focus = k;
    this.overs.forEach((o, n) => o.box.classList.toggle('focus', n === k));
  }

  /** 試合前の演出の間などに、重ね表示をまとめて隠す */
  setVisible(on: boolean): void {
    this.root.classList.toggle('off', !on);
    this.pops.classList.toggle('off', !on);
  }

  /** 言語を変えたときに名前を書き直す */
  relabel(frameNames?: [string, string]): void {
    const m = this.m;
    if (!m) return;
    if (frameNames) m.frameNames = frameNames;
    m.builds.forEach((b, k) => {
      this.plates[k].name.textContent = m.mine && k === 0 ? b.name : npcName(b.name);
      this.plates[k].sub.textContent = m.frameNames[k];
    });
  }

  private label(x: ReturnType<typeof readMachine>): string {
    const acts = this.m!.actions;
    const nm = (k: string) => actionName(k, acts[k]?.name ?? k);
    const parts: string[] = [];
    if (x.defensePose) parts.push(nm(x.defensePose));
    if (x.attackPose) parts.push(nm(x.attackPose));
    if (x.move && x.move !== 'hold' && x.move !== x.defensePose) parts.push(nm(x.move));
    return parts.join(' + ') || t('hold');
  }

  /** 今の行動名になってから何フレームたったか（TAG_FRAMES まで見る。試合の最初は切り替わりと見なさない） */
  private sinceChange(frames: readonly { a: unknown[]; b: unknown[] }[], i: number, k: number, label: string): number {
    for (let n = 1; n <= TAG_FRAMES && i - n >= 0; n++) {
      const f = frames[i - n];
      if (this.label(readMachine(k ? f.b : f.a)) !== label) return n - 1;
    }
    return TAG_FRAMES;
  }

  /** 上の端の名札と時間の四角（少し隙間を足す） */
  private bands(): Band[] {
    const base = this.root.getBoundingClientRect();
    return [this.timer, ...this.plates.map((p) => p.box)].map((e) => {
      const r = e.getBoundingClientRect();
      return { l: r.left - base.left, r: r.right - base.left, b: r.bottom - base.top + 6 };
    });
  }

  update(view: BattleView, frames: readonly { a: unknown[]; b: unknown[] }[], pos: number, post: number): void {
    const m = this.m;
    if (!m) return;
    const i = Math.max(0, Math.min(frames.length - 1, Math.floor(pos)));
    const f = frames[i];
    const snaps = [readMachine(f.a), readMachine(f.b)];
    const at = snaps.map((s) => view.project(s.x, s.y, 70 + s.height * 60));
    unstack(at);
    const bands = this.bands();
    const before = frames[Math.max(0, i - 14)];
    const prev = [readMachine(before.a), readMachine(before.b)];
    snaps.forEach((s, k) => {
      const o = this.overs[k];
      const hp = Math.max(0, s.hp),
        ratio = hp / m.maxHp[k];
      o.bar.style.width = `${100 * ratio}%`;
      o.ghost.style.width = `${(100 * Math.max(hp, prev[k].hp)) / m.maxHp[k]}%`;
      o.num.textContent = String(Math.ceil(hp));
      o.box.classList.toggle('low', ratio > 0 && ratio < 0.3);
      o.box.classList.toggle('down', hp <= 0);
      // 注目の1台は手前に重ねる
      o.box.style.zIndex = k === this.focus ? '2' : '1';
      // 行動名は作戦が切り替わったときだけ短く出す（hisato: 0.6秒くらい）
      const label = this.label(s);
      const age = this.sinceChange(frames, i, k, label);
      const show = post === 0 && age < TAG_FRAMES;
      o.tag.hidden = !show;
      if (show) {
        o.tag.textContent = label;
        o.tag.classList.toggle('wind', s.windingUp);
        o.tag.style.opacity = String(Math.min(1, (TAG_FRAMES - age) / TAG_FADE));
      }
      // 行動名の出し入れで札の高さが変わるので、置き場所は中身を決めた後に決める
      const y = belowBand(at[k].x, at[k].y, o.box.offsetWidth, o.box.offsetHeight, bands);
      o.box.style.left = `${at[k].x}px`;
      o.box.style.top = `${y}px`;
    });
    const sec = Math.max(0, 60 - i / 30);
    this.timer.textContent = sec.toFixed(0);
    this.timer.classList.toggle('hurry', sec <= 10 && post === 0);

    // 命中の数字・読み勝ちなど（最近 36 フレーム）
    let used = 0;
    for (const { e, age } of view.eventsAround(i, 36)) {
      const ev = e as Ev;
      let text = '',
        color = '#F3F1EA',
        size = 16,
        life = 24 / 36;
      if (ev.read) {
        text = t('readWin');
        color = '#9B8CFF';
        size = 22;
        life = 1;
      } else if (ev.finish || ev.launch) {
        text = ev.finish ? `${t('finish')} ${ev.n ?? ''}${t('hits')}` : t('launched');
        color = ev.finish ? '#FFC845' : '#B8F0FF';
        size = 20;
        life = 30 / 36;
      } else if (ev.beam || ev.bank || ev.bounceAt || ev.fire || ev.boom) continue;
      else {
        text = ev.hit ? `-${ev.dmg}` : t('dodged');
        color = !ev.hit ? '#F3F1EA' : ev.kind === 'reflected' ? '#8FD3E8' : ev.g ? '#9B8CFF' : '#FFE08A';
        size = ev.hit ? 20 : 14;
      }
      if (age > life) continue;
      const k = age / life;
      let p = this.popPool[used];
      if (!p) {
        p = el('pop', this.pops);
        this.popPool.push(p);
      }
      used++;
      const at = view.project(ev.tx, ev.ty, 40);
      p.hidden = false;
      p.textContent = text;
      p.style.color = color;
      p.style.fontSize = `${size}px`;
      p.style.left = `${at.x + 14}px`;
      p.style.top = `${at.y - k * 30}px`;
      p.style.opacity = String(Math.min(1, (1 - k) * 1.6));
      // ぽんと大きく出てから落ち着く
      const sc = k < 0.1 ? 0.5 + (k / 0.1) * 0.8 : Math.max(1, 1.3 - (k - 0.1) * 2);
      p.style.transform = `translate(-50%, -100%) scale(${sc.toFixed(3)})`;
      p.classList.toggle('big', size >= 20);
    }
    for (let n = used; n < this.popPool.length; n++) this.popPool[n].hidden = true;
  }
}
