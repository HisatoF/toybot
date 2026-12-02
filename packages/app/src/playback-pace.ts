/**
 * 再生の間（ま）: 大きな当たりの一瞬の止まりと、見せ場のスロー（ADR-175）。試合の計算は変えない（見せ方だけ）。
 * - 止まり: 読み勝ち・締めは STOP_BIG、30 以上の当たりは STOP_HIT 秒だけ止める（当たりの重さ）
 * - 見せ場のスロー: 読み勝ち・撃ち返し・締め・大きな一撃（BIG_HIT 以上）のあと、見える秒数で MOMENT_SEC だけ MOMENT_RATE の速さ。
 *   続けて起きてもだれないよう、一度スローにしたら MOMENT_GAP 秒は次を入れない
 * hisato:「動きの緩急がもっとあるといいのかもね」→ 決定カードで「動き＋見せ方」
 */
import { BIG_HIT } from '@toybot/render';
import type { BattleEvent } from '@toybot/types';

const STOP_HIT = 0.07;
const STOP_BIG = 0.13;
const MOMENT_SEC = 0.35;
const MOMENT_RATE = 0.4;
const MOMENT_GAP = 2;

type Ev = BattleEvent & { read?: boolean; finish?: boolean; counter?: boolean; hit?: boolean; dmg?: number };

export class PlaybackPace {
  /** 止まりの残り（秒） */
  stop = 0;
  private moment = 0;
  private gap = 0;

  reset(): void {
    this.stop = this.moment = this.gap = 0;
  }

  /** 新しく進んだフレームの出来事を見て、止まりとスローを入れる */
  feed(events: Iterable<{ e: BattleEvent }>): void {
    for (const { e } of events) {
      const x = e as Ev;
      if (x.read || x.finish) this.stop = Math.max(this.stop, STOP_BIG);
      else if ((x.dmg ?? 0) >= 30) this.stop = Math.max(this.stop, STOP_HIT);
      const big = x.read || x.finish || x.counter || (!!x.hit && (x.dmg ?? 0) >= BIG_HIT);
      if (big && this.gap <= 0) {
        this.moment = MOMENT_SEC;
        this.gap = MOMENT_GAP;
      }
    }
  }

  /** dt 秒ぶん進め、この間の再生の速さの倍率（スロー中は MOMENT_RATE、ふだんは 1）を返す */
  rate(dt: number): number {
    if (this.gap > 0) this.gap -= dt;
    if (this.moment <= 0) return 1;
    this.moment -= dt;
    return MOMENT_RATE;
  }
}
