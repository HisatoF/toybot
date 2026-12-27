/**
 * タイトル画面: 起動して最初に出る。後ろで NPC どうしの試合を流し（何のゲームかが一目で分かる）、
 * 手前にロゴと大きなボタン1つ（ADR-102 の 5）。下は設定だけ（観戦はガレージの「予想・観戦」、言語は設定の中、ADR-137）。
 * 言語は聞かない。配信先（Steam のゲームの言語・OS）から取り、変えるのは設定の中（ADR-179）。
 *
 * 始めるときは、すぐには切り替えない（ADR-310）: ロゴの積み木が崩れて落ち、明かりが消えながら机へ寄っていき、
 * 暗がりの中で次の画面へ渡す。初めての人の始まりの場面は、同じ見下ろしの構図からそのまま降りていく。
 *
 * 後ろの試合も本番と同じ流れ（エンジンで計算 → 記録 → 描画）。演出は描画の側だけで、勝敗は変えない。
 */
import type { Build, StageKey } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { BattleView, FPS } from '@toybot/render';
import { t } from './i18n';
import { logoSvg } from './logo';
import { $ } from './dom';
import { sound } from './audio/player';
import { motionReduced } from './settings';
import { inCase } from './league-story';
import { loadProgress } from './store';

/** 出ていく動きの長さ（秒）。始まりの場面へ・ホームへ・動きを減らす設定 */
const OUT = { opening: 1.05, home: 0.6, calm: 0.05 } as const;

export class TitleScreen {
  readonly view: BattleView;
  private canvas = $<HTMLCanvasElement>('titleView');
  private startBtn = $<HTMLButtonElement>('startBtn');
  private pos = 0;
  private end = 0;
  private post = 0;
  private t = 0;
  private n = 0;
  /** 出ていく動きの残り（秒）。動いていなければ null */
  private out: number | null = null;

  /** onStart: 出ていく動きの後に呼ぶ（始まりの場面か、ホームへ）。opening: 次が始まりの場面か */
  constructor(
    pixelRatio: number,
    private onStart: () => void,
    private opening: () => boolean,
  ) {
    // 後ろの試合は細かさを抑えて軽くする（ぼかして見せるので十分）
    this.view = new BattleView(this.canvas, { pixelRatio: Math.min(pixelRatio, 1), shadows: false });
    this.startBtn.onclick = () => this.leave();
    $('tlogo').innerHTML = logoSvg();
    this.nextDemo();
  }

  /** 後ろで流す試合を1つ選んで計算する（毎回ちがう組み合わせ） */
  private nextDemo(): void {
    const k = this.n++;
    // 乱数は見た目の選び方だけに使う（試合そのものはシードで決まる）
    const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
    const a: Build = pick(NPCS);
    let b: Build = pick(NPCS);
    while (b.name === a.name) b = pick(NPCS);
    const stages = Object.keys(GAME_DATA.stages) as StageKey[];
    const stage = stages[k % stages.length];
    const r = sim(GAME_DATA, a, b, stage, Math.floor(Math.random() * 1e9), true);
    const fr = GAME_DATA.frames;
    this.view.load({
      builds: [a, b],
      radii: [fr[a.frame].r, fr[b.frame].r],
      stage: GAME_DATA.stages[stage],
      stageKey: stage,
      frames: r.F,
      events: r.E,
      win: r.win,
      shrink: GAME_DATA.stages[stage].shrink,
      story: { badges: inCase(loadProgress()) },
    });
    this.pos = 0;
    this.post = 0;
    this.end = r.F.length - 1;
  }

  labels(): void {
    this.startBtn.textContent = t('startGame');
    $('tpress').textContent = t('pressStart');
    $('tfoot').textContent = `${t('devBuild')} · engine ${ENGINE_VERSION}`;
    $('tlogo').innerHTML = logoSvg();
  }

  /** Enter・スペースで始める */
  key(e: KeyboardEvent): void {
    if (e.code === 'Enter' || e.code === 'Space') {
      if (e.target instanceof HTMLButtonElement && e.target !== this.startBtn) return;
      e.preventDefault();
      this.leave();
    }
  }

  /** 始める（ボタン・キー・パッドの START）。積み木を崩して明かりを落とし、終わったら onStart を呼ぶ */
  leave(): void {
    if (this.out !== null) return;
    const next = this.opening() ? 'opening' : 'home';
    this.out = OUT[motionReduced() ? 'calm' : next];
    $('titleScr').classList.add('leave', next);
    sound.play('scatter', 0, 0.8, 1.15);
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  focus(): void {
    this.out = null;
    $('titleScr').classList.remove('leave', 'opening', 'home');
    this.startBtn.focus({ preventScroll: true });
  }

  tick(dt: number): void {
    this.t += dt;
    if (this.pos < this.end) this.pos = Math.min(this.end, this.pos + dt * FPS);
    else if ((this.post += dt) > 2.5) this.nextDemo();
    // カメラはゆっくり左右に回り込む（中継より低く、少し横から）
    const drift = 0.3 + 0.12 * Math.sin(this.t * 0.15);
    this.view.draw(this.pos, this.pos >= this.end ? Math.max(this.post, 1e-3) : 0, drift);
    if (this.out === null || (this.out -= dt) > 0) return;
    this.out = null;
    this.onStart();
  }
}
