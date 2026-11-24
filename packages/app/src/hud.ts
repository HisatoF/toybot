/**
 * 立体の画面に重ねる表示: 名前と体力、時間、マシンの頭上の行動名、命中の数字。結果は result.ts。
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

export class Hud {
  private plates: {
    box: HTMLElement;
    name: HTMLElement;
    sub: HTMLElement;
    bar: HTMLElement;
    ghost: HTMLElement;
    num: HTMLElement;
  }[] = [];
  private timer: HTMLElement;
  private tags: HTMLElement[] = [];
  private popPool: HTMLElement[] = [];
  private m: HudMatch | null = null;

  constructor(
    private root: HTMLElement,
    private pops: HTMLElement,
  ) {
    for (const side of ['a', 'b']) {
      const p = el(`plate ${side}`, root);
      const top = el('ptop', p);
      const name = el('name', top),
        num = el('hpnum', top);
      const sub = el('sub', p);
      const hp = el('hp', p);
      // 減った分は少し遅れて消える（どれだけ削られたかが目で追える）
      const ghost = el('ghost', hp, 'b');
      this.plates.push({ box: p, name, sub, num, ghost, bar: el('', hp, 'i') });
    }
    this.timer = el('timer', root);
    this.tags = [el('tag', root), el('tag', root)];
  }

  load(m: HudMatch): void {
    this.m = m;
    this.relabel();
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

  update(view: BattleView, frames: readonly { a: unknown[]; b: unknown[] }[], pos: number, post: number): void {
    const m = this.m;
    if (!m) return;
    const i = Math.max(0, Math.min(frames.length - 1, Math.floor(pos)));
    const f = frames[i];
    const snaps = [readMachine(f.a), readMachine(f.b)];
    const at2 = snaps.map((s) => view.project(s.x, s.y, 70 + s.height * 60));
    // 2台が近いときは頭上の札が重ならないように、上にある方をさらに上げる
    if (Math.abs(at2[0].x - at2[1].x) < 140 && Math.abs(at2[0].y - at2[1].y) < 26) {
      const up = at2[0].y <= at2[1].y ? 0 : 1;
      at2[up].y = Math.min(at2[up].y, at2[1 - up].y) - 28;
    }
    const before = frames[Math.max(0, i - 14)];
    const prev = [readMachine(before.a), readMachine(before.b)];
    snaps.forEach((s, k) => {
      const pl = this.plates[k];
      const hp = Math.max(0, s.hp),
        ratio = hp / m.maxHp[k];
      pl.bar.style.width = `${100 * ratio}%`;
      pl.ghost.style.width = `${(100 * Math.max(hp, prev[k].hp)) / m.maxHp[k]}%`;
      pl.num.textContent = String(Math.ceil(hp));
      pl.box.classList.toggle('low', ratio > 0 && ratio < 0.3);
      const tag = this.tags[k];
      const at = at2[k];
      tag.style.left = `${at.x}px`;
      tag.style.top = `${at.y}px`;
      tag.textContent = this.label(s) + (s.chain >= 2 ? `  ${s.chain} ${t('hits')}` : '');
      tag.classList.toggle('wind', s.windingUp);
      tag.hidden = post > 0;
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
