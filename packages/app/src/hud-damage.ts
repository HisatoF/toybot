/** 数字・合図の置き場所はその時点の記録と札だけで決める。DOM の文字幅を毎回測らない。 */
import { fitRow, inside, type Area } from './hud-layout';

function labelWidth(text: string, size: number): number {
  // 見出しがいちばん大きく弾む時の倍率を含め、半角と全角の幅を見積もる。
  let units = 0;
  for (const ch of text) units += ch.charCodeAt(0) < 128 ? 0.68 : 1;
  return Math.ceil(units * size * 0.65) + 4;
}

export class DamageLabels {
  private positions: Area[] = [];
  private occupied: Area[] = [];
  private used = 0;
  private height = Infinity;

  begin(occupied: Area[] = [], height = Infinity): void {
    this.occupied = occupied;
    this.height = height;
    this.used = 0;
  }

  place(x: number, y: number, text: string, size: number, screen: number, shield = false): { x: number; y: number } {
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
    const slot = (this.positions[this.used++] ??= { l: 0, r: 0, t: 0, b: 0 });
    slot.l = left - hw;
    slot.r = left + hw;
    slot.t = bottom - h;
    slot.b = bottom;
    this.occupied.push(slot);
    return { x: left, y: bottom };
  }
}
