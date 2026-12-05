/**
 * 立体の画面に重ねる表示: 上の名札と時間、マシンの頭上の耐久のゲージと、切り替わったときだけの行動名、命中の数字。結果は result.ts。
 * 文字は HTML で出す（くっきり読め、日英の切り替えが楽。ADR-095）。
 */
import type { BattleEvent, Build } from '@toybot/types';
import type { FrameRecord } from '@toybot/types';
import { machineRow, readMachine, readMachines } from '@toybot/record';
import type { BattleView } from '@toybot/render';
import { actionName, npcName, t } from './i18n';
import { gearRow, showCooldowns, type GearIcon } from './hud-gear';
import { specialName } from './special-text';
import { momentAt, momentsOf, type Moment } from './moments';

export interface HudMatch {
  /** マシンの番号の順（1 対 1 は 2 台。チーム戦は 4 台で、2 = A の相棒、3 = B の相棒） */
  builds: Build[];
  maxHp: number[];
  /** 上の名札の 2 行目（A 側・B 側） */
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
  /** 読み勝ちで武器の待ちが消えた（撃ち返しの合図、rules.counter） */
  counter?: boolean;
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
/** 読みの流れの文字の合図（読み勝ち → 撃ち返し → 読みクリティカル）。デザインの見本も同じ表から描く */
export const READ_POPS = {
  readWin: { color: '#9B8CFF', size: 22 },
  counterPop: { color: '#B9A8FF', size: 17 },
  readCritPop: { color: '#B9A8FF', size: 20 },
} as const;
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

/** 行動名の札の高さ（頭上の札の上に出るぶん。すき間こみ） */
const TAG_H = 32;
/** 時計をよけるときに見る札の横幅（いちばん長い行動名の札こみ） */
const CLOCK_W = 320;

/**
 * 残り時間の時計（上の真ん中）に重なる札は、時計の下へずらす（時計が読めなくならないように）。
 * clock = 時計の左・右・下の端。札は (x, y) が下の辺の真ん中。w は、行動名の札こみの横幅で渡す。
 * 行動名が時計に重なる高さの札には true を返す（行動名を札の下に出す）。2 台とも時計の下なら、縦に並べる
 */
export function clearClock(
  at: { x: number; y: number }[],
  clock: { l: number; r: number; b: number },
  w = 140,
  h = 44,
): boolean[] {
  const moved = at.map(() => false);
  // 札（と、その上の行動名）の上の端が、ここより上なら避ける（画面の上にある札から順に見る）
  let floor = clock.b + 6;
  for (const k of at.map((_, n) => n).sort((p, q) => at[p].y - at[q].y)) {
    const p = at[k];
    if (p.x + w / 2 > clock.l && p.x - w / 2 < clock.r && p.y - h - TAG_H < floor) {
      p.y = Math.max(p.y, floor + h);
      floor = p.y;
      moved[k] = true;
    }
  }
  return moved;
}

export class Hud {
  /** 上の端の名札（誰がどちらかだけ。耐久は頭上で見る） */
  private plates: {
    box: HTMLElement;
    name: HTMLElement;
    sub: HTMLElement;
    gear: HTMLElement;
    /** チーム戦だけ: 相棒の名前と装備 */
    mate: HTMLElement;
    mgear: HTMLElement;
  }[] = [];
  /** 頭上の耐久の札の位置（下の辺の真ん中と、幅の半分）。ダメージの数字が札に重ならないように使う */
  private overAt: { x: number; y: number; hw: number }[] = [];
  private overs: Over[] = [];
  /** 名札の装備のアイコン（再使用待ちを出す先。hud-gear.ts） */
  private gears: GearIcon[] = [];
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
      this.plates.push({
        box: p,
        name: el('name', p),
        sub: el('sub', p),
        gear: el('gear', p),
        mate: el('name mate', p),
        mgear: el('gear', p),
      });
    }
    // 頭上の札は 4 台ぶん作っておき、1 対 1 では後ろの 2 つを隠す（3・4 台目は相棒。陣営の色は同じ）
    for (const side of ['a', 'b', 'a', 'b']) {
      const box = el(`over ${side}`, root);
      el('oname', box);
      const tag = el('tag', box);
      const g = el('ohp', box);
      const track = el('track', g);
      // 減った分は少し遅れて消える（どれだけ削られたかが目で追える）
      const ghost = el('ghost', track, 'b');
      this.overs.push({ box, tag, ghost, bar: el('', track, 'i'), num: el('onum', g) });
    }
    this.timer = el('timer', root);
    this.telop = el('telop', root);
    this.telop.hidden = true;
  }

  load(m: HudMatch): void {
    this.m = m;
    this.root.classList.toggle('team', m.builds.length > 2);
    this.overs.forEach((o, k) => (o.box.hidden = k >= m.builds.length));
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
    const team = m.builds.length > 2;
    this.gears = [];
    m.builds.forEach((b, k) => {
      const p = this.plates[k & 1],
        name = m.mine && k === 0 ? b.name : npcName(b.name);
      // チーム戦は、頭上の札にも名前を出す（同じ色の 2 台を見分ける）
      (this.overs[k].box.firstElementChild as HTMLElement).textContent = team ? name : '';
      if (k < 2) {
        p.name.textContent = name;
        p.sub.textContent = m.frameNames[k];
        p.mate.hidden = p.mgear.hidden = !team;
      } else p.mate.textContent = name;
      // 装備のアイコン（主武器・サブ武器・装置・防御）
      this.gears.push(...gearRow(k < 2 ? p.gear : p.mgear, b, k));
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
  private sinceChange(frames: readonly FrameRecord[], i: number, k: number, label: string): number {
    for (let n = 1; n <= TAG_FRAMES && i - n >= 0; n++)
      if (this.label(readMachine(machineRow(frames[i - n], k))) !== label) return n - 1;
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

  /** 実況の札: 記録の耐久の動きから拾った山場を、起きてから 1.6 秒だけ時計の下に出す（再生位置から決まる） */
  private showMoment(frames: readonly FrameRecord[], i: number, post: number): void {
    const m = this.m!,
      team = m.builds.length > 2;
    if (this.moments?.frames !== frames) {
      // チーム戦は、チームの耐久の合計で山場を拾う
      const sum = (f: FrameRecord, s: number) =>
        (machineRow(f, s)[2] as number) + (team ? (machineRow(f, s + 2)[2] as number) : 0);
      const hp = frames.map((f) => [sum(f, 0), sum(f, 1)] as const);
      const max = [0, 1].map((s) => m.maxHp[s] + (team ? m.maxHp[s + 2] : 0)) as [number, number];
      this.moments = { frames, list: momentsOf(hp, max) };
    }
    const hit = post === 0 ? momentAt(this.moments.list, i) : null;
    this.telop.hidden = !hit;
    if (!hit) return;
    const { kind, side } = hit.m;
    const key = { first: 'mFirst', turn: 'mTurn', chase: 'mChase', clutch: 'mClutch' } as const;
    const b = side === 1 ? m.builds[1] : m.builds[0];
    const one = side < 0 ? '' : m.mine && side === 0 ? b.name : npcName(b.name);
    const who = one && team ? t('teamOf').replace('{0}', one) : one;
    this.telop.textContent = who ? `${t(key[kind])} ${who}` : t(key[kind]);
    this.telop.className = `telop ${kind}` + (side < 0 ? '' : side === 0 ? ' a' : ' b');
    // 出るときに少し弾み、終わりに薄れる
    const a = hit.age;
    this.telop.style.opacity = String(Math.min(1, a * 8, (1 - a) * 4));
    this.telop.style.transform = `translateX(-50%) scale(${(1 + 0.25 * Math.max(0, 1 - a * 6)).toFixed(3)})`;
  }

  update(view: BattleView, frames: readonly FrameRecord[], pos: number, post: number): void {
    const m = this.m;
    if (!m) return;
    const i = Math.max(0, Math.min(frames.length - 1, Math.floor(pos)));
    const f = frames[i];
    const snaps = readMachines(f);
    const at = snaps.map((s) => view.project(s.x, s.y, 70 + s.height * 60));
    unstack(at);
    const bands = this.bands();
    // 時計は left: 50% から左へ半分ずらして置いてある（offsetLeft は、ずらす前の左の端）
    const tm = this.timer,
      tl = tm.offsetLeft - tm.offsetWidth / 2;
    // 横幅は、いちばん長い行動名の札に合わせて広めに見る
    const under = clearClock(at, { l: tl, r: tl + tm.offsetWidth, b: tm.offsetTop + tm.offsetHeight }, CLOCK_W);
    const before = frames[Math.max(0, i - 14)];
    const prev = readMachines(before);
    this.overAt = at.map((p, k) => ({ x: p.x, y: p.y, hw: k === this.focus ? 108 : 82 }));
    snaps.forEach((s, k) => {
      const o = this.overs[k];
      const hp = Math.max(0, s.hp),
        ratio = hp / m.maxHp[k];
      o.bar.style.width = `${100 * ratio}%`;
      o.ghost.style.width = `${(100 * Math.max(hp, prev[k].hp)) / m.maxHp[k]}%`;
      // 倒れたマシンは、数字の代わりにバッテン。上の名札の名前と装備にも付ける（ADR-197）
      o.num.textContent = hp > 0 ? String(Math.ceil(hp)) : '';
      o.box.classList.toggle('low', ratio > 0 && ratio < 0.3);
      o.box.classList.toggle('down', hp <= 0);
      // チーム戦: 自分のマシンがいま狙っている敵に、的のアイコンを付ける（狙いの札の働きが見える、ADR-201）
      o.box.classList.toggle(
        'aimed',
        !!m.mine && snaps.length > 2 && snaps[0].hp > 0 && hp > 0 && snaps[0].target === k,
      );
      const pl = this.plates[k & 1];
      (k < 2 ? pl.name : pl.mate).classList.toggle('down', hp <= 0);
      (k < 2 ? pl.gear : pl.mgear).classList.toggle('down', hp <= 0);
      o.box.classList.toggle('under', under[k]);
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
    showCooldowns(
      this.gears,
      frames,
      i,
      snaps.map((s) => s.hp > 0),
    );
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
        ({ color, size } = READ_POPS.readWin);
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
      } else if (ev.counter) {
        // 撃ち返し: 読み勝ちの文字の一段下に、読みの紫で
        text = t('counterPop');
        ({ color, size } = READ_POPS.counterPop);
        dy = SUB_POP_DROP;
        life = 1;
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
      const left = at.x + 14;
      let top = at.y - k * 30 + dy;
      // 頭上の耐久の札に重なるなら、札の下へ出す（数字で耐久が読めなくならないように）
      const ph = size * 1.3;
      for (const o of this.overAt)
        if (Math.abs(left - o.x) < o.hw + 26 && top > o.y - 38 && top - ph < o.y + 2) top = o.y + ph + 4;
      p.style.left = `${left}px`;
      p.style.top = `${top}px`;
      p.style.opacity = String(Math.min(1, (1 - k) * 1.6));
      // ぽんと大きく出てから落ち着く
      const sc = k < 0.1 ? 0.5 + (k / 0.1) * 0.8 : Math.max(1, 1.3 - (k - 0.1) * 2);
      p.style.transform = `translate(-50%, -100%) scale(${sc.toFixed(3)})`;
      p.classList.toggle('big', size >= 20);
    }
    for (let n = used; n < this.popPool.length; n++) this.popPool[n].hidden = true;
  }
}
