/**
 * 立体の画面に重ねる表示: 上の名札と時間、マシンの頭上の耐久のゲージと、切り替わったときだけの行動名、命中の数字。結果は result.ts。
 * 文字は HTML で出す（くっきり読め、日英の切り替えが楽。ADR-095）。
 */
import type { BattleEvent, Build } from '@toybot/types';
import { readMachine } from '@toybot/record';
import { GAME_DATA } from '@toybot/data';
import { specialsAt, type BattleView } from '@toybot/render';
import { actionName, npcName, t } from './i18n';
import { specialIcon } from './special-icons';
import { effFamily, specialName } from './special-text';
import { momentAt, momentsOf, type Moment } from './moments';

export interface HudMatch {
  builds: [Build, Build];
  maxHp: [number, number];
  frameNames: [string, string];
  actions: Record<string, { name: string }>;
  /** A が自分のマシン（名前はそのまま出す） */
  mine?: boolean;
  /** 試合の出来事（特殊チップが効いている間を引くのに使う） */
  events: readonly BattleEvent[];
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
  /** クリティカル・装甲で大きく弾かれた命中・特殊チップが効き始めた */
  crit?: boolean;
  /** 読み勝ちの見返りで出たクリティカル */
  rd?: boolean;
  ar?: boolean;
  special?: string;
  /** 特殊チップの副が効き始めた */
  sub?: boolean;
  /** 合図なしの付き直し（効いている間の絵のためだけの記録） */
  quiet?: boolean;
  /** 場外に落ちた（from が落ちた側） */
  out?: boolean;
  /** ため撃ち（待って強くなったサブ武器の一発）の倍率 */
  charged?: number;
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
/** 副の特殊チップの合図を、主の合図より下げて出す量（px）。主の文字 1 行ぶん */
const SUB_POP_DROP = 24;
const TAG_FRAMES = 18;
const TAG_FADE = 5;

/** 頭上の札1台分: 行動名と耐久のゲージ（ADR-113: どのモードでも全員分を頭上に出す） */
interface Over {
  box: HTMLElement;
  tag: HTMLElement;
  bar: HTMLElement;
  ghost: HTMLElement;
  num: HTMLElement;
  /** 特殊チップが効いている間だけ出す絵 [主, 副] */
  sp: HTMLElement[];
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

export class Hud {
  /** 上の端の名札（誰がどちらかだけ。耐久は頭上で見る） */
  private plates: { box: HTMLElement; name: HTMLElement; sub: HTMLElement }[] = [];
  private overs: Over[] = [];
  private timer: HTMLElement;
  /** 実況の札（先制・逆転・追い上げ・あとわずか）と、その試合の山場の一覧 */
  private telop: HTMLElement;
  private moments: { frames: unknown; list: Moment[] } | null = null;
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
      const bar = el('', track, 'i'),
        num = el('onum', g);
      // 特殊チップが効いている間だけ、札の右に絵を出す（主は大きく、副は小さく）
      const osp = el('osp', box);
      this.overs.push({ box, tag, ghost, bar, num, sp: [el('ospi', osp), el('ospi sub', osp)] });
    }
    this.timer = el('timer', root);
    this.telop = el('telop', root);
    this.telop.hidden = true;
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

  /** 実況の札: 記録の耐久の動きから拾った山場を、起きてから 1.6 秒だけ時計の下に出す（再生位置から決まる） */
  private showMoment(frames: readonly { a: unknown[]; b: unknown[] }[], i: number, post: number): void {
    const m = this.m!;
    if (this.moments?.frames !== frames) {
      const hp = frames.map((f) => [f.a[2] as number, f.b[2] as number] as const);
      this.moments = { frames, list: momentsOf(hp, m.maxHp) };
    }
    const hit = post === 0 ? momentAt(this.moments.list, i) : null;
    this.telop.hidden = !hit;
    if (!hit) return;
    const { kind, side } = hit.m;
    const key = { first: 'mFirst', turn: 'mTurn', chase: 'mChase', clutch: 'mClutch' } as const;
    const b = side === 1 ? m.builds[1] : m.builds[0];
    const who = side < 0 ? '' : m.mine && side === 0 ? b.name : npcName(b.name);
    this.telop.textContent = who ? `${t(key[kind])} ${who}` : t(key[kind]);
    this.telop.className = `telop ${kind}` + (side < 0 ? '' : side === 0 ? ' a' : ' b');
    // 出るときに少し弾み、終わりに薄れる
    const a = hit.age;
    this.telop.style.opacity = String(Math.min(1, a * 8, (1 - a) * 4));
    this.telop.style.transform = `translateX(-50%) scale(${(1 + 0.25 * Math.max(0, 1 - a * 6)).toFixed(3)})`;
  }

