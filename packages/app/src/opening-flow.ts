/**
 * 始まりの場面（ADR-306・310）の進み方。絵（render の OpeningView）と画面（opening.ts）を知らない、秒と操作だけの決まり。
 *
 * 流れ: 相手が夜の闘技場を荒らしまわる → スタンドがつき、人形が箱を叩いて助けを呼ぶ → 箱が開く → パーツを付ける → ぜんまいを巻く → 目を覚ます → 作戦を 1 つ渡す
 *       → 走り出す → 相手が来る → 初戦へ
 * 手を待つのは「付ける」「巻く」「選ぶ」の 3 か所だけ（組む → 渡す → 見守る、という遊びの形をそのまま通る）。ほかは待たずに進み、押せば次の区切りへ飛ぶ。
 */
import { PRESETS, presetChips } from '@toybot/data';
import type { Build } from '@toybot/types';
import {
  FIT_TIME,
  KNOCKS,
  OPENING_NOTCHES as NOTCHES,
  OPENING_TIME as T,
  RAID,
  type OpeningPose,
  type OpeningShot,
} from '@toybot/render';

/** 渡す作戦。中身は見本の作戦（data の presets.json）なので、ガレージでも同じ名前で出てくる */
export type Plan = 'near' | 'far';
export const PLAN_PRESET: Record<Plan, string> = { near: '突撃', far: '撃ち合い' };
/**
 * 初戦のシード。初戦は 1 回しか見ないので、作戦ごとに見どころのある試合を選んでおく（勝ち方は opening-flow.test.ts が守る）。
 * エンジンの結果が変わって外れたら、テストが新しい候補を出す
 */
export const FIRST_SEED: Record<Plan, number> = { near: 223, far: 283 };

/** 渡した作戦を組み込んだ自分のマシン */
export function firstBuildFor(me: Build, plan: Plan): Build {
  const chips = presetChips(PRESETS.find((p) => p.name === PLAN_PRESET[plan])!);
  return chips ? { ...me, chips } : me;
}

export type OpeningPhase = 'raid' | 'lamp' | 'open' | 'build' | 'wind' | 'wake' | 'plan' | 'go' | 'foe' | 'done';
/** 音と文字のきっかけ */
export type OpeningCue =
  | 'raidIn'
  | 'crash'
  | 'raidHit'
  | 'raidOff'
  | 'lamp'
  | 'knock'
  | 'shake'
  | 'lid'
  | 'walls'
  | 'fit'
  | 'snap'
  | 'notch'
  | 'wake'
  | 'hop'
  | 'land'
  | 'plan'
  | 'given'
  | 'drive'
  | 'jump'
  | 'arrive'
  | 'foeRun'
  | 'foeJump'
  | 'foeLand'
  | 'done';

