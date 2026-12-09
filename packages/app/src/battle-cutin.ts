/**
 * 戦闘開始のカットイン（ADR-216）。旋回カメラの間に出している VS の札（battle-intro.ts）そのものを動かす。
 * 名札の上に両方のマシンが飛び乗り（背中にぜんまい、陣営の色の旗）、ステージ名の札は VS の下の 3 つの丸に変わる。
 * ぜんまいをギリ・ギリ・ギリと 3 回巻くと（丸が数字なしの 3・2・1）名札がぶるっと揺れ、離すと 2 枚の名札が
 * 真ん中の VS へ突っ込む。ぶつかった所で VS がはじけて「スタート！」、名札は左右へ飛んでいき、試合が始まる。
 *
 * 状態を持たない: draw(s) はカットインが始まってからの秒だけから見た目を決める（止めても戻しても同じ絵）。
 * 例外は名札と VS の位置で、始まる時に一度だけ測る。音（巻くたびの click、離したときの go）と、
 * 試合の場のマシンの揺れ（BattleView.draw の rattle）は step が鳴らす・返す。
 */
import { GAME_DATA } from '@toybot/data';
import { PortraitMaker, SIDE } from '@toybot/render';
import type { Build } from '@toybot/types';
import { t } from './i18n';
import { sound } from './audio/player';

/** 名札に乗せるマシンの絵を描く場所（1つを使い回す） */
let portraits: PortraitMaker | null = null;

/** 巻く回数 */
export const WINDS = 3;
const IN = 0.22; // マシンが名札に飛び乗る
const TURN = 0.22; // 1 回巻く
const HOLD = 0.08; // 巻き終えてから離すまでの溜め
/** 鍵を離す（＝試合が始まる合図）の時刻 */
export const RELEASE = IN + WINDS * TURN + HOLD;
const DASH = 0.26; // 離してから名札が真ん中でぶつかるまで
/** 名札が真ん中でぶつかり、VS がはじけてスタートの文字が出る時刻 */
export const CLASH = RELEASE + DASH;
const AWAY = CLASH + 0.22; // 名札が左右へ飛んでいき始める
/** カットインの長さ（秒） */
export const CUTIN = AWAY + 0.4;

const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** はねて止まる */
const easeBack = (x: number) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2;

/** s 秒の時点で終わった拍の数。1〜3 = 巻いた回数、4 = 離した */
export function beatAt(s: number): number {
  if (s >= RELEASE) return WINDS + 1;
  return Math.max(0, Math.min(WINDS, Math.floor((s - IN) / TURN)));
}

/** 拍 n（1〜WINDS+1）の時刻 */
const beatTime = (n: number) => (n > WINDS ? RELEASE : IN + n * TURN);

/**
 * マシンの揺れ（−1〜1）。巻くたびに小さくぶるっと、離したときに大きく、ぶつかったときにもう一度。
 * 試合の場の描画（BattleView.draw の rattle）と名札の揺れに使う
 */
export function rattleAt(s: number): number {
  const b = beatAt(s);
  if (b === 0) return 0;
  if (s >= CLASH) return 0.8 * Math.exp(-(s - CLASH) * 6) * Math.sin((s - CLASH) * 70);
  const age = s - beatTime(b);
  const amp = b > WINDS ? Math.exp(-age * 5) : 0.35 * Math.exp(-age * 16);
  return amp * Math.sin(age * 70);
}

const NS = 'http://www.w3.org/2000/svg';
function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  parent.appendChild(e);
  return e;
}
function div(cls: string, parent: Element): HTMLElement {
  const e = document.createElement('div');
  e.className = cls;
  parent.appendChild(e);
  return e;
}

/** 旗の形。竿から後ろ（左）へなびく。wave は揺れの位相、amp は揺れの大きさ */
function flagPath(wave: number, amp: number): string {
  const W = 96,
    H = 60,
    N = 6,
    top = -250;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++)
    pts.push(`${(-14 - (i * W) / N).toFixed(1)},${(top + Math.sin(wave - i * 0.9) * amp * (i / N)).toFixed(1)}`);
  for (let i = N; i >= 0; i--)
    pts.push(
      `${(-14 - (i * W) / N).toFixed(1)},${(top + H + Math.sin(wave - i * 0.9 - 0.4) * amp * (i / N)).toFixed(1)}`,
    );
  return `M${pts.join(' L')} Z`;
}

/** 名札に乗る 1 台（背中のぜんまい・旗・絵）。右向きに描き、B は左右を返す */
interface Rider {
  el: HTMLElement;
  body: SVGGElement;
  img: SVGImageElement;
  bow: SVGGElement;
  flag: SVGPathElement;
}

