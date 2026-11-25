/**
 * 癖パーツの出来事の演出（PR #12 で増えた: 瞬間移動・入れ替え・ハッキング・ばね床・おとり人形）。
 * fx-director.ts から呼ぶ。ほかの演出と同じく、出来事と経過フレームだけから描く（状態を持たない）。
 */
import * as THREE from 'three';
import type { Effects } from './fx';
import { hash01 } from './fx';
import { GLOW } from './look';
import type { FxEvent } from './fx-event';

/** 色は render/vehicle.ts の癖パーツの色に合わせる */
const BLINK = '#8FD3E8';
const SWAP = '#7FE0B0';
const HACK = '#9CFF6B';
const tmp = new THREE.Vector3();

/** 2点を結ぶ光の筋（瞬間移動・入れ替えの軌跡） */
function link(X: Effects, sx: number, sy: number, tx: number, ty: number, a: number, col: string): void {
  if (a >= 1) return;
  const ang = Math.atan2(ty - sy, tx - sx),
    L = Math.hypot(tx - sx, ty - sy);
  // 先端は行き先。時間とともに元の側から縮んで消える
  X.streak(tx, ty, 14, ang, L * (1 - a), 3.2 * (1 - a), col);
}

/**
 * 癖パーツの出来事なら演出を積んで true を返す（ほかの出来事は fx-director がそのまま描く）。
 * bump は画面の揺れ。
 */
export function quirkFx(X: Effects, e: FxEvent, ago: number, seed: number, bump: (v: number) => void): boolean {
  if (e.blink) {
    // 瞬間移動: 元の場所で光が縮んで消え、行き先で輪が広がる
    X.ring(e.sx, e.sy, 40 * (1 - Math.min(1, ago / 8)) + 4, ago / 8, BLINK, 2);
    X.ring(e.tx, e.ty, 46, ago / 10, BLINK, 2);
    link(X, e.sx, e.sy, e.tx, e.ty, ago / 5, BLINK);
    if (ago < 6) X.streak(e.tx, e.ty, 0, 0, 60 * (1 - ago / 6), 5 * (1 - ago / 6), BLINK, true);
    X.sparkBurst(e.tx, e.ty, 14, 0, 0, ago / 10, seed, 8, BLINK);
    return true;
  }
  if (e.swap) {
    // 入れ替え: 2台の場所に輪が立ち、間を光が行き来する
    X.ring(e.sx, e.sy, 50, ago / 12, SWAP, 2);
    X.ring(e.tx, e.ty, 50, ago / 12, SWAP, 2);
    link(X, e.sx, e.sy, e.tx, e.ty, ago / 7, SWAP);
    for (const [x, y] of [
      [e.sx, e.sy],
      [e.tx, e.ty],
    ]) {
      tmp.set(x - 300, 16, y - 300);
      X.flash(tmp, 14, ago / 6, '#FFFFFF');
    }
    bump(0.35 * Math.max(0, 1 - ago / 8));
    return true;
  }
  if (e.hack) {
    // ハッキング: 緑の輪と、細かい光の欠片が上へちらつく
    X.ring(e.tx, e.ty, 42, ago / 12, HACK, 1.6);
    for (let k = 0; k < 5; k++) {
      const a = (ago - k * 1.5) / 6;
      if (a < 0 || a >= 1) continue;
      const an = hash01(seed + k) * 6.28,
        d = 10 + hash01(seed + k * 3) * 18;
      X.streak(e.tx + Math.cos(an) * d, e.ty + Math.sin(an) * d, 0, 0, 30 * (1 - a), 3 * (1 - a), HACK, true);
    }
    return true;
  }
  if (e.boom && e.kind === 'spring') {
    // ばね床: 火は出さず、黄色の輪と上へ跳ね上げる光
    X.ring(e.tx, e.ty, 44, ago / 10, GLOW, 2);
    if (ago < 8) X.streak(e.tx, e.ty, 0, 0, 80 * (1 - ago / 8), 7 * (1 - ago / 8), GLOW, true);
    X.puff(e.tx, e.ty, 3, 8, ago / 12, seed, '#EDE3CF', 10);
    bump(0.3 * Math.max(0, 1 - ago / 6));
    return true;
  }
  if (e.boom && e.kind === 'decoy') {
    // おとり人形が割れた: 白い煙と紙吹雪
    X.puff(e.tx, e.ty, 8, 10, ago / 14, seed, '#F3F1EA', 14);
    X.debris(e.tx, e.ty, 10, ago / 24, seed, 6, ['#F3F1EA', GLOW, '#F2A7C3'], 1.6, 0.7);
    X.ring(e.tx, e.ty, 26, ago / 8, '#FFFFFF', 1.4);
    return true;
  }
  return false;
}
