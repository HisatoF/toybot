/** 出現時に左右の位置を決める。あとから札や先発の数字が重なったときだけ縦に避ける。 */
import type { BattleEvent } from '@toybot/types';
import { fitRow, inside, type Area } from './hud-layout';

function labelWidth(text: string, size: number): number {
  // 見出しがいちばん大きく弾む時の倍率を含め、半角と全角の幅を見積もる。
  let units = 0;
  for (const ch of text) units += ch.charCodeAt(0) < 128 ? 0.68 : 1;
  return Math.ceil(units * size * 0.65) + 4;
}

export class DamageLabels {
  // 表示用の行は毎コマ作り直すため、試合記録の同じ出来事を鍵にする。
  private offsets = new WeakMap<BattleEvent, { dx: number; dy: number; hw: number; h: number }>();
  private width = 0;
  private positions: Area[] = [];
  private occupied: Area[] = [];
  private bodies: readonly Area[] = [];
  private used = 0;
  private height = Infinity;

  reset(): void {
    this.offsets = new WeakMap();
  }

  begin(occupied: Area[] = [], height = Infinity, bodies: readonly Area[] = []): void {
    if (this.height !== height) this.reset();
    this.occupied = occupied;
    this.bodies = bodies;
    this.height = height;
    this.used = 0;
  }

  place(x: number, y: number, text: string, size: number, screen: number, shield = false, event?: BattleEvent) {
    if (this.width !== screen) {
      this.width = screen;
      this.reset();
    }
    const saved = event && this.offsets.get(event);
    if (saved) {
      const left = inside(x + saved.dx, saved.hw, screen);
      let bottom = inside(y + saved.dy - saved.h / 2, saved.h / 2, this.height) + saved.h / 2;
      // 動く車体は初回だけ避ける。保存したずれを書き換えず、巻き戻しても同じ位置に戻す。
      for (const box of this.occupied) {
        if (left + saved.hw <= box.l || left - saved.hw >= box.r || bottom <= box.t || bottom - saved.h >= box.b)
          continue;
        if (this.bodies.includes(box)) continue;
        bottom = fitRow(left, bottom, saved.hw, saved.h, this.height, this.occupied, this.bodies);
        break;
      }
      return this.reserve(left, bottom, saved.hw, saved.h);
    }
    const hw = labelWidth(text, size) + (shield ? Math.ceil((size + 3) * 0.65) : 0),
      h = Math.ceil(size * 1.63);
    // 同じ場所の連続命中は左右に振る。長い合図は縦に避け、別の台の上まで飛ばさない。
    let left = inside(x, hw, screen),
      bottom = fitRow(left, y, hw, h, this.height, this.occupied);
    const step = Math.max(48, hw * 2 + 6);
    if (step <= 100)
      for (const i of [-1, 1, -2, 2]) {
        if (bottom === y) break;
        const candidate = inside(x + step * i, hw, screen);
        const next = fitRow(candidate, y, hw, h, this.height, this.occupied);
        if (Math.abs(next - y) < Math.abs(bottom - y)) {
          left = candidate;
          bottom = next;
        }
      }
    if (event) this.offsets.set(event, { dx: left - x, dy: bottom - y, hw, h });
    return this.reserve(left, bottom, hw, h);
  }

  /** 先に出た数字の現在位置は、新しく出る数字が避ける。 */
  private reserve(left: number, bottom: number, hw: number, h: number) {
    const slot = (this.positions[this.used++] ??= { l: 0, r: 0, t: 0, b: 0 });
    slot.l = left - hw;
    slot.r = left + hw;
    slot.t = bottom - h;
    slot.b = bottom;
    this.occupied.push(slot);
    return { x: left, y: bottom };
  }
}
