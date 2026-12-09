/**
 * 戦闘開始のカットイン「ぜんまいを巻いて、旗を振って走り出す」（ADR-216）。旋回カメラ（VS の札）が終わったあと、
 * 黄色い帯の左に自分の側（A）のマシンが乗り、背中のぜんまいをギリ・ギリ・ギリと 3 回巻く。
 * 離すと旗を揺らしながら右へ走り抜け、そのあとにスタートの文字。巻いた回数の丸が数字なしの 3・2・1 になる。
 *
 * 状態を持たない: draw(s) は始まってからの秒だけから見た目を決める（止めても戻しても同じ絵）。
 * 鳴らす音（巻くたびの click、離したときの go）と試合の場のマシンの揺れは、beatAt・rattleAt を見て試合の画面が行う。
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
const RUN = 0.5; // 離してから帯の右へ走り抜けるまで
const GO = RELEASE + 0.3; // マシンが真ん中を過ぎたらスタートの文字
const OUT = RELEASE + RUN; // 帯が出ていき始める
/** カットインの長さ（秒） */
export const CUTIN = OUT + 0.22;

/** マシンの走り出しの位置と、走り抜けたあとの位置（帯の座標） */
const CAR_X0 = 300,
  CAR_X1 = 1600,
  CAR_Y = 396;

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
 * マシンの揺れ（−1〜1）。巻くたびに小さくぶるっと、離したときに大きく。
 * 試合の場の描画（BattleView.draw の rattle）とカットインのマシンの傾きに使う
 */
