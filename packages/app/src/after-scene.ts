/**
 * 試合の間に挟む、短い場面の土台（ADR-310〜312）。初勝利の後（first-win.ts）・リーグの優勝（league-show.ts）・試合の前（league-story.ts）で使う。
 * 秒の進み・人形のせりふの札・音・飛ばし方だけを受け持ち、絵は render の AfterView に任せる。
 *
 * 待たずに見られるように、押せば（クリック・キー・パッドの A と B・右上の「とばす」）すぐ先へ進む。
 */
import type { AfterView, BattleView } from '@toybot/render';
import { sound } from './audio/player';
import { $, h } from './dom';
import { t } from './i18n';

/** 決着の後の結果の札の前や、試合の前に挟む場面。試合の画面（battle.ts）が毎フレーム進める */
export interface AfterScene {
  /**
   * 時間を進める。続いている間は true（結果の札はまだ出さない）。
   * card = 優勝の札が出ている。札の後ろで最後の絵を動かし続ける（巻き戻して見直した後も、同じ絵に戻す）
   */
  step(dt: number, card?: boolean): boolean;
  /** 続いている間のキー（パッドのボタンも、キーとして届く） */
  key(e: KeyboardEvent): void;
  /** 片付ける（見直す・画面を出る）。二度は始まらない */
  close(): void;
}

/** 決着の動き（倒れた相手への寄りと紙吹雪）を見せてから始める */
export const WAIT = 1.7;

/** 場面の台本。秒は場面が始まってから */
export interface Script {
  end: number;
  /** その秒に鳴らす音 */
  beats: { at: number; cue: string; sounds: Parameters<typeof sound.play>[] }[];
  /** 人形のせりふと、出ている間 */
  lines: { from: number; to: number; text: () => string }[];
}

/** 進み方（秒だけの決まり） */
export class SceneFlow {
  t: number;
  constructor(
    private readonly script: Script,
    wait = WAIT,
  ) {
    this.t = -wait;
  }
  step(dt: number): Script['beats'] {
    const before = this.t;
    this.t += dt;
    return this.script.beats.filter((b) => b.at > before && b.at <= this.t);
  }
  get started(): boolean {
    return this.t >= 0;
  }
  get done(): boolean {
    return this.t >= this.script.end;
  }
  /** いま出ているせりふの番号。ないときは -1 */
  get line(): number {
    return this.script.lines.findIndex((l) => this.t >= l.from && this.t <= l.to);
  }
}

export class TalkScene implements AfterScene {
  private readonly flow: SceneFlow;
  private scene: AfterView | null = null;
  private over = false;
  private readonly root = h('div', 'firstwin');
  private readonly say = h('p', 'fwsay');
  private shown = -1;

  constructor(
    private readonly view: BattleView,
    private readonly script: Script,
    /** 絵は、始まる時に作る（見ずに飛ばした試合では作らない） */
    private readonly make: () => AfterView,
    /** 始まるまでの間。試合の前の場面（league-story.ts）は、待たずに始める */
    wait = WAIT,
  ) {
    this.flow = new SceneFlow(script, wait);
    const skip = h('button', 'opskip ghost', t('opSkip'));
    skip.type = 'button';
    this.say.setAttribute('aria-live', 'polite');
    this.root.append(this.say, skip);
    this.root.onclick = () => this.press();
  }

  step(dt: number, card = false): boolean {
    if (this.over) {
      if (card && !this.scene) this.act(this.script.end);
      if (this.scene) this.scene.t += dt;
      return false;
    }
    const beats = this.flow.step(dt);
    if (this.flow.started && !this.scene) this.begin();
    for (const b of beats) for (const s of b.sounds) sound.play(...s);
    if (this.scene) this.scene.t = this.flow.t;
    if (this.flow.done) this.finish();
    else this.overlay();
    return !this.over;
  }

  private act(t: number): void {
    this.scene = this.make();
    this.scene.t = t;
    this.view.act(this.scene);
  }

  private begin(): void {
    this.act(this.flow.t);
    $('stage').append(this.root);
    $('battleScr').classList.add('epilogue');
    sound.duck(0.6);
  }

  /** せりふの札を、話す人形の頭の上に付けて動かす */
  private overlay(): void {
    if (!this.scene) return;
    const { line } = this.flow;
    if (line !== this.shown) {
      this.shown = line;
      this.say.classList.toggle('on', line >= 0);
      if (line >= 0) this.say.textContent = this.script.lines[line].text();
    }
    const { x, y, z } = this.scene.head;
    const p = this.view.project(x + 300, z + 300, y);
    // 細い画面や、端に寄ったマシンのそばでも、札は画面の中に収める
    const half = this.say.offsetWidth / 2 + 12;
    const want = p.x + (this.scene.lean ?? 0) * (half - 48);
    const x0 = Math.min(Math.max(want, half), this.root.clientWidth - half);
    this.say.style.translate = `calc(${x0.toFixed(1)}px - 50%) calc(${Math.max(p.y, 130).toFixed(1)}px - 100%)`;
    this.say.style.setProperty('--tail', `${(p.x - x0).toFixed(1)}px`);
  }

  key(e: KeyboardEvent): void {
    if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'Escape') return;
    e.preventDefault();
    this.press();
  }

  /** 先へ飛ばす。決着の動きの間に押されても、まだ見ていない場面は飛ばさない */
  private press(): void {
    if (this.scene && !this.over) this.finish();
  }

  /** 結果の札へ。最後の絵は、札の後ろにそのまま残す */
  private finish(): void {
    this.over = true;
    if (this.scene) this.scene.t = Math.max(this.flow.t, this.script.end);
    this.root.remove();
    $('battleScr').classList.remove('epilogue');
  }

  close(): void {
    if (!this.over) this.finish();
    if (this.scene) this.view.act(null);
    this.scene = null;
  }
}
