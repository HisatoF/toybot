/**
 * 試合の画面: 試合を手元で計算して記録にし、立体で再生する。
 * 流れは本番と同じ: 入力 → エンジンで計算 → 記録 → 描画（ADR-091）。
 *
 * 見せ方の流れ（演出は再生の側だけで、試合の結果は変えない）:
 * 試合前の寄り（VS） → 再生 → 決着の直前はスロー → 勝ち負けの動き → 結果カード
 */
import type { BattleEvent, Build, StageKey, Winner } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { ENGINE_VERSION, sim, type BattleResult } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import { BattleView, FPS, type Match } from '@toybot/render';
import { PlaybackPace } from './playback-pace';
import { fillIntro } from './battle-intro';
import { HandInput } from './hand-input';
import { LiveBattle, recordOf, type MatchInput } from './live-battle';
import { Hud } from './hud';
import { getLang, npcName, t, type Lang, type UiKey } from './i18n';
import { renderResult, type SideStats } from './result';
import { keepReview, reviewOf, reviewView, type Review } from './review';
import type { Replay } from './online/predict-api';
import { motionReduced, settings } from './settings';
import { guidePlayedCount, manualUnlocked } from './guide';
import { BattleAudio } from './audio/battle-audio';
import { sound } from './audio/player';
import type { MusicKey } from './audio/sounds';
import type { CoachView } from './coach';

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

/** 試合の頼み。構成・ステージ・シードと、チーム戦の相棒（mates）は MatchInput */
export interface MatchSetup extends MatchInput {
  /** 自分のマシンが A のとき true（結果を「あなたの勝ち」で出す） */
  mine?: boolean;
  /** チーム戦で、A の相棒も自分のマシン（名前をそのまま出す） */
  mateMine?: boolean;
  /** 机の上の時間帯（リーグの番号。描画の MOODS。なければ昼下がり） */
  mood?: number;
  /**
   * 勝敗が決まったら呼ぶ（リーグの進みを更新する）。返した文は結果の下に出す。
   * promo は昇格・制覇の見出し（結果の札の上に大きく出す）
   */
  onResult?: (
    win: Winner,
    rec: BattleRecord,
  ) => string | { note?: string; promo?: string; coach?: CoachView } | undefined;
  /** 戻るボタンの言葉（勝ち抜き戦は「つぎへ」）。あれば、結果の札に「次の試合」は出さない */
  backLabel?: string;
  /** 流す BGM（ADR-173、audio/scene-music.ts）。なければ 1周目の対戦の曲 */
  music?: MusicKey;
  /** 動かすのは自分が前提のモード（勝ち抜き戦・チーム戦）。解放済みなら設定によらず手で動かす */
  manual?: boolean;
}

