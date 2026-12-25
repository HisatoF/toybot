/**
 * 試合の画面: 試合を手元で計算して記録にし、立体で再生する。
 * 流れは本番と同じ: 入力 → エンジンで計算 → 記録 → 描画（ADR-091）。
 *
 * 見せ方の流れ（演出は再生の側だけで、試合の結果は変えない）:
 * （リーグの物語の場面、ADR-312） → 試合前の寄り（VS） → 再生 → 決着の直前はスロー → 勝ち負けの動き → 結果カード
 */
import { replayRecord, viewMatch, type MatchOutcome, type MatchSetup } from './match-setup';
export type { MatchSetup } from './match-setup';
import { GAME_DATA } from '@toybot/data';
import { sim, simWithChipReview, type BattleResult, type UnusedChip } from '@toybot/engine';
import type { BattleRecord } from '@toybot/record';
import { BattleView, FPS, type Match } from '@toybot/render';
import { PlaybackPace, ringOutAtEnd } from './playback-pace';
import { trialOf, trialPair } from './trial';
import { fillIntro, namesOf } from './battle-intro';
import { recordOf } from './match-record';
import { Hud } from './hud';
import { PlaybackBar, nextRate, playAction } from './hud-playback';
import { getLang, t, type Lang, type UiKey } from './i18n';
import { renderLeagueWin } from './league-win';
import { renderResult, type SideStats } from './result';
import type { EditTarget } from './result-tuning';
import { reviewForMatch, reviewView, type Review } from './review';
import type { Replay } from './online/predict-api';
import { motionReduced } from './settings';
import { guidePlayedCount } from './guide';
import { BattleAudio } from './audio/battle-audio';
import { sound } from './audio/player';
import { seekCoach } from './battle-coach';
import { BattleLight } from './battle-light';
import { FIRST_INTRO, INTRO, OPENING_INTRO, RESULT_AT } from './battle-times';
import type { AfterScene } from './after-scene';
import { $, h } from './dom';
import type { FrameProfile } from './frame-profile';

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
  /** 試合前の寄りの途中か */
  private entering = false;
  /** 試合の前の短い場面（ADR-312）。終わるまで、VS の札も試合も始めない */
  private prologue: AfterScene | null = null;
  private playing = true;
  private still = false;
  private run = 0;
  private speed = 1;
  private ko = false;
  private audio = new BattleAudio();
  private stats: [SideStats, SideStats] | null = null;
  private resultShown = false;
  private resultLang: Lang | undefined;
  private bar: PlaybackBar;
  private canvas = $<HTMLCanvasElement>('view');
  private banner = $('banner');
  /** 机の上の時間帯 */
  private mood = 0;
  /** 決着で起きたこと（一言・増えた物・昇格・案内） */
  private outcome: MatchOutcome = {};
  /** リーグ優勝の場面をまだ見せていない */
  private champ = false;
  /** 自分の試合の振り返り（結果の札に出す） */
  private review: Review | null = null;
  private readonly introEl = h('div', '', '', $('stage'));
  /** 画面全体の光（KO の白い閃光・読み勝ちの紫のふち） */
  private readonly light = new BattleLight();
  /** 再生の間と、音を鳴らした最後のフレーム */
  private readonly pace = new PlaybackPace();
  private ringOut = false;
  /** この試合の決着をもう見たか（見るまでは、長さも勝ち負けも伏せる） */
  private seen = false;
  private first = false;
  private heard = -1; // 0 コマ目に発動するロケットスタートも、試合が動き出すときに鳴らす
  private heardPost = -1;
  /** 始めたときの頼みと、描画に渡した試合 */
  private setup: MatchSetup | null = null;
  private shown: Match | null = null;

  /** onNext: 「次へ」で押されたとき（観戦なら別の試合、自分の試合ならガレージへ）。onAgain: 自分の試合の後の「次の試合」 */
  constructor(
    pixelRatio: number,
    private onNext: (target?: EditTarget, restore?: boolean) => void,
    private onAgain?: () => void,
  ) {
    this.view = new BattleView(this.canvas, { pixelRatio });
    this.hud = new Hud($('hud'), $('pops'));
    this.introEl.id = 'intro';
    this.introEl.hidden = true;
    this.introEl.onclick = () => this.skipIntro();
    this.bar = new PlaybackBar({
      toggle: () => this.togglePlay(),
      faster: () => (this.speed = nextRate(this.speed)),
      leave: () => this.leave(),
      jump: (frame) => this.jump(frame),
      step: (direction) => this.jump(Math.floor(this.pos) + direction * FPS),
    });
    const refresh = () => (this.still = false);
    document.addEventListener('visibilitychange', refresh);
    this.canvas.addEventListener('webglcontextrestored', refresh);
  }

  /** 試合の画面を出る。自分の試合は精算が済んでいるので、途中なら先に結果を見せる。 */
  private leave(): void {
    if (this.setup?.mine && !this.seen) return this.jump(this.view.frameCount - 1);
    this.onNext();
  }

  get trial() {
    return trialOf(this.setup, this.rec, this.stats, this.review);
  }

  /** 決着の後の短い場面の途中か（結果の札はまだ出さない） */
  private get telling(): boolean {
    return !!this.outcome.after && this.ended && this.playing && !this.resultShown;
  }

  private get ended(): boolean {
    return this.pos >= this.view.frameCount - 1;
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
    this.rewind();
    this.pace.reset();
    this.playbackLabels();
  }

  private rewind(): void {
    this.heard = -1;
    this.heardPost = -1;
    this.pos = 0;
    this.post = 0;
    this.playing = true;
    this.hideResult();
  }

  /** 再生位置を動かす（止めて見る）。最後まで動かしたら決着の絵と結果を出す */
  private jump(frame: number): void {
    this.skipIntro();
    this.pos = Math.max(0, Math.min(this.view.frameCount - 1, frame));
    this.heard = Math.floor(this.pos);
    this.heardPost = this.ended ? Infinity : -1;
    this.pace.reset();
    this.post = this.ended ? RESULT_AT + 0.5 : 0;
    this.playing = false;
    if (this.ended) this.reveal();
    else this.hideResult();
    this.playbackLabels();
  }

  /** 決着を見た。帯を試合の長さに直し、「結果へ」を「戻る」に替える。 */
  private reveal(): void {
    if (this.seen) return;
    this.seen = true;
    this.bar.reveal();
    this.playbackLabels();
  }

  private skipIntro(): void {
    if (!this.entering) return;
    this.entering = false;
    sound.play('go');
    this.intro = 0;
    this.introEl.hidden = true;
    this.hud.setVisible(true);
    this.playbackLabels();
  }

  /** キーボード: スペース=再生/一時停止、←→=1秒戻す/進める、Enter=次へ（結果が出ているとき） */
  key(e: KeyboardEvent): void {
    if (this.prologue) return this.prologue.key(e);
    if (this.telling) return this.outcome.after!.key(e);
    if (
      this.resultShown &&
      e.target instanceof HTMLElement &&
      this.banner.contains(e.target) &&
      !['Escape', 'ArrowLeft', 'ArrowRight'].includes(e.code)
    )
      return;
    this.bar.key(e);
  }

  /** 試合を1つ計算して記録にし、再生の用意をする */
  start(m: MatchSetup): void {
    this.mine = !!m.mine;
    this.mateMine = !!m.mateMine;
    this.replaying = false;
    this.mood = m.mood ?? 0;
    this.setup = m;
    if (m.mine && !m.mates && !m.backLabel) {
      const { result, unused } = simWithChipReview(GAME_DATA, m.a, m.b, m.stage, m.seed);
      return this.settle(result, unused);
    }
    this.settle(sim(GAME_DATA, m.a, m.b, m.stage, m.seed, true, undefined, m.mates));
  }

  /** 計算の終わった試合を結果として受け取る: 記録・成績・振り返りと、リーグの進み（onResult） */
  private settle(r: BattleResult, unused?: UnusedChip[]): void {
    const m = this.setup!;
    const { rec, stats, maxHp } = recordOf(r, m);
    this.load(rec, maxHp, stats);
    // 自分の試合は、結果の札に振り返り（何に削られたか・作戦の働き）を出す
    const tally = r.M[0].contribution;
    this.review = reviewForMatch(
      rec,
      this.mine,
      stats[0].stop,
      unused,
      tally ? { me: rec.input.a, tally, total: stats[0].dealt } : undefined,
    );
    const out = m.onResult?.(r.win, rec, r);
    this.outcome = typeof out === 'string' ? { note: out } : (out ?? {});
    this.champ = !!this.outcome.leagueWin;
    const now = this.outcome;
    seekCoach(
      now,
      () => this.outcome === now,
      () => this.resultShown && this.redraw(this.banner.contains(document.activeElement)),
    );
  }

  /** 伏せてある直し方を開く（ADR-307） */
  private openAnswer(): void {
    this.outcome.coach = this.outcome.coach?.answer;
    this.redraw(true);
  }

  private redraw(focus: boolean): void {
    this.showResult(false);
    if (focus) this.banner.querySelector<HTMLElement>('.primary')?.focus({ preventScroll: true });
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
    const rec = replayRecord(r);
    this.load(rec, r.maxHp, r.stats);
    this.review = reviewForMatch(rec, mine, r.stats[0].stop);
    this.outcome = { note };
  }

  private load(rec: BattleRecord, maxHp: number[], stats: [SideStats, SideStats]): void {
    if (this.speed < 1) this.speed = 1;
    this.run++;
    this.rec = rec;
    this.outcome = {};
    this.champ = false;
    this.preparePlayback(rec);
    this.stats = stats;
    this.prologue?.close();
    this.shown = viewMatch(rec, this.mood, this.setup?.story);
    this.view.load(this.shown);
    const from = this.setup?.opening;
    from?.();
    const { builds: all, frames: F } = this.shown;
    this.hud.load({ builds: all, maxHp, actions: GAME_DATA.actions, mine: this.mine, mateMine: this.mateMine });
    const stage = rec.input.stage;
    this.audio.load(all, F, stage, this.mood);
    this.bar.reset(F.length - 1, rec.result.t);
    this.seen = false;
    this.rewind();
    // 初めての自分の試合だけは、見守るゲームだと読める長さにする
    this.first = !!this.setup?.mine && !from && guidePlayedCount() === 0;
    this.intro = from ? OPENING_INTRO : this.first ? FIRST_INTRO : motionReduced() ? 0 : INTRO;
    // ランクマッチ（自分の試合の再生）は大一番の曲
    sound.music(this.setup?.music ?? (this.replaying && this.mine ? 'final' : 'battle'));
    this.prologue = this.setup?.before?.(this.view) ?? null;
    if (!this.prologue) return this.enter();
    this.introEl.hidden = true;
    this.hud.setVisible(false);
  }

  /** VS の札（battle-intro.ts）の寄りから、試合に入る。寄りを飛ばす設定のときは、札を出さない */
  private enter(): void {
    const from = this.setup?.opening;
    if (!from) sound.play(this.intro > 0 ? 'intro' : 'go');
    fillIntro(this.introEl, this.rec!, namesOf(this.rec!, this.mine, this.mateMine), this.mood, this.first);
    this.introEl.hidden = this.intro <= 0 || !!from;
    this.entering = this.intro > 0;
    this.hud.setVisible(!this.entering);
    this.labels();
  }

  /** 試合の前の場面を進める。終わったら、カメラをその場所から寄せて VS の札へ */
  private tell(dt: number): void {
    const on = this.prologue!.step(dt);
    this.view.draw(0, 0, 1);
    if (on) return;
    this.prologue!.close();
    this.prologue = null;
    this.view.receive();
    sound.duck(1);
    this.enter();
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
      this.setup?.mine && !this.seen ? t('toResult') : (this.backLabel ?? t(this.mine ? 'back' : 'next')),
    );
  }

  /** 言語を変えたときなど、文言を書き直す */
  labels(): void {
    this.playbackLabels();
    this.hud.relabel();
    if (this.resultShown && this.resultLang !== getLang()) this.showResult(false);
  }

  private showResult(focus = true): void {
    const rec = this.rec;
    if (!rec || !this.stats) return;
    const next = this.champ ? this.renderChamp(rec) : this.renderCard(rec, focus);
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

  /** リーグ優勝の場面。押すと結果の札へ */
  private renderChamp(rec: BattleRecord): HTMLButtonElement {
    return renderLeagueWin(this.banner, this.outcome.leagueWin!, rec.input.a, this.outcome.wearer, () => {
      this.champ = false;
      this.renderCard(rec, true).focus({ preventScroll: true });
    });
  }

  private renderCard(rec: BattleRecord, focus: boolean): HTMLButtonElement {
    return renderResult(
      this.banner,
      {
        win: rec.result.win,
        onStamp: focus
          ? () => {
              if (this.resultShown && !this.banner.hidden && !motionReduced()) this.audio.stamp();
            }
          : undefined,
        ko: this.ko,
        out: this.ringOut,
        mine: this.mine,
        team: !!rec.input.mates,
        names: namesOf(rec, this.mine, this.mateMine),
        machines: this.shown?.builds,
        stage: rec.input.stage,
        seconds: rec.result.t,
        comparison: trialPair(this.setup?.compare, this.trial),
        restore: this.setup?.compare ? () => this.onNext(undefined, true) : undefined,
        edit: this.replaying ? undefined : this.onNext,
        stats: this.stats!,
        note: this.outcome.note,
        gain: this.outcome.gain,
        wearer: this.outcome.wearer,
        promo: this.outcome.promo,
        coach: this.outcome.coach && { ...this.outcome.coach, open: () => this.openAnswer() },
        back: this.backLabel,
        league: this.setup?.toLeague,
        rematch: this.setup?.rematch,
        review: this.review ? reviewView(this.review, rec.input.b) : undefined,
      },
      () => this.onNext(),
      () => this.replay(),
      this.mine && !this.replaying && this.onAgain && !this.setup?.backLabel ? () => this.onAgain!() : undefined,
    );
  }

  private hideResult(): void {
    this.outcome.after?.close();
    sound.duck(1);
    this.banner.hidden = true;
    this.resultShown = false;
  }

  /** 記録から再生の間を作る */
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
    this.audio.listen(
      now - span,
      now,
      this.view.eventsAround(now, span),
      this.speed > 1,
      pan,
      this.ended && this.ringOut,
    );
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
      const phase = !this.playing ? 'paused' : this.ended ? 'finish' : 'battle';
      profile.battle(overlay ?? phase, this.run, rec.input, this.speed);
    }
    if (this.prologue) return this.tell(dt);
    // 停止中は同じ絵。シーク・設定変更・画面復帰などで無効になったときにだけ描き直す。
    if (this.still && !this.playing) return;
    if (this.intro > 0) {
      this.intro = Math.max(0, this.intro - dt);
      this.introEl.classList.toggle('go', this.intro < 0.75);
      if (this.intro === 0) this.skipIntro();
      profile?.draw(0);
      this.view.draw(0, 0, Math.min(1, this.intro / (this.setup?.opening ? OPENING_INTRO : INTRO - 0.75)));
      profile?.drawn();
      profile?.hud();
      this.hud.update(this.view, rec.frames!, 0, 0);
      return;
    }
    const wasPlaying = this.playing;
    // 優勝の札の後ろでは、紙ふぶきと光を動かし続ける
    const party = this.champ && this.resultShown;
    const held = (this.telling || party) && this.post > 0 && !!this.outcome.after?.step(dt, party);
    if (this.playing) {
      if (!this.ended) this.pos = this.pace.advance(this.pos, dt, this.speed, motionReduced());
      else {
        this.reveal();
        this.post += dt;
        if (this.post > RESULT_AT + 2.4 && !held) {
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
    if (wasPlaying) this.listen();
    if (post > 0 && wasPlaying && post > this.heardPost) {
      this.audio.finish(this.ko, this.ringOut, rec.result.win, this.heardPost, post);
      this.heardPost = post;
    }
    if (post > RESULT_AT && !this.resultShown && !held) {
      this.showResult();
      this.labels();
    }
    profile?.hud();
    this.hud.update(this.view, rec.frames!, this.pos, post);
    this.light.update(this.view, this.pos, this.ko, post);
    this.bar.update(this.pos);
    this.still = !this.playing && !party;
  }
}