/** それぞれの区切りの長さ（秒）。手を待つ所は無限 */
export const PHASE_TIME: Record<OpeningPhase, number> = {
  raid: RAID.end,
  lamp: 3.35,
  open: 1.1 + T.open,
  build: Infinity,
  wind: Infinity,
  wake: T.wake,
  plan: Infinity,
  go: 0.45 + T.go,
  foe: T.foe + 0.75,
  done: Infinity,
};
const ORDER: OpeningPhase[] = ['raid', 'lamp', 'open', 'build', 'wind', 'wake', 'plan', 'go', 'foe', 'done'];
const SHOTS: Record<OpeningPhase, OpeningShot> = {
  raid: 'raid',
  lamp: 'room',
  open: 'box',
  build: 'build',
  wind: 'key',
  wake: 'face',
  plan: 'plan',
  go: 'chase',
  foe: 'foe',
  done: 'foe',
};
/** 区切りに入ってから鳴らす物 [区切り, 秒, きっかけ] */
const BEATS: [OpeningPhase, number, OpeningCue][] = [
  ['raid', RAID.from, 'raidIn'],
  ['raid', RAID.crash, 'crash'],
  ['raid', RAID.lead, 'raidHit'],
  ['raid', RAID.off, 'raidOff'],
  ['lamp', 0, 'lamp'],
  ...KNOCKS.map((at): [OpeningPhase, number, OpeningCue] => ['lamp', at, 'knock']),
  ['open', 0.05, 'shake'],
  ['open', 1.1, 'lid'],
  ['open', 1.1 + 0.78, 'walls'],
  ['wake', 0, 'wake'],
  ['wake', 0.42, 'hop'],
  ['wake', 0.88, 'land'],
  ['plan', 0, 'plan'],
  ['go', 0, 'given'],
  ['go', 0.45, 'drive'],
  ['go', 0.45 + T.go * 0.34, 'jump'],
  ['go', 0.45 + T.go * 0.93, 'arrive'],
  ['foe', 0, 'foeRun'],
  ['foe', T.foe * 0.3, 'foeJump'],
  ['foe', T.foe * 0.72, 'foeLand'],
  ['done', 0, 'done'],
];
/** 箱へ寄り始めるのは、明かりがついて、人形が跳ねていくのが見えてから */
const BOX_SHOT = 0.95;
/** 箱の壁が倒れ始めたら、台紙ぜんたいが見える所へ */
const BUILD_SHOT = 1.1 + 0.3;
/** 全部のパーツを付けてから、巻く所へ移るまで */
const FITTED = FIT_TIME + 0.5;
/** 押し続けている間、ひと刻みにかかる秒 */
export const NOTCH_EVERY = 0.17;

export class OpeningFlow {
  phase: OpeningPhase = 'raid';
  plan: Plan | null = null;
  /** 札を見比べている間のそぶり（1 = 近づく、-1 = 離れる） */
  private want = 0;
  private lean = 0;
  private t = 0;
  /** 今の区切りに入ってからの秒 */
  private at = 0;
  /** 巻き終えた刻み。wound は絵が追いかける今の角度 */
  notches = 0;
  private wound = 0;
  private sinceNotch = -1;
  private holding = false;
  /** パーツごとの、付け始めてからの秒（まだなら負） */
  private readonly fits: number[];
  private nextNotch = 0;
  private sinceOpen = -9;
  private sinceLamp = -1;
  private sinceWake = -1;
  private cues: OpeningCue[] = [];

  /** pieces = 付けるパーツの数（OpeningView の pieces） */
  constructor(pieces: number) {
    this.fits = Array(pieces).fill(-1);
  }

  /** 時間を進め、その間に起きたきっかけを返す */
  step(dt: number): OpeningCue[] {
    this.t += dt;
    if (this.sinceNotch >= 0) this.sinceNotch += dt;
    this.fits.forEach((f, i) => {
      if (f < 0) return;
      this.fits[i] = f + dt;
      if (f < FIT_TIME && f + dt >= FIT_TIME) this.cues.push('snap');
    });
    if (this.phase === 'build' && this.fits.every((f) => f > FITTED)) this.enter('wind');
    if (this.holding && this.phase === 'wind') {
      this.nextNotch -= dt;
      while (this.nextNotch <= 0 && this.phase === 'wind') {
        this.notch();
        this.nextNotch += NOTCH_EVERY;
      }
    }
    this.wound += (this.notches - this.wound) * (1 - Math.exp(-dt * 22));
    this.lean += (this.want - this.lean) * (1 - Math.exp(-dt * 9));
    this.advance(dt);
    const out = this.cues;
    this.cues = [];
    return out;
  }

  private advance(dt: number): void {
    const before = this.at;
    this.at += dt;
    if (this.phase !== 'raid') this.sinceLamp = Math.max(0, this.sinceLamp) + dt;
    if (this.phase === 'open') this.sinceOpen = this.at - 1.1;
    else if (this.sinceOpen > -9) this.sinceOpen += dt;
    if (this.sinceWake >= 0) this.sinceWake += dt;
    for (const [phase, when, cue] of BEATS)
      if (phase === this.phase && when > before && when <= this.at) this.cues.push(cue);
    const over = this.at - PHASE_TIME[this.phase];
    if (over >= 0) this.enter(ORDER[ORDER.indexOf(this.phase) + 1], over);
  }

