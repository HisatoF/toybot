/**
 * 立体の画面に重ねる表示: 上の名札と時間、マシンの頭上の耐久のゲージと、切り替わったときだけの行動名、命中の数字。結果は result.ts。
 * 文字は HTML で出す（くっきり読め、日英の切り替えが楽。ADR-095）。
 */
import type { BattleEvent, Build } from '@toybot/types';
import type { FrameRecord } from '@toybot/types';
import { machineRow, readMachine, readMachines, type MachineSnapshot } from '@toybot/record';
import { FPS, FX_COLOR, specialFxOf, type BattleView } from '@toybot/render';
import { actionName, npcName, t } from './i18n';
import { gearRow, showCooldowns, type GearIcon } from './hud-gear';
import { DamageLabels } from './hud-damage';
import { placeHeads, topBand, type Head } from './hud-layout';
import { motionReduced } from './settings';
import { specialName } from './special-text';
import { momentAt, MomentTrack } from './moments';

export interface HudMatch {
  /** マシンの番号の順（1 対 1 は 2 台。チーム戦は 4 台で、2 = A の相棒、3 = B の相棒） */
  builds: Build[];
  maxHp: number[];
  actions: Record<string, { name: string }>;
  /** A が自分のマシン（名前はそのまま出す）。mateMine = A の相棒も自分のマシン */
  mine?: boolean;
  mateMine?: boolean;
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
  spEnd?: string;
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

/** 動く札は左上を原点に固定し、位置の補間でレイアウトをやり直さない。 */
const position = (x: number, y: number) => `translate(${x}px, ${y}px) translate(-50%, -100%)`;

/** 副の特殊チップの合図を、主の合図より下げて出す量（px）。主の文字 1 行ぶん */
const SUB_POP_DROP = 24;

/** 発動名は効果の演出と同じ色。終了・無言の更新は回避の判定に渡さず、ほかの出来事だけ通常の表示に回す。 */
export function specialPop(ev: Pick<Ev, 'special' | 'spEnd' | 'quiet' | 'sub'>) {
  if (ev.spEnd !== undefined || (ev.special && ev.quiet)) return 'skip';
  if (!ev.special) return;
  const name = specialName(ev.special);
  return {
    text: ev.sub ? name : `${name}！`,
    color: FX_COLOR[specialFxOf(ev.special)],
    size: ev.sub ? 15 : 22,
    // 主と同時に効き始めても文字が重ならないよう、副は一段下に出す
    dy: ev.sub ? SUB_POP_DROP : 0,
  };
}

/** 読みの流れの文字の合図（読み勝ち → 撃ち返し → 読みクリティカル）。デザインの見本も同じ表から描く */
export const READ_POPS = {
  readWin: { color: '#9B8CFF', size: 22 },
  counterPop: { color: '#B9A8FF', size: 17 },
  readCritPop: { color: '#B9A8FF', size: 20 },
} as const;
/** 行動名を出す長さと終わりに薄れていく長さ（記録のフレーム数）。 */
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

/** 自分のチーム戦では自機が倒れたら相棒の狙いを示す。耐久の強調は手動の指定を優先する。 */
export function hudFocus(snaps: readonly Pick<MachineSnapshot, 'hp' | 'target'>[], mine: boolean, selected?: number) {
  if (!mine || snaps.length <= 2) return { focus: selected ?? (mine ? 0 : -1), aimed: undefined };
  const active = snaps[0].hp > 0 ? 0 : snaps[2].hp > 0 ? 2 : -1;
  const target = snaps[active]?.target;
  const aimed = target !== undefined && target & 1 && snaps[target]?.hp > 0 ? target : undefined;
  return { focus: selected ?? active, aimed };
}

export class Hud {
  /** 上の端の名札（名前と装備だけ。大きさやステージの注釈は付けない、ADR-202。耐久は頭上で見る） */
  private plates: {
    box: HTMLElement;
    name: HTMLElement;
    gear: HTMLElement;
    /** チーム戦だけ: 相棒の名前と装備 */
    mate: HTMLElement;
    mgear: HTMLElement;
  }[] = [];
  private overs: Over[] = [];
  /** 名札の装備のアイコン（再使用待ちを出す先。hud-gear.ts） */
  private gears: GearIcon[] = [];
  private timer: HTMLElement;
  /** 実況の札（先制・逆転・追い上げ・あとわずか）と、その試合の山場の一覧 */
  private telop: HTMLElement;
  private moments!: MomentTrack;
  private popPool: { el: HTMLElement; color: string; size: number }[] = [];
  private shown?: {
    frame: FrameRecord;
    i: number;
    count: number;
    ended: boolean;
    calm: boolean;
    snaps: MachineSnapshot[];
  };
  private damage = new DamageLabels();
  private m: HudMatch | null = null;
  /** 大きく見せる1台（自分のマシンなど）。無ければ全員同じ大きさ */
  private focus = -1;
  private selected?: number;