function makeRider(side: 'a' | 'b'): Rider {
  const el = document.createElement('div');
  el.className = `crider ${side}`;
  const root = svg('svg', { viewBox: '-290 -275 450 370' }, el);
  const body = svg('g', {}, root);
  const key = svg('g', { transform: 'translate(-112,-34) scale(0.62)' }, body);
  svg('rect', { class: 'cshaft', x: -150, y: -12, width: 170, height: 24, rx: 10 }, key);
  svg('rect', { class: 'ccollar', x: -40, y: -22, width: 26, height: 44, rx: 6 }, key);
  // 鍵のつまみ（2 枚の羽）。軸のまわりに回るので、縦の縮みで裏表を見せる
  const bow = svg('g', {}, svg('g', { transform: 'translate(-150,0)' }, key));
  const wing = 'M0,0 C-30,-100 -170,-125 -170,-38 C-170,8 -80,6 0,0 Z';
  svg('path', { class: 'cwing', d: wing }, bow);
  svg('path', { class: 'cwing', d: wing, transform: 'scale(1,-1)' }, bow);
  svg('circle', { class: 'cwing', r: 24 }, bow);
  svg('circle', { class: 'chole', cx: -110, cy: -52, r: 14 }, bow);
  svg('circle', { class: 'chole', cx: -110, cy: 52, r: 14 }, bow);
  svg('rect', { class: 'cpole', x: -18, y: -258, width: 9, height: 206, rx: 4 }, body);
  const flag = svg('path', { class: `cflag ${side}` }, body);
  const img = svg('image', { x: -140, y: -195, width: 280, height: 280 }, body);
  return { el, body, img, bow, flag };
}

/** 名札と VS の位置（試合の画面の中の px）。始まる時に一度だけ測る */
interface Layout {
  /** A の名札の右端・B の名札の左端から、VS の真ん中までの距離 */
  toA: number;
  toB: number;
  /** VS の真ん中（#intro の中の位置） */
  x: number;
  y: number;
}

/** VS の札を動かすカットイン。試合ごとに attach、毎フレーム step(s) を呼ぶ */
export class Cutin {
  private riders: [Rider, Rider] = [makeRider('a'), makeRider('b')];
  /** VS の真ん中に置く物（3 つの丸・火花・スタートの文字） */
  private mid: HTMLElement;
  private dotsEl: HTMLElement;
  private dots: HTMLElement[] = [];
  private spark: SVGSVGElement;
  private go: HTMLElement;
  private card: HTMLElement | null = null;
  private layout: Layout | null = null;
  /** 鳴らし終えた拍（beatAt）。音を 1 回ずつ鳴らすためだけに持つ */
  private beat = 0;

