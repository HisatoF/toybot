/**
 * 試合の画面: 試合を手元で計算して記録にし、立体で再生する。
 * 流れは本番と同じ: 入力 → エンジンで計算 → 記録 → 描画（ADR-091）。
 */
import type { Build, StageKey, Winner } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import { BattleView, FPS } from '@toybot/render';
import { Hud } from './hud';
import { frameName, stageName, t } from './i18n';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

export interface MatchSetup {
  a: Build;
  b: Build;
  stage: StageKey;
  seed: number;
  /** 自分のマシンが A のとき true（結果を「あなたの勝ち」で出す） */
  mine?: boolean;
  /** 勝敗が決まったら呼ぶ（リーグの進みを更新する）。返した文は結果の下に出す */
  onResult?: (win: Winner) => string | undefined;
}

export class BattleScreen {
  readonly view: BattleView;
  private hud: Hud;
  rec: BattleRecord | null = null;
  private mine = false;
  private pos = 0;
  private post = 0;
  private playing = true;
  private speed = 1;
  private seek = $<HTMLInputElement>('seek');
  private playBtn = $<HTMLButtonElement>('playBtn');
  private speedBtn = $<HTMLButtonElement>('speedBtn');
  private nextBtn = $<HTMLButtonElement>('nextBtn');
  private clock = $('clock');
  private canvas = $<HTMLCanvasElement>('view');

  /** onNext: 「次へ」で押されたとき（観戦なら別の試合、自分の試合ならガレージへ） */
  constructor(
    pixelRatio: number,
    private onNext: () => void,
  ) {
    this.view = new BattleView(this.canvas, { pixelRatio });
    this.hud = new Hud($('hud'), $('pops'), $('banner'));
    this.playBtn.onclick = () => {
      if (this.ended) {
        this.pos = 0;
        this.post = 0;
        this.playing = true;
      } else this.playing = !this.playing;
      this.labels();
    };
    this.speedBtn.onclick = () => {
      this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 4 : 1;
      this.speedBtn.textContent = `${this.speed}×`;
    };
    this.nextBtn.onclick = () => this.onNext();
    this.seek.oninput = () => {
      this.pos = Number(this.seek.value);
      this.post = 0;
      this.playing = false;
      this.labels();
    };
  }

  private get ended(): boolean {
    return this.pos >= this.view.frameCount - 1;
  }

  /** 試合を1つ計算して記録にし、再生の用意をする */
  start(m: MatchSetup): void {
    const { a, b, stage, seed } = m;
    this.mine = !!m.mine;
    const r = sim(GAME_DATA, a, b, stage, seed, true);
    this.rec = createRecord(
      { engineVersion: ENGINE_VERSION, a, b, stage, seed },
      { win: r.win, t: r.t, ko: r.ko },
      { frames: r.F, events: r.E },
    );
    const note = m.onResult?.(r.win);
    const fr = GAME_DATA.frames;
    this.view.load({
      builds: [a, b],
      radii: [fr[a.frame].r, fr[b.frame].r],
      stage: GAME_DATA.stages[stage],
      stageKey: stage,
      frames: r.F,
      events: r.E,
      win: r.win,
    });
    this.hud.load({
      builds: [a, b],
      maxHp: [r.M[0].s.hp, r.M[1].s.hp],
      frameNames: [this.frameLabel(a), this.frameLabel(b)],
      actions: GAME_DATA.actions,
      win: r.win,
      ko: r.ko,
      mine: this.mine,
      note,
    });
    this.seek.max = String(r.F.length - 1);
    this.pos = 0;
    this.post = 0;
    this.playing = true;
    this.labels();
  }

  private frameLabel(b: Build): string {
    const st = this.rec?.input.stage ?? 'open';
    const size = frameName(b.frame, GAME_DATA.frames[b.frame].name);
    return `${size} · ${stageName(st, GAME_DATA.stages[st]?.name ?? st)}`;
  }

  /** 言語を変えたときなど、文言を書き直す */
  labels(): void {
    this.playBtn.textContent = this.ended ? t('again') : this.playing ? t('pause') : t('play');
    this.nextBtn.textContent = this.mine ? t('back') : t('next');
    const rec = this.rec;
    if (rec) this.hud.relabel([this.frameLabel(rec.input.a), this.frameLabel(rec.input.b)]);
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number): void {
    const rec = this.rec;
    if (!rec) return;
    const end = this.view.frameCount - 1;
    if (this.playing) {
      if (this.pos < end) this.pos = Math.min(end, this.pos + dt * FPS * this.speed);
      else {
        this.post += dt;
        if (this.post > 3.5) {
          this.playing = false;
          this.labels();
        }
      }
    }
    const post = this.pos >= end ? Math.max(this.post, 1e-3) : 0;
    this.view.draw(this.pos, post);
    this.hud.update(this.view, rec.frames!, this.pos, post);
    this.seek.value = String(Math.floor(this.pos));
    this.clock.textContent = (this.pos / FPS).toFixed(1);
  }
}
