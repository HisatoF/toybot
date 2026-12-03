/**
 * 撃ち返し（ADR-174）。読み勝った瞬間に次を起こす。無しなら何も起きない。
 * - reset: 読み勝った側の主武器・副武器・踏み込みの再使用待ちを 0 に戻す（すぐ撃ち返せる）
 * - stagger: 読まれた側は、この秒数だけ武器を撃てない（溜めた攻撃を外した隙）
 * 条件「自分が読み勝った直後」（jread）は、規則の有無にかかわらず justWindow 秒のあいだ成り立つ。
 */
export interface CounterRule {
  reset?: boolean;
  stagger?: number;
}