  constructor() {
    this.mid = document.createElement('div');
    this.mid.className = 'cmid';
    this.dotsEl = div('cdots', this.mid);
    for (let i = 0; i < WINDS; i++) this.dots.push(div('cdot', this.dotsEl));
    this.spark = svg('svg', { class: 'cspark', viewBox: '-130 -130 260 260' }, this.mid);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      svg(
        'line',
        { x1: Math.cos(a) * 60, y1: Math.sin(a) * 60, x2: Math.cos(a) * 120, y2: Math.sin(a) * 120 },
        this.spark,
      );
    }
    this.go = div('cgo', this.mid);
  }

  /**
   * 試合ごとに、VS の札（fillIntro で書いた #intro）に呼ぶ。名札にマシンを乗せ、VS の真ん中に丸と文字を置く。
   * マシンの絵が描けない環境では、旗とぜんまいだけが乗る
   */
  attach(card: HTMLElement, a: Build, b: Build): void {
    this.card = card;
    this.layout = null;
    this.beat = 0;
    [a, b].forEach((x, k) => {
      const r = this.riders[k];
      try {
        portraits ??= new PortraitMaker(240, 2);
        r.img.setAttribute('href', portraits.draw(x, GAME_DATA.frames[x.frame]?.r ?? 17, SIDE[k]));
      } catch {
        r.img.removeAttribute('href');
      }
      card.querySelector(`.iside.${k ? 'b' : 'a'}`)?.append(r.el);
    });
    card.append(this.mid);
    this.draw(-1);
  }

  /** 名札と VS の位置を測る（名札が滑り込む動きが終わってから） */
  private measure(): Layout | null {
    const card = this.card;
    const [a, b, v] = ['.iside.a', '.iside.b', '.ivs'].map((q) => card?.querySelector(q)?.getBoundingClientRect());
    if (!card || !a || !b || !v || !v.width) return null;
    const box = card.getBoundingClientRect();
    const x = v.left + v.width / 2;
    return { toA: x - a.right, toB: b.left - x, x: x - box.left, y: v.top + v.height / 2 - box.top };
  }

  /** 毎フレーム呼ぶ（s は始まってからの秒、旋回中は負）。描いて、拍が進んだら音を鳴らし、試合の場の揺れを返す */
  step(s: number): number {
    if (s >= 0 && !this.layout) this.layout = this.measure();
    this.draw(s);
    const b = beatAt(s);
    if (b > this.beat) sound.play(b > WINDS ? 'go' : 'click');
    this.beat = Math.max(this.beat, b);
    return rattleAt(s);
  }

  /** 終わったとき・飛ばしたとき。まだ鍵を離していなければ、始まりの音をここで鳴らす */
  finish(): void {
    if (this.beat <= WINDS) sound.play('go');
    this.beat = WINDS + 1;
  }

  /** s = カットインが始まってからの秒。負なら VS の札はそのまま（旋回中） */
  draw(s: number): void {
    const card = this.card;
    if (!card) return;
    const L = s >= 0 ? (this.layout ?? this.measure()) : null;
    card.classList.toggle('cut', !!L);
    this.mid.hidden = !L;
    const sides = [card.querySelector<HTMLElement>('.iside.a'), card.querySelector<HTMLElement>('.iside.b')];
    const vs = card.querySelector<HTMLElement>('.ivs');
    const stage = card.querySelector<HTMLElement>('.istage');
    if (!L) {
      for (const e of [...sides, vs, stage]) e?.style.removeProperty('transform');
      for (const e of [...sides, vs, stage]) e?.style.removeProperty('opacity');
      for (const r of this.riders) r.el.style.opacity = '0';
      return;
    }
    this.mid.style.left = `${L.x.toFixed(1)}px`;
    this.mid.style.top = `${L.y.toFixed(1)}px`;
    this.go.textContent = t('start');
    // マシンが名札に飛び乗り、ステージ名の札は下へ消えて、VS の下に 3 つの丸が出る
    const pop = clamp01(s / IN);
    for (const r of this.riders) {
      r.el.style.opacity = pop > 0 ? '1' : '0';
      r.el.style.transform = `translateY(${((1 - easeBack(pop)) * 60).toFixed(1)}px)`;
    }
    if (stage) {
      stage.style.opacity = (1 - pop).toFixed(3);
      stage.style.transform = `translateY(${(pop * 24).toFixed(1)}px)`;
    }
    const b = beatAt(s);
    this.dots.forEach((d, i) => {
      d.classList.toggle('on', b > i);
      d.classList.toggle('flash', b > WINDS);
    });
    this.dotsEl.style.opacity = (s < RELEASE ? pop : 1 - clamp01((s - RELEASE) / 0.15)).toFixed(3);
    // ぜんまい: 1 回巻くごとに半回転。離すと勢いよく空回り
    const wound = Math.min(WINDS, Math.max(0, s - IN) / TURN);
    const turns = s < RELEASE ? Math.floor(wound) + easeInOut(wound % 1) : WINDS + (s - RELEASE) * 9;
    const c = Math.cos(turns * Math.PI);
    // 名札: 巻くたびにぶるっと、離すと真ん中の VS へ突っ込み、ぶつかって少し跳ね返ってから左右へ飛んでいく
    const dash = clamp01((s - RELEASE) / DASH);
    const back = s > CLASH ? Math.sin(clamp01((s - CLASH) / 0.22) * Math.PI) * 30 : 0;
    const away = clamp01((s - AWAY) / (CUTIN - AWAY));
    const rattle = rattleAt(s);
    const running = dash > 0 && dash < 1;
    sides.forEach((el, k) => {
      if (!el) return;
      const flip = k ? -1 : 1;
      const reach = (k ? L.toB : L.toA) - 6;
      const dx = flip * (reach * dash * dash - back - away * away * 1400);
      el.style.transform = `translateX(${dx.toFixed(1)}px) rotate(${(rattle * 3 * flip).toFixed(2)}deg)`;
      el.style.opacity = (1 - away).toFixed(3);
      const r = this.riders[k];
      const hop = running ? -Math.abs(Math.sin(dash * 10)) * 14 : 0;
      r.body.setAttribute(
        'transform',
        `translate(0,${hop.toFixed(1)}) rotate(${(rattle * 6 + (running ? 8 : 0)).toFixed(2)})`,
      );
      r.bow.setAttribute('transform', `scale(1,${(Math.sign(c) * Math.max(0.1, Math.abs(c))).toFixed(3)})`);
      r.bow.classList.toggle('back', c < 0);
      // 旗: 止まっている間はそよぐ、走るとはためく
      const flutter = dash > 0;
      r.flag.setAttribute('d', flagPath(s * (flutter ? 26 : 7) + k, flutter ? 14 : 5));
    });
    // VS: 巻くたびに弾み、名札がぶつかった瞬間にふくらんで消える
    const pulse = b >= 1 && b <= WINDS ? 0.16 * Math.exp(-(s - beatTime(b)) * 14) : 0;
    const burst = clamp01((s - CLASH) / 0.16);
    if (vs) {
      vs.style.opacity = (1 - burst).toFixed(3);
      vs.style.transform = `scale(${(1 + pulse + burst * 1.2).toFixed(3)})`;
    }
    // 火花とスタートの文字（VS のあった所に出て、名札と一緒に消える）
    const sp = clamp01((s - CLASH) / 0.25);
    this.spark.style.opacity = sp > 0 && sp < 1 ? (1 - sp).toFixed(3) : '0';
    this.spark.style.transform = `translate(-50%, -50%) scale(${(0.6 + sp).toFixed(3)})`;
    const g = s >= CLASH ? clamp01((s - CLASH) / 0.22) : 0;
    this.go.style.opacity = g > 0 ? (1 - clamp01((s - AWAY - 0.2) / 0.2)).toFixed(3) : '0';
    this.go.style.transform = `translate(-50%, -50%) rotate(-4deg) scale(${(0.3 + 0.7 * easeBack(g)).toFixed(3)})`;
  }
}