  constructor(
    private root: HTMLElement,
    private pops: HTMLElement,
  ) {
    for (const side of ['a', 'b']) {
      const p = el(`plate ${side}`, root);
      this.plates.push({
        box: p,
        name: el('name', p),
        gear: el('gear', p),
        mate: el('name mate', p),
        mgear: el('gear', p),
      });
    }
    // 頭上の札は 4 台ぶん作っておき、1 対 1 では後ろの 2 つを隠す（3・4 台目は相棒。陣営の色は同じ）
    for (const side of ['a', 'b', 'a', 'b']) {
      const box = el(`over ${side}`, root);
      box.style.left = box.style.top = '0';
      el('oname', box);
      const tag = el('tag', box);
      const g = el('ohp', box);
      const track = el('track', g);
      // 減った分は少し遅れて消える（どれだけ削られたかが目で追える）
      const ghost = el('ghost', track, 'b');
      this.overs.push({ box, tag, ghost, bar: el('', track, 'i'), num: el('onum', g) });
    }
    this.timer = el('timer', root);
    this.timer.setAttribute('role', 'timer');
    this.telop = el('telop', root);
    this.telop.hidden = true;
  }

  load(m: HudMatch): void {
    this.m = m;
    this.moments = new MomentTrack(m.maxHp);
    this.root.classList.toggle('team', m.builds.length > 2);
    this.overs.forEach((o, k) => {
      o.box.hidden = k >= m.builds.length;
      if (!o.box.hidden) {
        o.num.setAttribute('role', 'meter');
        o.num.setAttribute('aria-valuemin', '0');
        o.num.setAttribute('aria-valuemax', String(Math.ceil(m.maxHp[k])));
      }
    });
    this.selected = undefined;
    this.showFocus(m.mine ? 0 : -1);
    this.relabel();
  }

  /** 注目の1台を大きく見せる（-1 で無し）。全員分の頭上ゲージはそのまま出す */
  setFocus(k: number): void {
    this.selected = k;
    this.showFocus(k);
  }

  private showFocus(k: number): void {
    if (k === this.focus) return;
    this.shown = undefined;
    this.focus = k;
    this.overs.forEach((o, n) => o.box.classList.toggle('focus', n === k));
  }

  /** 試合前の演出の間などに、重ね表示をまとめて隠す */
  setVisible(on: boolean): void {
    this.root.classList.toggle('off', !on);
    this.pops.classList.toggle('off', !on);
  }