export function rattleAt(s: number): number {
  const b = beatAt(s);
  if (b === 0) return 0;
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

/** 旗の形。竿から左へなびく。wave は揺れの位相、amp は揺れの大きさ */
function flagPath(wave: number, amp: number): string {
  const W = 104,
    H = 64,
    N = 6,
    top = -254;
  const pts: string[] = [];
  for (let i = 0; i <= N; i++) {
    const x = -14 - (i * W) / N,
      y = top + Math.sin(wave - i * 0.9) * amp * (i / N);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  for (let i = N; i >= 0; i--) {
    const x = -14 - (i * W) / N,
      y = top + H + Math.sin(wave - i * 0.9 - 0.4) * amp * (i / N);
    pts.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  }
  return `M${pts.join(' L')} Z`;
}

/** カットインの絵。el を画面に置き、試合ごとに setMachine、毎フレーム draw(s) を呼ぶ */
export class Cutin {
  readonly el: HTMLElement;
  private band: SVGGElement;
  private car: SVGGElement;
  private img: SVGImageElement;
  private bow: SVGGElement;
  private flag: SVGPathElement;
  private dust: SVGCircleElement[] = [];
  private dotsG: SVGGElement;
  private dots: SVGCircleElement[] = [];
  private go: SVGTextElement;
  /** 鳴らし終えた拍（beatAt）。音を 1 回ずつ鳴らすためだけに持つ */
  private beat = 0;

  constructor() {
    this.el = document.createElement('div');
    this.el.className = 'cutin';
    this.el.hidden = true;
    const root = svg('svg', { viewBox: '0 0 1280 720', preserveAspectRatio: 'xMidYMid meet' }, this.el);
    // 旗の市松模様
    const pat = svg(
      'pattern',
      { id: 'cutinCheck', width: 32, height: 32, patternUnits: 'userSpaceOnUse' },
      svg('defs', {}, root),
    );
    svg('rect', { class: 'cflag-w', width: 32, height: 32 }, pat);
    svg('rect', { class: 'cflag-k', width: 16, height: 16 }, pat);
    svg('rect', { class: 'cflag-k', x: 16, y: 16, width: 16, height: 16 }, pat);
    this.band = svg('g', {}, root);
    // 帯（画面の外まで伸ばす。少し傾けて勢いを出す）
    svg('polygon', { class: 'cband', points: '-900,292 2180,226 2180,436 -900,502' }, this.band);
    svg('polygon', { class: 'cband-edge', points: '-900,480 2180,414 2180,436 -900,502' }, this.band);
    // 巻いた回数の丸（数字なしの 3・2・1）
    this.dotsG = svg('g', {}, this.band);
    for (let i = 0; i < WINDS; i++)
      this.dots.push(svg('circle', { class: 'cdot', cx: 900 + i * 66, cy: 352 - i * 3, r: 22 }, this.dotsG));
    // 走ったあとの砂ぼこり
    for (let i = 0; i < 4; i++) this.dust.push(svg('circle', { class: 'cdust', r: 0 }, this.band));
    // マシン: 背中のぜんまい → 旗 → 本体の絵の順に重ねる
    this.car = svg('g', {}, this.band);
    const key = svg('g', { transform: 'translate(-112,-34) scale(0.62)' }, this.car);
    svg('rect', { class: 'cshaft', x: -150, y: -12, width: 170, height: 24, rx: 10 }, key);
    svg('rect', { class: 'ccollar', x: -40, y: -22, width: 26, height: 44, rx: 6 }, key);
    // 鍵のつまみ（2 枚の羽）。軸のまわりに回るので、縦の縮みで裏表を見せる
    this.bow = svg('g', {}, svg('g', { transform: 'translate(-150,0)' }, key));
    const wing = 'M0,0 C-30,-100 -170,-125 -170,-38 C-170,8 -80,6 0,0 Z';
    svg('path', { class: 'cwing', d: wing }, this.bow);
    svg('path', { class: 'cwing', d: wing, transform: 'scale(1,-1)' }, this.bow);
    svg('circle', { class: 'cwing', r: 24 }, this.bow);
    svg('circle', { class: 'chole', cx: -110, cy: -52, r: 14 }, this.bow);
    svg('circle', { class: 'chole', cx: -110, cy: 52, r: 14 }, this.bow);
    svg('rect', { class: 'cpole', x: -18, y: -262, width: 9, height: 210, rx: 4 }, this.car);
    this.flag = svg('path', { class: 'cflag' }, this.car);
    this.img = svg('image', { x: -150, y: -205, width: 300, height: 300 }, this.car);
    // マシンが走り抜けたあとにスタートの文字
    this.go = svg(
      'text',
      { class: 'cgo', x: 0, y: 0, 'text-anchor': 'middle', 'dominant-baseline': 'central' },
      this.band,
    );
  }

  /**
   * 試合ごとに呼ぶ。帯に乗せるマシン（A の側＝自分）を描き直す。描けない環境では、旗とぜんまいだけが走る
   */
  reset(b: Build): void {
    this.beat = 0;
    try {
      portraits ??= new PortraitMaker(240, 2);
      this.img.setAttribute('href', portraits.draw(b, GAME_DATA.frames[b.frame]?.r ?? 17, SIDE[0]));
    } catch {
      this.img.removeAttribute('href');
    }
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
    // 帯: 左から入り、走り抜けたあと右へ抜ける
    const x = s < IN ? -1400 * (1 - easeOut(s / IN)) : s > OUT ? 1500 * easeOut((s - OUT) / (CUTIN - OUT)) ** 2 : 0;
    this.band.setAttribute('transform', `translate(${x.toFixed(1)},0)`);
    // ぜんまい: 1 回巻くごとに半回転。離すと勢いよく空回り
    const wound = Math.min(WINDS, Math.max(0, s - IN) / TURN);
    const turns = s < RELEASE ? Math.floor(wound) + easeInOut(wound % 1) : WINDS + (s - RELEASE) * 9;
    const c = Math.cos(turns * Math.PI);
    this.bow.setAttribute('transform', `scale(1,${(Math.sign(c) * Math.max(0.1, Math.abs(c))).toFixed(3)})`);
    this.bow.classList.toggle('back', c < 0);
    // マシン: 巻くたびにぶるっと、離すと前へ傾いて走り出す
    const run = clamp01((s - RELEASE) / RUN);
    const cx = CAR_X0 + (CAR_X1 - CAR_X0) * run * run;
    const hop = run > 0 ? -Math.abs(Math.sin(run * 22)) * 10 : 0;
    const tilt = rattleAt(s) * 6 + (run > 0 ? 6 * (1 - run) + 3 : 0);
    this.car.setAttribute(
      'transform',
      `translate(${cx.toFixed(1)},${(CAR_Y + hop).toFixed(1)}) rotate(${tilt.toFixed(2)})`,
    );
    // 旗: 止まっている間はそよぐ、走るとはためく
    this.flag.setAttribute('d', flagPath(s * (run > 0 ? 26 : 7), run > 0 ? 14 : 5));
    // 砂ぼこり: 走った跡に置いていき、ふくらんで消える
    this.dust.forEach((d, i) => {
      const born = RELEASE + i * 0.07,
        age = s - born;
      const live = age > 0 && age < 0.4;
      const bx = CAR_X0 + (CAR_X1 - CAR_X0) * clamp01((born - RELEASE) / RUN) ** 2 - 110;
      d.setAttribute('cx', bx.toFixed(1));
      d.setAttribute('cy', String(CAR_Y + 50 - i * 2));
      d.setAttribute('r', live ? (16 + age * 90).toFixed(1) : '0');
      d.style.opacity = live ? (1 - age / 0.4).toFixed(3) : '0';
    });
    const b = beatAt(s);
    this.dots.forEach((d, i) => {
      d.classList.toggle('on', b > i);
      d.classList.toggle('flash', b > WINDS);
    });
    this.dotsG.style.opacity = s > RELEASE ? (1 - clamp01((s - RELEASE) / 0.2)).toFixed(3) : '1';
    // スタートの文字: マシンが真ん中を過ぎたらはねて出る
    const g = s >= GO ? clamp01((s - GO) / 0.22) : 0;
    this.go.style.opacity = g > 0 ? '1' : '0';
    this.go.setAttribute('transform', `translate(640,352) rotate(-4) scale(${(0.3 + 0.7 * easeBack(g)).toFixed(3)})`);
  }
}
