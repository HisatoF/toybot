/**
 * 手で動かす試合: エンジンを 1 フレームずつ進めながら見せる。
 * hisato:「設定の有無で、バトル中自機を動かせるようにして。」
 * - 動かせるのは自分のマシン（A）の移動だけ。攻撃・防御は作戦チップのまま
 * - 手を離している間は、作戦どおりに動く（動かしたいときだけ動かせる。設定は最初から入）。
 *   なぞりで押したまま動かさなければ、その場で止まる
 *   hisato:「デフォルトは操作できるようにしておこう。自分で動かすの作り込みもして。」
 *   → 2026-12-08 の決定（ADR-210、核は「作戦を組んで勝つ」）で、既定は切・1試合終えると開く補助操作になった。
 * - 動かした向きは 1/100 刻みの整数にして記録の入力（input.hand）に残す。同じ並びから同じ試合を計算し直せる
 *   （オンラインでは、サーバーがこの並びごと計算し直して確かめる）
 * - 途中でやめたら、残りは作戦どおりに動いた物として最後まで計算して結果にする
 *   （試合券は使った順に送るので、結果のない試合を作らない）
 */
import type { BattleEvent, Build, StageKey } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import {
  ENGINE_VERSION,
  battleResult,
  createBattle,
  stepBattle,
  type Battle,
  type BattleResult,
  type Hand,
} from '@toybot/engine';
import { createRecord, type BattleRecord } from '@toybot/record';
import type { SideStats } from './result';
import { shotCounts } from './review';

/** エンジンの 1 フレーム（1/30 秒） */
const FPS = 30;
/** 1 回の描画で進める上限（タブを離れて戻ったときに、一気に進めない）。早送りの倍率を掛ける */
const MAX_STEPS = 3;
/** 「その場で止まる」の印（ごく小さい向き。並びの (0, 0) は「手を離している」に使うので、それと分ける） */
const STOP = 1;

export interface MatchInput {
  a: Build;
  b: Build;
  stage: StageKey;
  seed: number;
  /** チーム戦（2 対 2、ADR-196）: 相棒の構成（[A の相棒, B の相棒]）。あれば 4 台で戦う */
  mates?: [Build, Build];
}

/** 計算の結果から、記録と左右の成績を作る（作戦どおりの試合・手で動かした試合で同じ）。チーム戦の成績は、チームの合計 */
export function recordOf(
  r: BattleResult,
  m: MatchInput,
  hand?: number[],
): { rec: BattleRecord; stats: [SideStats, SideStats]; maxHp: number[] } {
  const { a, b, stage, seed, mates } = m;
  const rec = createRecord(
    { engineVersion: ENGINE_VERSION, a, b, stage, seed, ...(hand ? { hand } : {}), ...(mates ? { mates } : {}) },
    { win: r.win, t: r.t, ko: r.ko },
    { frames: r.F, events: r.E },
  );
  const reads = [0, 0];
  for (const e of r.E as (BattleEvent & { read?: boolean })[]) if (e.read && e.from >= 0) reads[e.from & 1]++;
  const stats = [0, 1].map((k) => {
    const ms = r.M.filter((x) => (x.i & 1) === k),
      sum = (get: (x: (typeof ms)[number]) => number) => ms.reduce((n, x) => n + get(x), 0);
    // hits には着地や設置物のダメージも含まれる。命中率は当たり・外れを記録した攻撃だけで集計する。
    const counts = ms.map((m) => shotCounts(m.stop));
    return {
      dealt: sum((x) => x.dealt),
      hits: counts.reduce((n, c) => n + c.hits, 0),
      shots: counts.reduce((n, c) => n + c.shots, 0),
      chain: Math.max(...ms.map((x) => x.maxChain ?? 0)),
      reads: reads[k],
      // 止められた内訳（ADR-237）は 1 対 1 の振り返りだけで使う
      ...(ms.length === 1 && ms[0].stop ? { stop: ms[0].stop } : {}),
    };
  }) as [SideStats, SideStats];
  return { rec, stats, maxHp: r.M.map((x) => x.s.hp) };
}

export class LiveBattle {
  private b: Battle;
  /** 動かした向きの並び（フレームごとに x, y。1/100 刻みの整数） */
  readonly hand: number[] = [];
  /** 次のフレームまでの進み（0〜1） */
  private acc = 0;
  /** いちばん新しいフレームを、手で動かしたか（下の帯の一言の切り替えに使う） */
  driving = false;

  constructor(private m: MatchInput) {
    this.b = createBattle(GAME_DATA, m.a, m.b, m.stage, m.seed, true, m.mates);
    // 最初のフレームは入力なしで作る（描画は、少なくとも 1 フレームの記録が要る）
    this.step(null);
  }

  /** 1 フレーム進める。hand = 動かす向き（null = 手を離している → 作戦どおりに動く） */
  private step(hand: Hand | null): void {
    this.driving = !!hand;
    if (!hand) {
      this.hand.push(0, 0);
      stepBattle(this.b);
      return;
    }
    // 長さを 1 以下にそろえてから、1/100 刻みの整数に丸める（丸めた値で計算し、同じ値を記録に残す）
    const n = Math.max(1, Math.hypot(hand[0], hand[1]));
    let x = Math.round((hand[0] / n) * 100);
    const y = Math.round((hand[1] / n) * 100);
    // 押したまま動かしていない = その場で止まる（(0, 0) は「手を離している」なので、止まる印に替える）
    if (!x && !y) x = STOP;
    this.hand.push(x, y);
    stepBattle(this.b, [[x / 100, y / 100]]);
  }

  get over(): boolean {
    return this.b.over;
  }
  /** 今のマシンの耐久の上限（画面の耐久の札に使う） */
  get maxHp(): number[] {
    return this.b.ctx.M.map((x) => x.s.hp);
  }
  /** 見せる位置（記録のフレーム番号。いちばん新しい 2 フレームの間をなめらかにつなぐ） */
  get pos(): number {
    return Math.max(0, this.b.ctx.F.length - 2 + (this.b.over ? 1 : Math.min(1, this.acc)));
  }

  /** dt 秒ぶん進める（speed = 早送りの倍率）。フレームが増えたら true（描画の索引を作り直す合図） */
  advance(dt: number, hand: Hand | null, speed = 1): boolean {
    if (this.b.over) return false;
    this.acc = Math.min(MAX_STEPS * speed, this.acc + dt * FPS * speed);
    let stepped = false;
    while (this.acc >= 1 && !this.b.over) {
      this.acc -= 1;
      this.step(hand);
      stepped = true;
    }
    return stepped;
  }

  /** 途中でやめる: 残りは作戦どおりに動いた物として、最後まで計算する */
  finish(): void {
    while (stepBattle(this.b));
  }

  /** 進めている途中の記録（フレームと出来事は、計算が進むと増えていく） */
  result(): { r: BattleResult; rec: BattleRecord; stats: [SideStats, SideStats] } {
    const r = battleResult(this.b);
    return { r, ...recordOf(r, this.m, this.hand) };
  }
}
