/**
 * 戦闘開始のカットイン（ADR-216）。旋回カメラの間に出していた VS の札から続けて見せる。
 * 名札が消えると、VS の文字はその場に残り、その後ろへ黄色い帯が入る。帯の左に A、右に B のマシン（背中にぜんまい、
 * 陣営の色の旗）。2 台のぜんまいをギリ・ギリ・ギリと 3 回巻き（VS の下の丸が数字なしの 3・2・1）、
 * 離すと旗をはためかせて真ん中へ突っ込み、ぶつかった所で VS がはじけて「スタート！」。
 *
 * 状態を持たない: draw(s) は始まってからの秒だけから見た目を決める（止めても戻しても同じ絵）。
 * 例外は VS の位置（anchor）で、旋回中の VS の札の文字と同じ場所・大きさに合わせるため、始まる時に一度だけ測る。
 * 鳴らす音（巻くたびの click、離したときの go）と試合の場のマシンの揺れは step が鳴らす・返す。
 */
import { GAME_DATA } from '@toybot/data';
import { PortraitMaker, SIDE } from '@toybot/render';
import type { Build } from '@toybot/types';
import { t } from './i18n';
import { sound } from './audio/player';

/** 帯に乗せるマシンの絵を描く場所（1つを使い回す） */
let portraits: PortraitMaker | null = null;

/** 巻く回数 */
export const WINDS = 3;
const IN = 0.2; // 帯が入る
const TURN = 0.22; // 1 回巻く
const HOLD = 0.08; // 巻き終えてから離すまでの溜め
/** 鍵を離す（＝試合が始まる合図）の時刻 */
export const RELEASE = IN + WINDS * TURN + HOLD;
const DASH = 0.3; // 離してから真ん中でぶつかるまで
/** 2 台が真ん中でぶつかり、VS がはじけてスタートの文字が出る時刻 */
export const CLASH = RELEASE + DASH;
const OUT = CLASH + 0.36; // 帯が出ていき始める
/** カットインの長さ（秒） */
export const CUTIN = OUT + 0.22;

/** 帯の真ん中（VS の場所）と、マシンの走り出しの位置・ぶつかる位置（真ん中からの距離） */
const CX = 640,
  CY = 360,
  START = 400,
  MEET = 185,
  CAR_DY = 30;

const NS = 'http://www.w3.org/2000/svg';
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
const easeOut = (x: number) => 1 - (1 - x) ** 3;
const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** はねて止まる（スタートの文字） */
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
 * 試合の場の描画（BattleView.draw の rattle）とカットインのマシンの傾きに使う
 */
export function rattleAt(s: number): number {
  const b = beatAt(s);
  if (b === 0) return 0;
  if (s >= CLASH) return 0.8 * Math.exp(-(s - CLASH) * 6) * Math.sin((s - CLASH) * 70);
  const age = s - beatTime(b);
  const amp = b > WINDS ? Math.exp(-age * 5) : 0.35 * Math.exp(-age * 16);
  return amp * Math.sin(age * 70);
}

function svg<K extends keyof SVGElementTagNameMap>(tag: K, attrs: Record<string, string | number>, parent: Element) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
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

/** 帯に乗る 1 台（背中のぜんまい・旗・絵）。右向きに作り、B は左右を返す */
interface Car {
  /** 帯と一緒に左右へ動く外側 */
  slide: SVGGElement;
  /** マシンの位置と傾き（B は左右を返す） */
  body: SVGGElement;
  img: SVGImageElement;
  bow: SVGGElement;
  flag: SVGPathElement;
  dust: SVGCircleElement[];
}

function makeCar(parent: SVGGElement, side: 'a' | 'b'): Car {
  const slide = svg('g', {}, parent);
  const dust = [0, 1, 2].map(() => svg('circle', { class: 'cdust', r: 0 }, slide));
  const body = svg('g', {}, slide);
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
  return { slide, body, img, bow, flag, dust };
}

