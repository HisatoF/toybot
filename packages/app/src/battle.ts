/**
 * 試合の画面: 試合を手元で計算して記録にし、立体で再生する。
 * 流れは本番と同じ: 入力 → エンジンで計算 → 記録 → 描画（ADR-091）。
 *
 * 見せ方の流れ（演出は再生の側だけで、試合の結果は変えない）:
 * 試合前の寄り（VS） → 再生 → 決着の直前はスロー → 勝ち負けの動き → 結果カード
 */
import type { BattleEvent, Build, StageKey, Winner } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import { BattleView, FPS } from '@toybot/render';
import { Hud } from './hud';
import { frameName, getLang, npcName, stageName, t, type Lang } from './i18n';
import { renderResult, type SideStats } from './result';
import { reviewOf, reviewView, type Review } from './review';
import type { Replay } from './online/predict-api';
import { motionReduced } from './settings';
import { pickCues, type CueEvent } from './audio/cues';
import { sound } from './audio/player';

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;

/** 試合前の寄りの長さ（秒）。クリック・スペースで飛ばせる */
const INTRO = 2.6;
/**
 * 決着の直前をゆっくり見せる長さ（画面で見える秒数）と速さ。
 * 36 フレーム前から（見える長さ 3.4 秒）→ 18 フレーム前から（1.7 秒）でもまだ長いと hisato。
 * 0.1 秒にして、とどめの一瞬だけ溜める
 */
const SLOW_SEC = 0.1;
const SLOW_RATE = 0.35;
/** ゆっくりにする記録のフレーム数（見える秒数 × 速さ） */
const SLOW_FRAMES = SLOW_SEC * FPS * SLOW_RATE;
/** 決着から結果カードを出すまで（秒） */
const RESULT_AT = 1.1;
/** 大きな当たりで一瞬止める長さ（秒）。読み勝ち・締めは少し長め */
const STOP_HIT = 0.07;
const STOP_BIG = 0.13;

export interface MatchSetup {
  a: Build;
  b: Build;
  stage: StageKey;
  seed: number;
  /** 自分のマシンが A のとき true（結果を「あなたの勝ち」で出す） */
  mine?: boolean;
  /** 机の上の時間帯（リーグの番号。描画の MOODS。なければ昼下がり） */
  mood?: number;
  /**
   * 勝敗が決まったら呼ぶ（リーグの進みを更新する）。返した文は結果の下に出す。
   * promo は昇格・制覇の見出し（結果の札の上に大きく出す）
   */
  onResult?: (win: Winner, rec: BattleRecord) => string | { note?: string; promo?: string } | undefined;
}

export class BattleScreen {
  readonly view: BattleView;
  private hud: Hud;
  rec: BattleRecord | null = null;
  private mine = false;
  /** 賭け試合の観戦（終わったらガレージへ戻る） */
  private replaying = false;
  private pos = 0;
  private post = 0;
  private intro = 0;
  private playing = true;
  private speed = 1;
  private note: string | undefined;
  private ko = false;
  private stats: [SideStats, SideStats] | null = null;
  private resultShown = false;
  /** 結果カードを書いたときの言語。違うときだけ書き直す（同じ言語で書き直すと出る動きがもう一度走る） */
  private resultLang: Lang | undefined;
  private seek = $<HTMLInputElement>('seek');
  private playBtn = $<HTMLButtonElement>('playBtn');
  private speedBtn = $<HTMLButtonElement>('speedBtn');
  private nextBtn = $<HTMLButtonElement>('nextBtn');
  private clock = $('clock');
  private canvas = $<HTMLCanvasElement>('view');
  private banner = $('banner');
  /** 机の上の時間帯と、昇格・制覇の見出し */
  private mood = 0;
  private promo: string | undefined;
  /** 自分の試合の振り返り（結果の札に出す） */
  private review: Review | null = null;
  private introEl: HTMLElement;
  /** 画面全体の光（KO の白い閃光・読み勝ちの紫のふち） */
  private flashEl: HTMLElement;
  private vignetteEl: HTMLElement;
  /** 一瞬止める残り秒数と、最後に調べたフレーム */
  private stop = 0;
  private checked = 0;
  /** 音を鳴らし終えたフレーム（飛ばして見たときは鳴らさない） */
  private heard = 0;
  private koHeard = false;

