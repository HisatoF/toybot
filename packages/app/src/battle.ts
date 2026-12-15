/**
 * 試合の画面: 試合を手元で計算して記録にし、立体で再生する。
 * 流れは本番と同じ: 入力 → エンジンで計算 → 記録 → 描画（ADR-091）。
 *
 * 見せ方の流れ（演出は再生の側だけで、試合の結果は変えない）:
 * 試合前の寄り（VS） → 再生 → 決着の直前はスロー → 勝ち負けの動き → 結果カード
 */
import type { StageKey, Winner } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { ENGINE_VERSION, sim, type BattleResult } from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import { BattleView, FPS, type Match } from '@toybot/render';
import { PlaybackPace, ringOutAtEnd } from './playback-pace';
import { aimGuideSpec } from './aim-guide';
import { fillIntro, namesOf } from './battle-intro';
import { HandInput } from './hand-input';
import { LiveBattle, recordOf, type MatchInput } from './live-battle';
import { Hud } from './hud';
import { PlaybackBar, playAction } from './hud-playback';
import { getLang, t, type Lang, type UiKey } from './i18n';
import { renderResult, type SideStats } from './result';
import type { EditTarget } from './result-tuning';
import { reviewForMatch, reviewView, type Review } from './review';
import type { Replay } from './online/predict-api';
import { motionReduced, settings } from './settings';
import { guidePlayedCount, manualUnlocked } from './guide';
import { BattleAudio } from './audio/battle-audio';
import { sound } from './audio/player';
import type { MusicKey } from './audio/sounds';
import type { CoachView } from './coach';
import { $ } from './dom';
import type { FrameProfile } from './frame-profile';