  update(view: BattleView, frames: readonly { a: unknown[]; b: unknown[] }[], pos: number, post: number): void {
    const m = this.m;
    if (!m) return;
    const i = Math.max(0, Math.min(frames.length - 1, Math.floor(pos)));
    const f = frames[i];
    const snaps = [readMachine(f.a), readMachine(f.b)];
    const at = snaps.map((s) => view.project(s.x, s.y, 70 + s.height * 60));
    unstack(at);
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
      o.box.style.left = `${at[k].x}px`;
      o.box.style.top = `${at[k].y}px`;
      // 注目の1台は手前に重ねる
      o.box.style.zIndex = k === this.focus ? '2' : '1';
      // 特殊チップが効いている間の絵（記録の出来事から決まるので、巻き戻しても同じ）
      const now = specialsAt(m.events, k, i);
      [now.main, now.sub].forEach((key, n) => {
        const e = o.sp[n];
        const sp = key ? GAME_DATA.specials?.[key] : undefined;
        const show = post === 0 && hp > 0 && !!key && !!sp;
        e.hidden = !show;
        if (!show || e.dataset.k === key) return;
        e.dataset.k = key;
        e.className = `ospi${n ? ' sub' : ''} e-${effFamily(sp)}`;
        e.innerHTML = specialIcon(key, 16) ?? '';
        e.title = specialName(key);
      });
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
    });
    this.showMoment(frames, i, post);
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
        life = 24 / 36,
        px = ev.tx,
        py = ev.ty,
        dy = 0;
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
      } else if (ev.charged) {
        // ため撃ち: 撃った側の上に、倍率つきで
        const me = snaps[ev.from];
        text = `${t('chargedPop')} ×${ev.charged}`;
        color = '#FFC845';
        size = 18;
        px = me.x;
        py = me.y;
      } else if (ev.out) {
        text = t('outPop');
        color = '#FF8A5C';
        size = 26;
        life = 1;
      } else if (ev.special && ev.quiet) continue;
      else if (ev.special) {
        // 特殊チップが効き始めた: 付けたマシンの上に名前を出す
        const me = snaps[ev.from];
        // 副（もう 1 つの効き目）は、名前だけを小さく控えめに
        text = ev.sub ? specialName(ev.special) : `${specialName(ev.special)}！`;
        color = '#FFC845';
        size = ev.sub ? 15 : 22;
        // 主と同じ瞬間に効き始めても文字が重ならないよう、副は一段下に出す
        if (ev.sub) dy = SUB_POP_DROP;
        life = 1;
        px = me.x;
        py = me.y;
      } else if (ev.beam || ev.bank || ev.bounceAt || ev.fire || ev.boom) continue;
      else if (ev.crit) {
        // クリティカル: 大きく、赤みのある色で
        // 読み勝ちの見返りで出た分は、読みの紫で「読みクリティカル」
        text = `${t(ev.rd ? 'readCritPop' : 'critPop')} -${ev.dmg}`;
        color = ev.rd ? '#B9A8FF' : '#FF8A5C';
        size = 20;
        life = 30 / 36;
      } else {
        text = ev.hit ? `-${ev.dmg}` : t('dodged');
        // 装甲で弾かれた命中は、くすんだ色で小さく
        color = !ev.hit
          ? '#F3F1EA'
          : ev.kind === 'reflected'
            ? '#8FD3E8'
            : ev.g
              ? '#9B8CFF'
              : ev.ar
                ? '#B9C0C8'
                : '#FFE08A';
        size = !ev.hit ? 14 : ev.ar ? 15 : 20;
      }
      if (age > life) continue;
      const k = age / life;
      let p = this.popPool[used];
      if (!p) {
        p = el('pop', this.pops);
        this.popPool.push(p);
      }
      used++;
      const at = view.project(px, py, 40);
      p.hidden = false;
      p.textContent = text;
      p.style.color = color;
      p.style.fontSize = `${size}px`;
      p.style.left = `${at.x + 14}px`;
      p.style.top = `${at.y - k * 30 + dy}px`;
      p.style.opacity = String(Math.min(1, (1 - k) * 1.6));
      // ぽんと大きく出てから落ち着く
      const sc = k < 0.1 ? 0.5 + (k / 0.1) * 0.8 : Math.max(1, 1.3 - (k - 0.1) * 2);
      p.style.transform = `translate(-50%, -100%) scale(${sc.toFixed(3)})`;
      p.classList.toggle('big', size >= 20);
    }
    for (let n = used; n < this.popPool.length; n++) this.popPool[n].hidden = true;
  }
}