  /** onNext: 「次へ」で押されたとき（観戦なら別の試合、自分の試合ならガレージへ）。onAgain: 自分の試合の後の「次の試合」 */
  constructor(
    pixelRatio: number,
    private onNext: () => void,
    private onAgain?: () => void,
  ) {
    this.view = new BattleView(this.canvas, { pixelRatio });
    this.hud = new Hud($('hud'), $('pops'));
    this.introEl = document.createElement('div');
    this.introEl.id = 'intro';
    this.introEl.hidden = true;
    $('stage').appendChild(this.introEl);
    this.introEl.onclick = () => this.skipIntro();
    this.flashEl = document.createElement('div');
    this.flashEl.id = 'flash';
    this.vignetteEl = document.createElement('div');
    this.vignetteEl.id = 'vignette';
    $('stage').insertBefore(this.vignetteEl, $('hud'));
    $('stage').insertBefore(this.flashEl, $('hud'));
    this.playBtn.onclick = () => this.togglePlay();
    this.speedBtn.onclick = () => {
      this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 4 : 1;
      this.speedBtn.textContent = `${this.speed}×`;
    };
    this.nextBtn.onclick = () => this.onNext();
    this.seek.oninput = () => this.jump(Number(this.seek.value));
  }

  private get ended(): boolean {
    return this.pos >= this.view.frameCount - 1;
  }

  private togglePlay(): void {
    if (this.intro > 0) return this.skipIntro();
    if (this.ended) this.replay();
    else this.playing = !this.playing;
    this.labels();
  }

  /** 最初から見直す（寄りは飛ばす） */
  private replay(): void {
    this.checked = 0;
    this.heard = 0;
    this.koHeard = false;
    this.pos = 0;
    this.post = 0;
    this.playing = true;
    this.hideResult();
    this.labels();
  }

  /** 再生位置を動かす（止めて見る）。最後まで動かしたら決着の絵と結果を出す */
  private jump(frame: number): void {
    this.skipIntro();
    this.pos = Math.max(0, Math.min(this.view.frameCount - 1, frame));
    this.checked = Math.floor(this.pos);
    this.heard = this.checked;
    this.koHeard = this.ended;
    this.stop = 0;
    this.post = this.ended ? RESULT_AT + 0.5 : 0;
    this.playing = false;
    if (!this.ended) this.hideResult();
    this.labels();
  }

  private skipIntro(): void {
    if (this.introEl.hidden) return;
    sound.play('go');
    this.intro = 0;
    this.introEl.hidden = true;
    this.hud.setVisible(true);
  }