/** 試合前の寄りの長さ（秒）。クリック・スペースで飛ばせる */
const INTRO = 2.6;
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
   * promo は昇格・制覇の見出し（結果の札の上に大きく出す）。run はエンジンの結果（星の課題を見る、ADR-217）
   */
  onResult?: (
    win: Winner,
    rec: BattleRecord,
    run: BattleResult,
  ) => string | { note?: string; promo?: string; coach?: CoachView } | undefined;
  /** 戻るボタンの言葉（勝ち抜き戦は「つぎへ」）。あれば、結果の札に「次の試合」は出さない */
  backLabel?: string;
  /** 練習はもう一度練習、リーグは負けたときに再挑戦と示す。 */
  rematch?: 'always' | 'loss';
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
  private still = false;
  private run = 0;
  private speed = 1;
  private note: string | undefined;
  private ko = false;
  private audio = new BattleAudio();
  private stats: [SideStats, SideStats] | null = null;
  private resultShown = false;
  private resultLang: Lang | undefined;
  private bar: PlaybackBar;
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
  /** 再生の間と、音を鳴らした最後のフレーム */
  private readonly pace = new PlaybackPace();
  private ringOut = false;
  private heard = -1; // 0 コマ目に発動するロケットスタートも、試合が動き出すときに鳴らす
  private koHeard = false;
  /** 手で動かす試合（設定「自分で動かす」。進めている間だけ）と、その入力・始めたときの頼み・描画に渡した試合 */
  private live: LiveBattle | null = null;
  private hand = new HandInput($('stage'));
  private setup: MatchSetup | null = null;
  private shown: Match | null = null;
  /** 自分の初試合か（結果の振り返りをコーチがあっても開く、ADR-210） */
  private firstMatch = false;

  /** onNext: 「次へ」で押されたとき（観戦なら別の試合、自分の試合ならガレージへ）。onAgain: 自分の試合の後の「次の試合」 */
  constructor(
    pixelRatio: number,
    private onNext: (target?: EditTarget) => void,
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
    this.bar = new PlaybackBar({
      toggle: () => this.togglePlay(),
      faster: () => (this.speed = this.speed === 1 ? 2 : this.speed === 2 ? 4 : 1),
      leave: () => this.leave(),
      jump: (frame) => this.jump(frame),
      step: (direction) => this.jump(Math.floor(this.pos) + direction * FPS),
    });
    // 手で動かす試合の途中で画面を閉じても、結果のない試合を残さない
    window.addEventListener('pagehide', () => this.live && this.endLive());
    const refresh = () => (this.still = false);
    document.addEventListener('visibilitychange', refresh);
    this.canvas.addEventListener('webglcontextrestored', refresh);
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
    if (this.ended) return this.replay();
    this.playing = !this.playing;
    this.playbackLabels();
  }

  /** 最初から見直す（寄りは飛ばす） */
  private replay(): void {
    this.run++;
    this.heard = -1;
    this.koHeard = false;
    this.pos = 0;
    this.post = 0;
    this.playing = true;
    this.hideResult();
    this.pace.reset();
    this.playbackLabels();
  }

  /** 再生位置を動かす（止めて見る）。最後まで動かしたら決着の絵と結果を出す */
  private jump(frame: number): void {
    if (this.live) return;
    this.skipIntro();
    this.pos = Math.max(0, Math.min(this.view.frameCount - 1, frame));
    this.heard = Math.floor(this.pos);
    this.koHeard = this.ended;
    this.pace.reset();
    this.post = this.ended ? RESULT_AT + 0.5 : 0;
    this.playing = false;
    if (!this.ended) this.hideResult();
    this.playbackLabels();
  }

  private skipIntro(): void {
    if (this.introEl.hidden) return;
    sound.play('go');
    this.intro = 0;
    this.introEl.hidden = true;
    this.hud.setVisible(true);
    this.playbackLabels();
  }

  /** キーボード: スペース=再生/一時停止、←→=1秒戻す/進める、Enter=次へ（結果が出ているとき） */
  key(e: KeyboardEvent): void {
    if (this.resultShown && e.target instanceof HTMLElement && this.banner.contains(e.target) && e.code !== 'Escape')
      return;
    this.bar.key(e);
  }

  /** 試合を1つ計算して記録にし、再生の用意をする。自分の試合で「自分で動かす」設定のときは、計算しながら見せる */
  start(m: MatchSetup): void {
    this.mine = !!m.mine;
    this.mateMine = !!m.mateMine;
    this.replaying = false;
    this.mood = m.mood ?? 0;
    this.setup = m;
    this.firstMatch = !!m.mine && !m.mates && guidePlayedCount() === 0;
    this.live = m.mine && manualUnlocked() && (m.manual || settings().manual) ? new LiveBattle(m) : null;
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
      this.preparePlayback(rec);
      if (this.shown) this.shown.win = r.win;
      this.bar.reset(r.F.length - 1, r.t, this.pos);
    } else this.load(rec, maxHp, stats);
    // 自分の試合は、結果の札に振り返り（何に削られたか・作戦の働き）を出す
    this.review = reviewForMatch(rec, this.mine, stats[0].stop);
    const out = m.onResult?.(r.win, rec, r);
    this.note = typeof out === 'string' ? out : out?.note;
    this.promo = typeof out === 'object' ? out.promo : undefined;
    this.coach = typeof out === 'object' ? out.coach : undefined;
  }

  /** 手で動かす試合の終わり（決着・時間切れ・途中で出た）: 残りを計算し切って、結果を受け取る */
  private endLive(): void {
    const L = this.live!;
    this.live = null;
    const skipped = !L.over;
    L.finish();
    this.hand.enable(false);
    this.view.appendFrames();
    this.pos = this.view.frameCount - 1;
    if (skipped) this.heard = this.pos;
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
    this.promo = undefined;
    this.firstMatch = false;
    this.setup = null;
    this.mood = 0;
    const rec = createRecord(
      { engineVersion: ENGINE_VERSION, a: r.builds[0], b: r.builds[1], stage: r.stage, seed: 0 },
      { win: r.win, t: r.t, ko: r.ko },
      { frames: r.frames, events: r.events },
    );
    this.load(rec, r.maxHp, r.stats);
    this.review = reviewForMatch(rec, mine, r.stats[0].stop);
    this.note = note;
  }

  private load(rec: BattleRecord, maxHp: number[], stats: [SideStats, SideStats]): void {
    this.run++;
    this.rec = rec;
    this.note = this.coach = undefined;
    this.preparePlayback(rec);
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
        hand: rec.input.hand,
        events: E,
        win: rec.result.win,
        shrink: GAME_DATA.stages[stage].shrink,
        guides: all.map(aimGuideSpec),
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
    this.bar.reset(F.length - 1, rec.result.t);
    this.heard = -1;
    this.koHeard = false;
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

  /** 試合前の VS の札（battle-intro.ts）。寄りを飛ばす設定のときは出さない */
  private renderIntro(): void {
    fillIntro(this.introEl, this.rec!, namesOf(this.rec!, this.mine, this.mateMine), this.mood);
    this.introEl.hidden = this.intro <= 0;
    this.hud.setVisible(this.intro <= 0);
  }

  /** 観戦リプレイの戻り先は直前の画面。結果と下の操作帯で呼び方をそろえる。 */
  private get backLabel(): string | undefined {
    return this.replaying ? t(this.mine ? this.backKey : 'padBack') : this.setup?.backLabel;
  }

  private playbackLabels(): void {
    this.still = false;
    this.bar.labels(
      playAction(this.intro > 0, this.ended, this.playing),
      this.speed,
      this.backLabel ?? t(this.mine ? 'back' : 'next'),
    );
  }

  /** 言語を変えたときなど、文言を書き直す */
  labels(): void {
    this.playbackLabels();
    this.bar.liveHint(!!this.live, this.mine, this.replaying);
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
        out: this.ringOut,
        mine: this.mine,
        team: !!rec.input.mates,
        names: namesOf(rec, this.mine, this.mateMine),
        machines: this.shown?.builds,
        stage: rec.input.stage,
        seconds: rec.result.t,
        edit: this.replaying ? undefined : this.onNext,
        stats: this.stats,
        note: this.note,
        promo: this.promo,
        coach: this.coach,
        back: this.backLabel,
        rematch: this.setup?.rematch,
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

  /** 手動で動かした試合も、終わったら同じ記録からリプレイの間を作る。 */
  private preparePlayback(rec: BattleRecord): void {
    const count = rec.frames!.length;
    this.ko = rec.result.ko;
    this.ringOut = this.ko && ringOutAtEnd(rec.events!, count - 1, rec.result.win);
    this.pace.load(rec.events!, count, this.ko, !!rec.input.mates);
  }

  /** 新しく進んだフレームの出来事の音を鳴らす。早送りでは大事な音だけ */
  private listen(): void {
    const now = Math.floor(this.pos);
    if (now <= this.heard) return;
    const span = now - this.heard;
    this.heard = now;
    const pan = (x: number, y: number) => this.view.screenX(x, y) * 0.6;
    this.audio.listen(now - span, now, this.view.eventsAround(now, span), this.speed > 1, pan);
  }

  /** 画面全体の光: KO の瞬間は白く光り、読み勝ちでは紫のふちが脈打つ */
  private screenLight(post: number): void {
    const flash = this.ko && post > 0 && !motionReduced() ? Math.max(0, 1 - post / 0.16) ** 2 * 0.28 : 0;
    this.flashEl.style.opacity = flash.toFixed(3);
    let read = 0;
    for (const { e, age } of this.view.eventsAround(Math.floor(this.pos), 14))
      if ((e as { read?: boolean }).read) read = Math.max(read, 1 - age);
    this.vignetteEl.style.opacity = (post > 0 ? 0 : read * 0.9).toFixed(3);
  }

  resize(): void {
    this.still = false;
    const r = this.canvas.getBoundingClientRect();
    this.view.resize(Math.max(1, r.width), Math.max(1, r.height));
  }

  tick(dt: number, profile?: FrameProfile): void {
    const rec = this.rec;
    if (!rec) return;
    if (profile) {
      const overlay = this.intro > 0 ? 'intro' : this.resultShown ? 'result' : null;
      const phase = !this.playing ? 'paused' : this.ended ? 'finish' : this.live ? 'manual' : 'battle';
      profile.battle(overlay ?? phase, this.run, rec.input, this.speed);
    }
    // 停止中は同じ絵。シーク・設定変更・画面復帰などで無効になったときにだけ描き直す。
    if (this.still && !this.playing) return;
    if (this.intro > 0) {
      this.intro = Math.max(0, this.intro - dt);
      this.introEl.classList.toggle('go', this.intro < 0.75);
      if (this.intro === 0) this.skipIntro();
      profile?.draw(0);
      this.view.draw(0, 0, Math.min(1, this.intro / (INTRO - 0.75)));
      profile?.drawn();
      profile?.hud();
      this.hud.update(this.view, rec.frames!, 0, 0);
      return;
    }
    // 手で動かす試合: 入力を読んで 1 フレームずつ計算し、いちばん新しいフレームを見せる
    if (this.playing && this.live) {
      if (this.live.advance(dt, this.hand.read(), this.speed)) this.view.appendFrames();
      this.bar.liveHint(true, this.mine, this.replaying, this.live.driving);
      this.pos = this.live.pos;
      if (this.live.over) this.endLive();
    } else if (this.playing) {
      if (!this.ended) this.pos = this.pace.advance(this.pos, dt, this.speed, motionReduced());
      else {
        this.post += dt;
        if (this.post > RESULT_AT + 2.4) {
          this.playing = false;
          this.labels();
        }
      }
    }
    const post = this.ended ? Math.max(this.post, 1e-3) : 0;
    // 音の左右はこの瞬間に描いたカメラで決める。止めた間は同じ音を重ねない。
    profile?.draw(this.pos / FPS);
    this.view.draw(this.pos, post);
    profile?.drawn();
    if (this.playing) this.listen();
    if (post > 0 && this.playing && !this.koHeard) {
      this.koHeard = true;
      this.audio.finish(this.ko, this.ringOut, rec.result.win);
    }
    if (post > RESULT_AT && !this.resultShown) {
      this.showResult();
      this.labels();
    }
    profile?.hud();
    this.hud.update(this.view, rec.frames!, this.pos, post);
    this.screenLight(post);
    if (!this.live) this.bar.update(this.pos, this.view.frameCount - 1);
    this.still = !this.playing;
  }
}
