/**
 * 観戦中の応援（改善点 #1: 完全オートの眺める時間に、移動以外の関与を足す）。
 * - 応援は見せ方だけの入力。試合の計算・記録・結果は一切変えない（playback-pace.ts と同じ約束。
 *   sim.ts の手動移動と違い、記録の input にも残さない＝同じ記録は同じ試合のまま）
 * - 押すたびに「盛り上がり」が溜まり、間を空けずに押すとコンボになる。放っておくと少しずつ冷める
 * - 山場（moments.ts の先制・逆転・追い上げ・あとわずか）が出ている間の応援は「合った応援」として
 *   盛り上がりが大きく溜まる。眺める側が山場に合わせて参加でき、山場の札も目立つようになる
 * - 盛り上がりの段（level）が上がるたびに、押した側へ合図を返す（画面はボタンの脈打ちと文言に使う）
 */
import type { MomentKind } from './moments';

/** 応援1回で溜まる盛り上がり（通常 / 山場に合ったとき） */
const GAIN = 10;
const GAIN_SYNCED = 22;
/** 盛り上がりの上限と、1秒あたりの冷め方 */
const MAX_HYPE = 100;
const DECAY = 7;
/** コンボが続く間隔（秒）。これより空けるとコンボは 1 から */
const COMBO_WINDOW = 1.2;
/** 段が 1 つ上がる盛り上がりの幅 */
const LEVEL_STEP = 25;

export interface CheerResult {
  /** 山場に合った応援だったか */
  synced: boolean;
  /** この応援で段が上がったか */
  leveledUp: boolean;
}

export class CheerMeter {
  /** 盛り上がり 0〜100 */
  hype = 0;
  /** 続けて押した回数 */
  combo = 0;
  /** 応援した合計と、山場に合った回数 */
  total = 0;
  syncedCount = 0;
  private sincePress = Infinity;

  reset(): void {
    this.hype = this.combo = this.total = this.syncedCount = 0;
    this.sincePress = Infinity;
  }

  /** 盛り上がりの段 0〜4 */
  get level(): number {
    return Math.min(4, Math.floor(this.hype / LEVEL_STEP));
  }

  /**
   * 応援を1回受ける。moment = いま出ている山場の種類（なければ null）。
   * 山場が出ている間の応援は synced になり、盛り上がりが大きく溜まる
   */
  press(moment: MomentKind | null): CheerResult {
    const before = this.level;
    const synced = moment !== null;
    this.combo = this.sincePress <= COMBO_WINDOW ? this.combo + 1 : 1;
    this.sincePress = 0;
    this.total++;
    if (synced) this.syncedCount++;
    this.hype = Math.min(MAX_HYPE, this.hype + (synced ? GAIN_SYNCED : GAIN));
    return { synced, leveledUp: this.level > before };
  }

  /** dt 秒ぶん冷ます。コンボの猶予もこの時間で数える */
  tick(dt: number): void {
    this.sincePress += dt;
    if (this.sincePress > COMBO_WINDOW) this.combo = 0;
    this.hype = Math.max(0, this.hype - DECAY * dt);
  }
}