const centered = { x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central' };

/** カットインの絵。el を画面に置き、試合ごとに reset、始まる時に anchor、毎フレーム step(s) を呼ぶ */
export class Cutin {
  readonly el: HTMLElement;
  private band: SVGGElement;
  private slab: SVGGElement;
  private cars: [Car, Car];
  private vs: SVGGElement;
  private dotsG: SVGGElement;
  private dots: SVGCircleElement[] = [];
  private go: SVGTextElement;
  private spark: SVGGElement;
  /** VS の札の文字に合わせた、帯の上下のずれと VS の大きさ（帯の座標） */
  private dy = 0;
  private vsScale = 1;
  /** 鳴らし終えた拍（beatAt）。音を 1 回ずつ鳴らすためだけに持つ */
  private beat = 0;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'cutin';
    this.el.hidden = true;
    const root = svg('svg', { viewBox: '0 0 1280 720', preserveAspectRatio: 'xMidYMid meet' }, this.el);
    this.band = svg('g', {}, root);
    // 帯（画面の外まで伸ばす。少し傾けて勢いを出す）
    this.slab = svg('g', {}, this.band);
    svg('polygon', { class: 'cband', points: '-900,312 2180,246 2180,456 -900,522' }, this.slab);
    svg('polygon', { class: 'cband-edge', points: '-900,500 2180,434 2180,456 -900,522' }, this.slab);
    // 巻いた回数の丸（数字なしの 3・2・1）。VS の下
    this.dotsG = svg('g', {}, this.band);
    for (let i = 0; i < WINDS; i++)
      this.dots.push(svg('circle', { class: 'cdot', cx: CX - 52 + i * 52, cy: CY + 66, r: 17 }, this.dotsG));
    this.cars = [makeCar(this.band, 'a'), makeCar(this.band, 'b')];
    // ぶつかった所の火花（真ん中から放射状の線）
    this.spark = svg('g', { class: 'cspark' }, this.band);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2 + 0.2;
      svg(
        'line',
        { x1: Math.cos(a) * 60, y1: Math.sin(a) * 60, x2: Math.cos(a) * 120, y2: Math.sin(a) * 120 },
        this.spark,
      );
    }
    // VS（旋回中の VS の札の文字から引き継ぐ。影の文字を下に重ねる）
    this.vs = svg('g', {}, this.band);
    svg('text', { ...centered, class: 'cvs shade', y: 6 }, this.vs).textContent = 'VS';
    svg('text', { ...centered, class: 'cvs' }, this.vs).textContent = 'VS';
    this.go = svg('text', { ...centered, class: 'cgo' }, this.band);
  }

  /** 試合ごとに呼ぶ。帯に乗せる 2 台の絵を描き直す。描けない環境では、旗とぜんまいだけが走る */
  reset(a: Build, b: Build): void {
    this.beat = 0;
    this.dy = 0;
    this.vsScale = 1;
    [a, b].forEach((x, k) => {
      try {
        portraits ??= new PortraitMaker(240, 2);
        this.cars[k].img.setAttribute('href', portraits.draw(x, GAME_DATA.frames[x.frame]?.r ?? 17, SIDE[k]));
      } catch {
        this.cars[k].img.removeAttribute('href');
      }
    });
  }

  /**
   * 旋回中の VS の札の文字（el）と同じ場所・大きさに VS を置く。カットインが始まる時に一度だけ呼ぶ。
   * 帯は VS を真ん中にして上下にずらす
   */
  anchor(el: Element | null): void {
    const was = this.el.hidden;
    this.el.hidden = false;
    const box = this.el.getBoundingClientRect();
    this.el.hidden = was;
    const r = el?.getBoundingClientRect();
    if (!r || !r.height || !box.height) return;
    const k = Math.min(box.width / 1280, box.height / 720);
    const y = (r.top + r.height / 2 - box.top - (box.height - 720 * k) / 2) / k;
    this.dy = Math.max(-120, Math.min(120, y - CY));
    // 帯の VS の文字は 84（cutin.css の --fs-cutin-vs）。札の文字の大きさに合わせて伸び縮みさせる
    const fs = parseFloat(getComputedStyle(el!).fontSize) || 84 * k;
    this.vsScale = Math.max(0.5, Math.min(1.6, fs / k / 84));
  }

  /** 毎フレーム呼ぶ（s は始まってからの秒、旋回中は負）。描いて、拍が進んだら音を鳴らし、試合の場の揺れを返す */
  step(s: number): number {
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
    this.draw(-1);
  }

  /** s = カットインが始まってからの秒。範囲外なら隠す */
  draw(s: number): void {
    const on = s >= 0 && s < CUTIN;
    this.el.hidden = !on;
    if (!on) return;
    this.go.textContent = t('start');
    // 全体は VS の高さに合わせる。帯の板・丸・マシンは左から入って、終わりに右へ抜ける（VS はその場に残る）
    this.band.setAttribute('transform', `translate(0,${this.dy.toFixed(1)})`);
    const x = s < IN ? -1400 * (1 - easeOut(s / IN)) : s > OUT ? 1500 * easeOut((s - OUT) / (CUTIN - OUT)) ** 2 : 0;
    const slide = `translate(${x.toFixed(1)},0)`;
    for (const e of [this.slab, this.dotsG, this.cars[0].slide, this.cars[1].slide]) e.setAttribute('transform', slide);
    // ぜんまい: 1 回巻くごとに半回転。離すと勢いよく空回り
    const wound = Math.min(WINDS, Math.max(0, s - IN) / TURN);
    const turns = s < RELEASE ? Math.floor(wound) + easeInOut(wound % 1) : WINDS + (s - RELEASE) * 9;
    const c = Math.cos(turns * Math.PI);
    // マシン: 巻くたびにぶるっと、離すと前へ傾いて真ん中へ。ぶつかると少し跳ね返る
    const dash = clamp01((s - RELEASE) / DASH);
    const back = s > CLASH ? Math.sin(clamp01((s - CLASH) / 0.25) * Math.PI) * 26 : 0;
    const dist = START - (START - MEET) * dash * dash + back;
    const running = dash > 0 && dash < 1;
    const tilt = rattleAt(s) * 6 + (running ? 8 : 0);
    const hop = running ? -Math.abs(Math.sin(dash * 12)) * 10 : 0;
    this.cars.forEach((car, k) => {
      const flip = k ? -1 : 1;
      const cx = CX - flip * dist;
      car.body.setAttribute(
        'transform',
        `translate(${cx.toFixed(1)},${(CY + CAR_DY + hop).toFixed(1)}) scale(${flip},1) rotate(${tilt.toFixed(2)})`,
      );
      car.bow.setAttribute('transform', `scale(1,${(Math.sign(c) * Math.max(0.1, Math.abs(c))).toFixed(3)})`);
      car.bow.classList.toggle('back', c < 0);
      // 旗: 止まっている間はそよぐ、走るとはためく
      const flutter = dash > 0 && s < CLASH + 0.2;
      car.flag.setAttribute('d', flagPath(s * (flutter ? 26 : 7) + k, flutter ? 14 : 5));
      // 砂ぼこり: 走った跡に置いていき、ふくらんで消える
      car.dust.forEach((d, i) => {
        const born = RELEASE + i * 0.09,
          age = s - born,
          live = age > 0 && age < 0.4;
        const f = clamp01((born - RELEASE) / DASH);
        d.setAttribute('cx', (CX - flip * (START - (START - MEET) * f * f + 110)).toFixed(1));
        d.setAttribute('cy', String(CY + CAR_DY + 60));
        d.setAttribute('r', live ? (14 + age * 80).toFixed(1) : '0');
        d.style.opacity = live ? (1 - age / 0.4).toFixed(3) : '0';
      });
    });
    const b = beatAt(s);
    this.dots.forEach((d, i) => {
      d.classList.toggle('on', b > i);
      d.classList.toggle('flash', b > WINDS);
    });
    this.dotsG.style.opacity = s > RELEASE ? (1 - clamp01((s - RELEASE) / 0.15)).toFixed(3) : '1';
    // VS: 巻くたびに弾み、ぶつかった瞬間にふくらんで消える
    const pulse = b >= 1 && b <= WINDS ? 0.14 * Math.exp(-(s - beatTime(b)) * 14) : 0;
    const burst = clamp01((s - CLASH) / 0.18);
    this.vs.style.opacity = (1 - burst).toFixed(3);
    this.vs.setAttribute(
      'transform',
      `translate(${CX},${CY}) scale(${(this.vsScale * (1 + pulse + burst * 0.8)).toFixed(3)})`,
    );
    // 火花（ぶつかった所から広がる）とスタートの文字
    const sp = clamp01((s - CLASH) / 0.25);
    this.spark.style.opacity = sp > 0 && sp < 1 ? (1 - sp).toFixed(3) : '0';
    this.spark.setAttribute('transform', `translate(${CX},${CY + CAR_DY - 40}) scale(${(0.6 + sp * 0.9).toFixed(3)})`);
    const g = s >= CLASH ? clamp01((s - CLASH) / 0.22) : 0;
    this.go.style.opacity = g > 0 ? '1' : '0';
    this.go.setAttribute(
      'transform',
      `translate(${CX},${CY}) rotate(-4) scale(${(0.3 + 0.7 * easeBack(g)).toFixed(3)})`,
    );
  }
}