  /** キーボード: スペース=再生/一時停止、←→=1秒戻す/進める、Enter=次へ（結果が出ているとき） */
  key(e: KeyboardEvent): void {
    if (e.target instanceof HTMLInputElement && e.target.type !== 'range') return;
    if (e.code === 'Space') {
      e.preventDefault();
      this.togglePlay();
    } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') {
      e.preventDefault();
      this.jump(Math.floor(this.pos) + (e.code === 'ArrowLeft' ? -FPS : FPS));
    } else if (e.code === 'Escape') this.onNext();
  }

  /** 試合を1つ計算して記録にし、再生の用意をする */
  start(m: MatchSetup): void {
    const { a, b, stage, seed } = m;
    this.mine = !!m.mine;
    this.replaying = false;
    this.mood = m.mood ?? 0;
    const r = sim(GAME_DATA, a, b, stage, seed, true);
    const rec = createRecord(
      { engineVersion: ENGINE_VERSION, a, b, stage, seed },
      { win: r.win, t: r.t, ko: r.ko },
      { frames: r.F, events: r.E },
    );
    const reads = [0, 0];
    for (const e of r.E as (BattleEvent & { read?: boolean })[])
      if (e.read && (e.from === 0 || e.from === 1)) reads[e.from]++;
    const stats = [0, 1].map((k) => ({
      dealt: r.M[k].dealt,
      hits: r.M[k].hits,
      shots: r.M[k].shots,
      chain: r.M[k].maxChain ?? 0,
      reads: reads[k],
    })) as [SideStats, SideStats];
    this.load(rec, [r.M[0].s.hp, r.M[1].s.hp], stats);
    // 自分の試合は、結果の札に振り返り（何に削られたか・作戦の働き）を出す
    this.review = m.mine ? reviewOf(r.F, r.E, a, 0) : null;
    const out = m.onResult?.(r.win, rec);
    this.note = typeof out === 'string' ? out : out?.note;
    this.promo = typeof out === 'object' ? out.promo : undefined;
  }

  /**
   * 計算済みの試合を再生する（賭け試合の観戦。サーバーが計算し、作戦チップを抜いて渡す、ADR-049）。
   * note は結果の下に出す一言（配当など）。mine = A が自分のマシン（ランクマッチ。結果を自分の勝ち負けで出し、振り返りも付ける）
   */
  startReplay(r: Replay, note?: string, mine = false): void {
    this.mine = mine;
    this.replaying = true;
    this.mood = 0;
    const rec = createRecord(
      { engineVersion: ENGINE_VERSION, a: r.builds[0], b: r.builds[1], stage: r.stage, seed: 0 },
      { win: r.win, t: r.t, ko: r.ko },
      { frames: r.frames, events: r.events },
    );
    this.load(rec, r.maxHp, r.stats);
    this.review = mine ? reviewOf(r.frames, r.events, r.builds[0], 0) : null;
    this.note = note;
  }

  private load(rec: BattleRecord, maxHp: [number, number], stats: [SideStats, SideStats]): void {
    this.rec = rec;
    this.note = undefined;
    this.ko = rec.result.ko;
    this.stats = stats;
    const { a, b, stage } = rec.input;
    const F = rec.frames!,
      E = rec.events!;
    const fr = GAME_DATA.frames;
    this.view.load({
      builds: [a, b],
      radii: [fr[a.frame].r, fr[b.frame].r],
      stage: GAME_DATA.stages[stage],
      stageKey: stage,
      mood: this.mood,
      frames: F,
      events: E,
      win: rec.result.win,
    });
    this.hud.load({
      builds: [a, b],
      maxHp,
      frameNames: [this.frameLabel(a), this.frameLabel(b)],
      actions: GAME_DATA.actions,
      mine: this.mine,
      events: E,
    });
    this.seek.max = String(F.length - 1);
    this.checked = 0;
    this.heard = 0;
    this.koHeard = false;
    this.stop = 0;
    this.pos = 0;
    this.post = 0;
    this.playing = true;
    this.hideResult();
    this.intro = motionReduced() ? 0 : INTRO;
    sound.music('battle');
    sound.play(this.intro > 0 ? 'intro' : 'go');
    this.renderIntro();
    this.labels();
  }

  private names(): [string, string] {
    const rec = this.rec!;
    const nm = (k: 0 | 1) => {
      const b = k ? rec.input.b : rec.input.a;
      return this.mine && k === 0 ? b.name : npcName(b.name);
    };
    return [nm(0), nm(1)];
  }

  /** 試合前の VS の札（名前・大きさ・ステージ） */
  private renderIntro(): void {
    const rec = this.rec!;
    const [na, nb] = this.names();
    const side = (cls: string, name: string, b: Build) => {
      const d = document.createElement('div');
      d.className = `iside ${cls}`;
      const n = document.createElement('b');
      n.textContent = name;
      const s = document.createElement('span');
      // 大きさと、相手の型の一言（どう戦ってくるか。日本語のデータだけなので、英語では出さない）
      const tip = b.tip && getLang() !== 'en' ? ` · ${b.tip}` : '';
      s.textContent = frameName(b.frame, GAME_DATA.frames[b.frame].name) + tip;
      d.append(n, s);
      return d;
    };
    const vs = document.createElement('div');
    vs.className = 'ivs';
    vs.textContent = 'VS';
    const st = document.createElement('div');
    st.className = 'istage';
    const sk = rec.input.stage;
    // ステージの名前と、机の上の時間帯（リーグが進むと変わる）
    const mood = (['mood0', 'mood1', 'mood2', 'mood3'] as const)[((this.mood % 4) + 4) % 4];
    // 場外のあるステージは、決まりを一言添える
    const fall = GAME_DATA.stages[sk]?.fall ? ` · ${t('fallHint')}` : '';
    st.textContent = `${stageName(sk, GAME_DATA.stages[sk]?.name ?? sk)} · ${t(mood)}${fall}`;
    const go = document.createElement('div');
    go.className = 'igo';
    go.textContent = t('start');
    const skip = document.createElement('div');
    skip.className = 'iskip';
    skip.textContent = t('skip');
    this.introEl.replaceChildren(side('a', na, rec.input.a), vs, side('b', nb, rec.input.b), st, go, skip);
    this.introEl.classList.remove('go');
    this.introEl.hidden = this.intro <= 0;
    this.hud.setVisible(this.intro <= 0);
  }

  private frameLabel(b: Build): string {
    const st = this.rec?.input.stage ?? 'open';
    const size = frameName(b.frame, GAME_DATA.frames[b.frame].name);
    return `${size} · ${stageName(st, GAME_DATA.stages[st]?.name ?? st)}`;
  }

  /** 言語を変えたときなど、文言を書き直す */
  labels(): void {
    this.playBtn.textContent = this.ended ? t('again') : this.playing ? t('pause') : t('play');
    // ランクマッチ（自分の試合の再生）は、成績の窓へ戻る
    this.nextBtn.textContent =
      this.mine && this.replaying ? t('rkBack') : this.mine || this.replaying ? t('back') : t('next');
    const rec = this.rec;
    if (rec) this.hud.relabel([this.frameLabel(rec.input.a), this.frameLabel(rec.input.b)]);
    if (this.resultShown && this.resultLang !== getLang()) this.showResult(false);
  }

  private showResult(focus = true): void {
    const rec = this.rec;
    if (!rec || !this.stats) return;
    const next = renderResult(
      this.banner,
      {
        win: rec.result.win,
        ko: this.ko,
        out: rec.events?.some((e) => (e as { out?: boolean }).out),
        mine: this.mine,
        names: this.names(),
        stats: this.stats,
        note: this.note,
        promo: this.promo,
        back: this.mine && this.replaying ? t('rkBack') : undefined,
        review: this.review ? reviewView(this.review, rec.input.b) : undefined,
      },
      () => this.onNext(),
      () => this.replay(),
      this.mine && !this.replaying && this.onAgain ? () => this.onAgain!() : undefined,
    );
    this.banner.hidden = false;
    this.resultShown = true;
    this.resultLang = getLang();
    if (focus) {
      next.focus({ preventScroll: true });
      // 結果の短い曲: 自分の試合なら勝ち・負け、観戦や引き分けは終わりの曲。BGM は下げて聞かせる
      const w = rec.result.win;
      sound.duck(0.35);
      sound.play(this.mine && w === 0 ? 'win' : this.mine && w === 1 ? 'lose' : 'end');
    }
  }

  private hideResult(): void {
    sound.duck(1);
    this.banner.hidden = true;
    this.resultShown = false;
  }

  /** 新しく進んだフレームに大きな当たりがあれば、ほんの一瞬だけ止める（当たりの重さを出す） */
  private hitStop(): void {
    const now = Math.floor(this.pos);
    if (now <= this.checked) return;
    const span = now - this.checked;
    this.checked = now;
    if (this.speed > 1 || motionReduced()) return;
    for (const { e } of this.view.eventsAround(now, span)) {
      const x = e as BattleEvent & { read?: boolean; finish?: boolean; dmg?: number; boom?: boolean };
      if (x.read || x.finish) this.stop = Math.max(this.stop, STOP_BIG);
      else if ((x.dmg ?? 0) >= 30) this.stop = Math.max(this.stop, STOP_HIT);
    }
  }

  /** 新しく進んだフレームの出来事の音を鳴らす。早送りでは大事な音だけ */
  private listen(): void {
    const now = Math.floor(this.pos);
    if (now <= this.heard) return;
    const span = now - this.heard;
    this.heard = now;
    const evs: CueEvent[] = [];
    for (const { e } of this.view.eventsAround(now, span)) evs.push(e as CueEvent);
    for (const k of pickCues(evs, this.speed > 1 ? 2 : 4)) sound.play(k);
  }

  /** 画面全体の光: KO の瞬間は白く光り、読み勝ちでは紫のふちが脈打つ */
  private screenLight(post: number): void {
    const flash = this.ko && post > 0 && !motionReduced() ? Math.max(0, 1 - post / 0.28) * 0.85 : 0;
    this.flashEl.style.opacity = flash.toFixed(3);
    let read = 0;
    for (const { e, age } of this.view.eventsAround(Math.floor(this.pos), 14))
      if ((e as { read?: boolean }).read) read = Math.max(read, 1 - age);
    this.vignetteEl.style.opacity = (post > 0 ? 0 : read * 0.9).toFixed(3);
  }

  resize(): void {
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number): void {
    const rec = this.rec;
    if (!rec) return;
    const end = this.view.frameCount - 1;
    if (this.intro > 0) {
      this.intro = Math.max(0, this.intro - dt);
      this.introEl.classList.toggle('go', this.intro < 0.75);
      if (this.intro === 0) this.skipIntro();
      this.view.draw(0, 0, Math.min(1, this.intro / (INTRO - 0.75)));
      this.hud.update(this.view, rec.frames!, 0, 0);
      return;
    }
    if (this.playing) {
      if (this.stop > 0) this.stop -= dt;
      else if (this.pos < end) {
        // 決着の直前はゆっくり（KO のときだけ）
        const slow = this.ko && this.pos > end - SLOW_FRAMES && !motionReduced() ? SLOW_RATE : 1;
        this.pos = Math.min(end, this.pos + dt * FPS * this.speed * slow);
        this.hitStop();
        this.listen();
      } else {
        this.post += dt;
        if (this.post > RESULT_AT + 2.4) {
          this.playing = false;
          this.labels();
        }
      }
    }
    const post = this.pos >= end ? Math.max(this.post, 1e-3) : 0;
    if (post > 0 && this.playing && !this.koHeard) {
      this.koHeard = true;
      if (this.ko) sound.play('ko');
    }
    if (post > RESULT_AT && !this.resultShown) {
      this.showResult();
      this.labels();
    }
    this.view.draw(this.pos, post);
    this.hud.update(this.view, rec.frames!, this.pos, post);
    this.screenLight(post);
    this.seek.value = String(Math.floor(this.pos));
    this.seek.style.setProperty('--p', `${(100 * this.pos) / Math.max(1, end)}%`);
    this.clock.textContent = (this.pos / FPS).toFixed(1);
  }
}