  /** 言語を変えたときに名前を書き直す */
  relabel(): void {
    const m = this.m;
    if (!m) return;
    this.shown = undefined;
    const team = m.builds.length > 2;
    this.timer.setAttribute('aria-label', t('hudRemaining'));
    this.gears = [];
    m.builds.forEach((b, k) => {
      const p = this.plates[k & 1],
        name = (k === 0 && m.mine) || (k === 2 && m.mateMine) ? b.name : npcName(b.name);
      // チーム戦は、頭上の札にも名前を出す（同じ色の 2 台を見分ける）
      this.overs[k].box.firstElementChild!.textContent = team ? name : '';
      this.overs[k].num.setAttribute('aria-label', name + ' · ' + t('hp'));
      if (k < 2) {
        p.name.textContent = name;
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

  /** DOM への書き込みと実寸の計測をまとめる。先に全員分を測り、後の台の行動名も避ける。 */
  private layout(view: BattleView, count: number): number {
    const width = this.root.clientWidth,
      height = this.root.clientHeight;
    const bands = [topBand(this.timer, true), ...this.plates.map((p) => topBand(p.box))];
    if (!this.telop.hidden) bands.push(topBand(this.telop, true));
    const at: Head[] = this.overs.slice(0, count).map(({ box, tag }, k) => ({
      ...view.overhead(k),
      hw: box.offsetWidth / 2,
      h: box.offsetHeight,
      tagWidth: tag.offsetWidth,
      tagHeight: tag.offsetHeight,
    }));
    this.damage.begin(placeHeads(at, bands, width, height), height);
    at.forEach((p, k) => {
      const { box, tag } = this.overs[k];
      box.style.transform = position(p.x, p.y);
      if (p.tag) {
        tag.style.left = p.tag.l - p.x + p.hw + 'px';
        tag.style.top = p.tag.t - p.y + p.h + 'px';
      }
    });
    return width;
  }

  /** 実況の札: 記録の耐久の動きから拾った山場を、起きてから 1.6 秒だけ時計の下に出す（再生位置から決まる） */
  private showMoment(frames: readonly FrameRecord[], i: number, post: number, calm: boolean): void {
    const m = this.m!,
      team = m.builds.length > 2;
    this.moments.extend(frames);
    const hit = post === 0 ? momentAt(this.moments.list, i) : null;
    if (this.telop.hidden !== !hit) this.telop.hidden = !hit;
    if (!hit) return;
    const { kind, side } = hit.m;
    const key = { first: 'mFirst', turn: 'mTurn', chase: 'mChase', clutch: 'mClutch' } as const;
    const b = side === 1 ? m.builds[1] : m.builds[0];
    const one = side < 0 ? '' : m.mine && side === 0 ? b.name : npcName(b.name);
    const who = one && team ? t('teamOf').replace('{0}', one) : one;
    const text = who ? `${t(key[kind])} ${who}` : t(key[kind]);
    const cls = `telop ${kind}` + (side < 0 ? '' : side === 0 ? ' a' : ' b');
    if (this.telop.textContent !== text) this.telop.textContent = text;
    if (this.telop.className !== cls) this.telop.className = cls;
    // 出るときに少し弾み、終わりに薄れる
    const a = hit.age;
    this.telop.style.opacity = String(Math.min(1, a * 8, (1 - a) * 4));
    const lift = calm ? 0 : Math.max(0, 1 - a * 6) * 5;
    this.telop.style.transform = `translate(-50%, -${lift}px)`;
  }

  /** 耐久・行動名・実況は記録のコマ単位。間を補う描画では直前の表示を使う。 */
  private updateFrame(m: HudMatch, frames: readonly FrameRecord[], i: number, post: number, calm: boolean) {
    const prevFrame = this.shown;
    const frame = frames[i],
      ended = post > 0;
    if (
      prevFrame?.frame === frame &&
      prevFrame.i === i &&
      prevFrame.count === frames.length &&
      prevFrame.ended === ended &&
      prevFrame.calm === calm
    )
      return prevFrame.snaps;
    const snaps = readMachines(frame);
    const { focus, aimed } = hudFocus(snaps, !!m.mine, this.selected);
    this.showFocus(focus);
    const before = frames[Math.max(0, i - 14)];
    const prev = readMachines(before);
    snaps.forEach((s, k) => {
      const o = this.overs[k];
      const hp = Math.max(0, s.hp),
        ratio = hp / m.maxHp[k];
      o.bar.style.width = `${100 * ratio}%`;
      o.ghost.style.width = `${(100 * Math.max(hp, prev[k].hp)) / m.maxHp[k]}%`;
      // 倒れたマシンは、数字の代わりにバッテン。上の名札の名前と装備にも付ける（ADR-197）
      const points = String(Math.ceil(hp));
      if (o.num.getAttribute('aria-valuenow') !== points) {
        o.num.textContent = hp > 0 ? points : '';
        o.num.setAttribute('aria-valuenow', points);
      }
      o.box.classList.toggle('low', ratio > 0 && ratio < 0.3);
      o.box.classList.toggle('down', hp <= 0);
      o.box.classList.toggle('aimed', aimed === k);
      const pl = this.plates[k & 1];
      (k < 2 ? pl.name : pl.mate).classList.toggle('down', hp <= 0);
      (k < 2 ? pl.gear : pl.mgear).classList.toggle('down', hp <= 0);
      // 注目の1台は手前に重ねる
      o.box.style.zIndex = k === this.focus ? '2' : '1';
      // 行動名は作戦が切り替わったときだけ短く出す（hisato: 0.6秒くらい）
      const label = this.label(s);
      const age = this.sinceChange(frames, i, k, label);
      const show = hp > 0 && post === 0 && age < TAG_FRAMES;
      if (o.tag.hidden === show) o.tag.hidden = !show;
      if (show) {
        if (o.tag.textContent !== label) o.tag.textContent = label;
        o.tag.classList.toggle('wind', s.windingUp);
        o.tag.style.opacity = String(Math.min(1, (TAG_FRAMES - age) / TAG_FADE));
      }
    });
    showCooldowns(
      this.gears,
      frames,
      i,
      snaps.map((s) => s.hp > 0),
    );
    this.showMoment(frames, i, post, calm);
    const sec = Math.max(0, 60 - i / FPS);
    const seconds = String(Math.ceil(sec));
    if (this.timer.textContent !== seconds) {
      this.timer.textContent = seconds;
      this.timer.style.setProperty('--left', (Number(seconds) / 60) * 100 + '%');
    }
    this.timer.classList.toggle('hurry', sec <= 10 && post === 0);
    this.shown = { frame, i, count: frames.length, ended, calm, snaps };
    return snaps;
  }

  update(view: BattleView, frames: readonly FrameRecord[], pos: number, post: number): void {
    if (!this.m) return;
    const i = Math.max(0, Math.min(frames.length - 1, Math.floor(pos)));
    const calm = motionReduced();
    const snaps = this.updateFrame(this.m, frames, i, post, calm);
    // 命中の数字・読み勝ちなど（最近 36 フレーム）
    let used = 0;
    const screen = this.layout(view, snaps.length);
    for (const { e, age } of view.eventsAround(pos + post * FPS, 36)) {
      const ev = e as Ev;
      const chip = specialPop(ev);
      if (chip === 'skip') continue;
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
      } else if (chip) {
        // 特殊チップが効き始めた: 付けたマシンの上に名前を出す
        const me = snaps[ev.from];
        ({ text, color, size, dy } = chip);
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
      let item = this.popPool[used++];
      if (!item) {
        const node = el('pop', this.pops);
        node.style.left = node.style.top = '0';
        item = { el: node, color: '', size: 0 };
        this.popPool.push(item);
      }
      const p = item.el;
      const at = view.project(px, py, 40);
      if (p.hidden) p.hidden = false;
      if (p.textContent !== text) p.textContent = text;
      if (item.color !== color) p.style.color = item.color = color;
      if (item.size !== size) {
        item.size = size;
        p.style.fontSize = `${size}px`;
        p.classList.toggle('big', size >= 20);
      }
      const { x, y } = this.damage.place(at.x + 14, at.y - k * 30 + dy, text, size, screen);
      p.style.opacity = String(Math.min(1, (1 - k) * 1.6));
      // ぽんと大きく出てから落ち着く
      const sc = calm ? 1 : k < 0.1 ? 0.5 + (k / 0.1) * 0.8 : Math.max(1, 1.3 - (k - 0.1) * 2);
      p.style.transform = `${position(x, y)} scale(${sc.toFixed(3)})`;
    }
    for (let n = used; n < this.popPool.length; n++) {
      const p = this.popPool[n].el;
      if (!p.hidden) p.hidden = true;
    }
  }
}