  private enter(phase: OpeningPhase, over = 0): void {
    this.phase = phase;
    this.at = over;
    if (phase === 'open') this.sinceOpen = -1.1;
    if (phase === 'build') this.sinceOpen = Math.max(this.sinceOpen, T.open);
    if (phase === 'wake') this.sinceWake = 0;
    for (const [p, when, cue] of BEATS) if (p === phase && when <= this.at) this.cues.push(cue);
  }

  /** i 番目のパーツを付ける。付ける所でなければ、もう付いていれば何もしない */
  fit(i: number): void {
    if (this.phase !== 'build' || !(this.fits[i] < 0)) return;
    this.fits[i] = 0;
    this.cues.push('fit');
  }
  /** まだ付けていないパーツの番号 */
  get loose(): number[] {
    return this.fits.flatMap((f, i) => (f < 0 ? [i] : []));
  }

  /**
   * 押した・離した。巻く所では押している間ぜんまいが回り、付ける所では次のパーツが付く（マウスは opening.ts がつかんで運ぶ）。
   * ほかの所では次の区切りへ飛ぶ
   */
  press(down: boolean): void {
    if (this.phase === 'wind') {
      if (down && !this.holding) {
        this.notch();
        this.nextNotch = NOTCH_EVERY;
      }
    } else if (down && this.phase === 'build') this.fit(this.loose[0] ?? -1);
    else if (down) this.hurry();
    this.holding = down;
  }

  /** ひと刻み巻く。最後まで巻けたら目を覚ます */
  private notch(): void {
    this.notches++;
    this.sinceNotch = 0;
    this.cues.push('notch');
    if (this.notches >= NOTCHES) this.enter('wake');
  }

  /** 待たずに次の区切りへ。手を待つ所と、作戦を渡した後（初戦の入り）は飛ばさない */
  private hurry(): void {
    if (this.phase === 'raid' || this.phase === 'lamp') this.enter(ORDER[ORDER.indexOf(this.phase) + 1]);
  }

  /** 札に触れている間のそぶり。null で戻す */
  consider(plan: Plan | null): void {
    this.want = this.phase !== 'plan' || !plan ? 0 : plan === 'near' ? 1 : -1;
  }

  choose(plan: Plan): void {
    if (this.phase !== 'plan') return;
    this.plan = plan;
    this.enter('go');
  }

  /** 今出す文字（1〜6）。ないときは 0 */
  get line(): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
    if (this.phase === 'raid') return this.at > RAID.crash + 0.25 && this.at < RAID.end - 0.2 ? 1 : 0;
    if (this.phase === 'lamp') return this.at > 0.75 ? 2 : 0;
    if (this.phase === 'open') return this.at < 0.5 ? 2 : this.at > 1.1 + 0.9 ? 3 : 0;
    if (this.phase === 'build') return this.loose.length ? 3 : 0;
    if (this.phase === 'wind') return 4;
    if (this.phase === 'plan') return 5;
    if (this.phase === 'foe') return this.at > T.foe * 0.8 ? 6 : 0;
    return this.phase === 'done' ? 6 : 0;
  }

  get shot(): OpeningShot {
    if (this.phase === 'lamp' && this.at > BOX_SHOT) return 'box';
    return this.phase === 'open' && this.at > BUILD_SHOT ? 'build' : SHOTS[this.phase];
  }

  pose(): OpeningPose {
    const i = ORDER.indexOf(this.phase);
    const gone = i >= ORDER.indexOf('foe') ? PHASE_TIME.go + this.at : this.phase === 'go' ? this.at : -1;
    const foe = this.phase === 'foe' ? this.at : this.phase === 'done' ? PHASE_TIME.foe + this.at : -1;
    return {
      t: this.t,
      lamp: this.sinceLamp,
      open: this.sinceOpen,
      fit: this.fits,
      wind: this.wound,
      notch: this.sinceNotch,
      wake: this.sinceWake,
      lean: this.lean,
      go: gone < 0 ? -1 : gone - 0.45,
      foe,
      shot: this.shot,
    };
  }
}
