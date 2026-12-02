/**
 * タイトル画面: 起動して最初に出る。後ろで NPC どうしの試合を流し（何のゲームかが一目で分かる）、
 * 手前にロゴと大きなボタン1つ（ADR-102 の 5）。下は設定だけ（観戦はガレージの「予想・観戦」、言語は設定の中、ADR-137）。
 * 初めての起動では、大きなボタンの代わりに言語を1度だけ聞く。
 *
 * 後ろの試合も本番と同じ流れ（エンジンで計算 → 記録 → 描画）。演出は描画の側だけで、勝敗は変えない。
 */
import type { Build, StageKey } from '@toybot/types';
import { GAME_DATA, NPCS } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { BattleView, FPS } from '@toybot/render';
import { setLang, t, type Lang } from './i18n';
import { logoSvg } from './logo';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export class TitleScreen {
  readonly view: BattleView;
  private canvas = $<HTMLCanvasElement>('titleView');
  private startBtn = $<HTMLButtonElement>('startBtn');
  private langEl = $('tlang');
  private pos = 0;
  private end = 0;
  private post = 0;
  private t = 0;
  private n = 0;

  /** onStart: 大きなボタン（ガレージへ） */
  constructor(
    pixelRatio: number,
    private onStart: () => void,
  ) {
    // 後ろの試合は細かさを抑えて軽くする（ぼかして見せるので十分）
    this.view = new BattleView(this.canvas, { pixelRatio: Math.min(pixelRatio, 1), shadows: false });
    this.startBtn.onclick = () => this.onStart();
    $('tlogo').innerHTML = logoSvg({ tag: t('tentative') });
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
    });
    this.pos = 0;
    this.post = 0;
    this.end = r.F.length - 1;
  }

  labels(): void {
    this.startBtn.textContent = t('startGame');
    $('tpress').textContent = t('pressStart');
    $('tfoot').textContent = `${t('devBuild')} · engine ${ENGINE_VERSION}`;
    $('tlogo').innerHTML = logoSvg({ tag: t('tentative') });
  }

  /** 初めての起動: 言語を選ぶボタンを出し、選んだら大きなボタンに戻す */
  askLang(onPick: (l: Lang) => void): void {
    const pick = (l: Lang, label: string) => {
      const b = document.createElement('button');
      b.className = 'primary';
      b.textContent = label;
      b.lang = l;
      b.onclick = () => {
        setLang(l);
        this.langEl.hidden = true;
        this.startBtn.hidden = false;
        $('tpress').hidden = false;
        onPick(l);
        this.focus();
      };
      return b;
    };
    const q = document.createElement('p');
    q.textContent = '言語を選んでください / Choose your language';
    this.langEl.replaceChildren(q, pick('ja', '日本語'), pick('en', 'English'));
    this.langEl.hidden = false;
    this.startBtn.hidden = true;
    $('tpress').hidden = true;
    this.langEl.querySelector('button')?.focus({ preventScroll: true });
  }

  /** Enter・スペースで始める（言語を聞いている間はボタンに任せる） */
  key(e: KeyboardEvent): void {
    if (!this.langEl.hidden) return;
    if (e.code === 'Enter' || e.code === 'Space') {
      if (e.target instanceof HTMLButtonElement && e.target !== this.startBtn) return;
      e.preventDefault();
      this.onStart();
    }
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  focus(): void {
    if (!this.langEl.hidden) return;
    this.startBtn.focus({ preventScroll: true });
  }

  tick(dt: number): void {
    this.t += dt;
    if (this.pos < this.end) this.pos = Math.min(this.end, this.pos + dt * FPS);
    else if ((this.post += dt) > 2.5) this.nextDemo();
    // カメラはゆっくり左右に回り込む（中継より低く、少し横から）
    const drift = 0.3 + 0.12 * Math.sin(this.t * 0.15);
    this.view.draw(this.pos, this.pos >= this.end ? Math.max(this.post, 1e-3) : 0, drift);
  }
}