export class BattleScreen {
  readonly view: BattleView;
  private hud: Hud;
  rec: BattleRecord | null = null;
  private mine = false;
  private mateMine = false;
  private backKey: UiKey = 'rkBack';
  /** 賭け試合の観戦（終わったらガレージへ戻る） */
  private replaying = false;
  private pos = 0;
  private post = 0;
  private intro = 0;
  private playing = true;
  private speed = 1;
  private note: string | undefined;
  private ko = false;
  private audio = new BattleAudio();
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
  private coach: CoachView | undefined;
  /** 自分の試合の振り返り（結果の札に出す） */
  private review: Review | null = null;
  private introEl: HTMLElement;
  /** 画面全体の光（KO の白い閃光・読み勝ちの紫のふち） */
  private flashEl: HTMLElement;
  private vignetteEl: HTMLElement;
  /** 一瞬止める残り秒数と、最後に調べたフレーム */
  private readonly pace = new PlaybackPace();
  private checked = 0;
  /** 音を鳴らし終えたフレーム（飛ばして見たときは鳴らさない） */
  private heard = 0;
  private koHeard = false;
  /** 手で動かす試合（設定「自分で動かす」。進めている間だけ）と、その入力・始めたときの頼み・描画に渡した試合 */
  private live: LiveBattle | null = null;
  private hand = new HandInput($('stage'));
  private setup: MatchSetup | null = null;
  private shown: Match | null = null;
  private drove = false;
  /** 自分の初試合か（結果の振り返りをコーチがあっても開く、ADR-210） */
  private firstMatch = false;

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
    this.nextBtn.onclick = () => this.leave();
    this.seek.oninput = () => this.jump(Number(this.seek.value));
    // 手で動かす試合の途中で画面を閉じても、結果のない試合を残さない
    window.addEventListener('pagehide', () => this.live && this.endLive());
  }

  /** 下の帯の一言: 自分で動かしている間と、手を離している間（作戦どおり）で言い分ける */
  private liveHint(driving: boolean, force = false): void {
    if (driving === this.drove && !force) return;
    this.drove = driving;
    // 未解放の自分の試合は作戦の働きを見る案内。観戦・再生では出さない
    $('liveHint').textContent = driving
      ? t('liveOn')
      : this.live
        ? t('liveHint')
        : this.mine && !this.replaying && !manualUnlocked()
          ? t('autoHint')
          : '';
  }

  /** 試合の画面を出る。手で動かす試合の途中なら、残りを作戦どおりに計算して結果にしてから出る */
  private leave(): void {
    if (this.live) this.endLive();
    this.onNext();
  }

  /** 記録の最後まで見せたか（手で動かす試合は、計算が終わるまで「まだ」） */
  private get ended(): boolean {
    return !this.live && this.pos >= this.view.frameCount - 1;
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
    if (this.live) return;
    this.skipIntro();
    this.pos = Math.max(0, Math.min(this.view.frameCount - 1, frame));
    this.checked = Math.floor(this.pos);
    this.heard = this.checked;
    this.koHeard = this.ended;
    this.pace.reset();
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
    } else if (e.code === 'Escape') this.leave();
  }

  /** 試合を1つ計算して記録にし、再生の用意をする。自分の試合で「自分で動かす」設定のときは、計算しながら見せる */
  start(m: MatchSetup): void {
    this.mine = !!m.mine;
    this.mateMine = !!m.mateMine;
    this.replaying = false;
    this.mood = m.mood ?? 0;
    this.setup = m;
    this.firstMatch = !!m.mine && !m.mates && guidePlayedCount() === 0;
    this.live =
      m.mine && manualUnlocked() && (m.manual || settings().manual) ? new LiveBattle(m) : null;
    if (!this.live) return this.settle(sim(GAME_DATA, m.a, m.b, m.stage, m.seed, true, undefined, m.mates));
    // 手で動かす試合: 最初のフレームだけの記録で画面を用意する。結果は終わってから受け取る（endLive）
    const x = this.live.result();
    this.load(x.rec, this.live.maxHp, x.stats);
    this.review = null;
  }

  /** 計算の終わった試合を結果として受け取る: 記録・成績・振り返りと、リーグの進み（onResult） */
  private settle(r: BattleResult, hand?: number[]): void {
    const m = this.setup!;
    const { rec, stats, maxHp } = recordOf(r, m, hand);
    if (hand) {
      // 手で動かした試合: 画面はそのまま、結果だけ入れ替える（あとは記録の再生と同じ）
      this.rec = rec;
      this.stats = stats;
      this.ko = r.ko;
      if (this.shown) this.shown.win = r.win;
      this.seek.max = String(r.F.length - 1);
    } else this.load(rec, maxHp, stats);
    // 自分の試合は、結果の札に振り返り（何に削られたか・作戦の働き）を出す
    this.review = m.mine && !m.mates ? keepReview(reviewOf(r.F, r.E, m.a, 0)) : null;
    const out = m.onResult?.(r.win, rec);
    this.note = typeof out === 'string' ? out : out?.note;
    this.promo = typeof out === 'object' ? out.promo : undefined;
    this.coach = typeof out === 'object' ? out.coach : undefined;
  }

  /** 手で動かす試合の終わり（決着・時間切れ・途中で出た）: 残りを計算し切って、結果を受け取る */
  private endLive(): void {
    const L = this.live!;
    this.live = null;
    L.finish();
    this.hand.enable(false);
    this.view.reindex();
    this.pos = this.view.frameCount - 1;
    this.heard = this.checked = Math.floor(this.pos);
    this.settle(L.result().r, L.hand);
    this.labels();
  }

  /**
   * 計算済みの試合を再生する（賭け試合の観戦。サーバーが計算し、作戦チップを抜いて渡す、ADR-049）。
   * note は結果の下に出す一言（配当など）。mine = A が自分のマシン（結果を自分の勝ち負けで出し、振り返りも付ける）。back = 戻るボタンの文字（成績の窓へ戻る）
   */
  startReplay(r: Replay, note?: string, mine = false, back: UiKey = 'rkBack'): void {
    this.mine = mine;
    this.mateMine = false;
    this.backKey = back;
    this.replaying = true;
    this.setup = null;
    this.mood = 0;
    const rec = createRecord(
      { engineVersion: ENGINE_VERSION, a: r.builds[0], b: r.builds[1], stage: r.stage, seed: 0 },
      { win: r.win, t: r.t, ko: r.ko },
      { frames: r.frames, events: r.events },
    );
    this.load(rec, r.maxHp, r.stats);
    this.review = mine ? keepReview(reviewOf(r.frames, r.events, r.builds[0], 0)) : null;
    this.note = note;
  }

  private load(rec: BattleRecord, maxHp: number[], stats: [SideStats, SideStats]): void {
    this.rec = rec;
    this.note = this.coach = undefined;
    this.ko = rec.result.ko;
    this.stats = stats;
    const { a, b, stage } = rec.input;
    const F = rec.frames!,
      E = rec.events!;
    // マシンの番号の順（チーム戦は、A・B の後ろに相棒の 2 台）
    const all = [a, b, ...(rec.input.mates ?? [])];
    this.hand.enable(!!this.live);
    this.view.load(
      (this.shown = {
        builds: all,
        radii: all.map((x) => GAME_DATA.frames[x.frame].r),
        stage: GAME_DATA.stages[stage],
        stageKey: stage,
        mood: this.mood,
        frames: F,
        events: E,
        win: rec.result.win,
        shrink: GAME_DATA.stages[stage].shrink,
      }),
    );
    this.hud.load({
      builds: all,
      maxHp,
      actions: GAME_DATA.actions,
      mine: this.mine,
      mateMine: this.mateMine,
    });
    this.audio.load(all, F, stage, this.mood);
    this.seek.max = String(F.length - 1);
    this.checked = 0;
    this.heard = 0;
    this.koHeard = false;
    this.pace.reset();
    this.pos = 0;
    this.post = 0;
    this.playing = true;
    this.hideResult();
    this.intro = motionReduced() ? 0 : INTRO;
    // ランクマッチ（自分の試合の再生）は大一番の曲
    sound.music(this.setup?.music ?? (this.replaying && this.mine ? 'final' : 'battle'));
    sound.play(this.intro > 0 ? 'intro' : 'go');
    this.renderIntro();
    this.labels();
  }

  /** 左右の名前（表示用）。チーム戦は「自分 ＆ 相棒」の形で 1 行にする */
  private names(): [string, string] {
    const { a, b, mates } = this.rec!.input;
    const mate = (k: 0 | 1) => (k === 0 && this.mateMine ? mates![0].name : npcName(mates![k].name));
    const nm = (x: Build, k: 0 | 1) =>
      (this.mine && k === 0 ? x.name : npcName(x.name)) + (mates ? ` ＆ ${mate(k)}` : '');
    return [nm(a, 0), nm(b, 1)];
  }

  /** 試合前の VS の札（battle-intro.ts）。寄りを飛ばす設定のときは出さない */
  private renderIntro(): void {
    fillIntro(this.introEl, this.rec!, this.names(), this.mood);
    this.introEl.hidden = this.intro <= 0;
    this.hud.setVisible(this.intro <= 0);
  }

  /** 言語を変えたときなど、文言を書き直す */
  labels(): void {
    this.playBtn.textContent = this.ended ? t('again') : this.playing ? t('pause') : t('play');
    this.liveHint(this.drove, true);
    this.nextBtn.textContent =
      this.setup?.backLabel ??
      (this.mine && this.replaying ? t(this.backKey) : this.mine || this.replaying ? t('back') : t('next'));
    this.hud.relabel();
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
        team: !!rec.input.mates,
        names: this.names(),
        stats: this.stats,
        note: this.note,
        promo: this.promo,
        coach: this.coach,
        back: this.mine && this.replaying ? t(this.backKey) : this.setup?.backLabel,
        review: this.review ? reviewView(this.review, rec.input.b) : undefined,
        reviewOpen: this.firstMatch,
      },
      () => this.onNext(),
      () => this.replay(),
      this.mine && !this.replaying && this.onAgain && !this.setup?.backLabel ? () => this.onAgain!() : undefined,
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

  /** 新しく進んだフレームの大きな当たりで、一瞬止め・見せ場のスローを入れる（playback-pace.ts） */
  private hitStop(): void {
    const now = Math.floor(this.pos);
    if (now <= this.checked) return;
    const span = now - this.checked;
    this.checked = now;
    if (this.speed > 1 || motionReduced()) return;
    this.pace.feed(this.view.eventsAround(now, span));
  }

  /** 新しく進んだフレームの出来事の音を鳴らす。早送りでは大事な音だけ */
  private listen(): void {
    const now = Math.floor(this.pos);
    if (now <= this.heard) return;
    const span = now - this.heard;
    this.heard = now;
    const w = Math.max(1, this.canvas.clientWidth);
    const pan = (x: number, y: number) => (this.view.project(x, y).x / w) * 1.2 - 0.6;
    this.audio.listen(now - span, now, this.view.eventsAround(now, span), this.speed > 1, pan);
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
    if (this.intro > 0) {
      this.intro = Math.max(0, this.intro - dt);
      this.introEl.classList.toggle('go', this.intro < 0.75);
      if (this.intro === 0) this.skipIntro();
      this.view.draw(0, 0, Math.min(1, this.intro / (INTRO - 0.75)));
      this.hud.update(this.view, rec.frames!, 0, 0);
      return;
    }
    // 手で動かす試合: 入力を読んで 1 フレームずつ計算し、いちばん新しいフレームを見せる
    if (this.playing && this.live) {
      if (this.live.advance(dt, this.hand.read(), this.speed)) this.view.reindex();
      this.liveHint(this.live.driving);
      this.pos = this.live.pos;
      this.listen();
      if (this.live.over) this.endLive();
    }
    const end = this.view.frameCount - 1;
    if (this.playing && !this.live) {
      if (this.pace.stop > 0) this.pace.stop -= dt;
      else if (this.pos < end) {
        // 決着の直前はゆっくり（KO のときだけ）。見せ場のスローも重ねる
        const slow = Math.min(
          this.ko && this.pos > end - SLOW_FRAMES && !motionReduced() ? SLOW_RATE : 1,
          this.pace.rate(dt),
        );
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
    const post = !this.live && this.pos >= end ? Math.max(this.post, 1e-3) : 0;
    if (post > 0 && this.playing && !this.koHeard) {
      this.koHeard = true;
      this.audio.finish(this.ko, !!rec.events?.some((e) => (e as { out?: boolean }).out), rec.result.win);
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
