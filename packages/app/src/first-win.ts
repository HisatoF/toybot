/**
 * 初めて勝った後の、短い場面（ADR-310）。決着と結果の札の間に、1 回だけ挟む。
 * 始まりで助けた人形が跳ねてきて声をかけ、机の奥の金のカップを一緒に見る。絵は render の FirstWinView。
 *
 * 待たずに見られるように、押せば（クリック・キー・パッドの A と B・右上の「とばす」）すぐ結果の札へ進む。
 */
import { FIRST_WIN, FirstWinView, type BattleView } from '@toybot/render';
import { sound } from './audio/player';
import { $, h } from './dom';
import { t } from './i18n';

/** 決着の後、結果の札の前に挟む場面。試合の画面（battle.ts）が毎フレーム進める */
export interface AfterScene {
  /** 時間を進める。続いている間は true（結果の札はまだ出さない） */
  step(dt: number): boolean;
  /** 続いている間のキー（パッドのボタンも、キーとして届く） */
  key(e: KeyboardEvent): void;
  /** 片付ける（見直す・画面を出る）。二度は始まらない */
  close(): void;
}

/** 決着の動き（倒れた相手への寄りと紙吹雪）を見せてから始める */
export const WAIT = 1.7;
type Cue = 'in' | 'say' | 'goal' | 'cup';
const BEATS: [number, Cue][] = [
  [0, 'in'],
  [FIRST_WIN.say, 'say'],
  [FIRST_WIN.goal, 'goal'],
  [FIRST_WIN.cup, 'cup'],
];

/** 進み方（秒だけの決まり） */
export class FirstWinFlow {
  t = -WAIT;
  step(dt: number): Cue[] {
    const before = this.t;
    this.t += dt;
    return BEATS.flatMap(([at, cue]) => (at > before && at <= this.t ? [cue] : []));
  }
  get done(): boolean {
    return this.t >= FIRST_WIN.end;
  }
  /** 人形のせりふ（1・2）。ないときは 0 */
  get line(): 0 | 1 | 2 {
    if (this.t < FIRST_WIN.say || this.t > FIRST_WIN.cup + 0.25) return 0;
    if (this.t < FIRST_WIN.goal - 0.35) return 1;
    return this.t < FIRST_WIN.goal ? 0 : 2;
  }
}

const SOUND: Record<Cue, Parameters<typeof sound.play>[]> = {
  in: [['boing', -0.3, 0.7, 1.3]],
  say: [
    ['cheer', 0, 1, 1],
    ['boing', 0, 0.6, 1.5],
  ],
  goal: [['boing', 0, 0.7, 1.4]],
  cup: [['chipHeal', 0, 1.1, 1]],
};

export class FirstWinScene implements AfterScene {
  private readonly flow = new FirstWinFlow();
  private scene: FirstWinView | null = null;
  private over = false;
  private readonly root = h('div', 'firstwin');
  private readonly say = h('p', 'fwsay');
  private shown = 0;

  constructor(private readonly view: BattleView) {
    const skip = h('button', 'opskip ghost', t('opSkip'));
    skip.type = 'button';
    this.say.setAttribute('aria-live', 'polite');
    this.root.append(this.say, skip);
    this.root.onclick = () => this.press();
  }

  step(dt: number): boolean {
    if (this.over) return false;
    const cues = this.flow.step(dt);
    if (cues.includes('in')) this.begin();
    for (const cue of cues) for (const s of SOUND[cue]) sound.play(...s);
    if (this.scene) this.scene.t = this.flow.t;
    if (this.flow.done) this.finish();
    else this.overlay();
    return !this.over;
  }

  private begin(): void {
    this.scene = new FirstWinView();
    this.view.act(this.scene);
    $('stage').append(this.root);
    $('battleScr').classList.add('epilogue');
    sound.duck(0.6);
  }

  /** せりふの札を、旗の人形の頭の上に付けて動かす */
  private overlay(): void {
    if (!this.scene) return;
    const { line } = this.flow;
    if (line !== this.shown) {
      this.shown = line;
      this.say.classList.toggle('on', line > 0);
      if (line) this.say.textContent = t(line === 1 ? 'fwThanks' : 'fwInvite');
    }
    const { x, y, z } = this.scene.head;
    const p = this.view.project(x + 300, z + 300, y);
    // 細い画面や、端に寄ったマシンのそばでも、札は画面の中に収める
    const half = this.say.offsetWidth / 2 + 12;
    const x0 = Math.min(Math.max(p.x, half), this.root.clientWidth - half);
    this.say.style.translate = `calc(${x0.toFixed(1)}px - 50%) calc(${Math.max(p.y, 130).toFixed(1)}px - 100%)`;
    this.say.style.setProperty('--tail', `${(p.x - x0).toFixed(1)}px`);
  }

  key(e: KeyboardEvent): void {
    if (e.code !== 'Space' && e.code !== 'Enter' && e.code !== 'Escape') return;
    e.preventDefault();
    this.press();
  }

  /** 結果の札へ飛ばす。決着の動きの間に押されても、まだ見ていない場面は飛ばさない */
  private press(): void {
    if (this.scene && !this.over) this.finish();
  }

  /** 結果の札へ。カップを向いた絵は、札の後ろにそのまま残す */
  private finish(): void {
    this.over = true;
    if (this.scene) this.scene.t = Math.max(this.flow.t, FIRST_WIN.end);
    this.root.remove();
    $('battleScr').classList.remove('epilogue');
  }

  close(): void {
    if (!this.over) this.finish();
    if (this.scene) this.view.act(null);
    this.scene = null;
  }
}
