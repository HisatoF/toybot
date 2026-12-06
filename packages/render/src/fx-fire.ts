/**
 * 燃える地面（ADR-208）の炎。範囲の縁の輪と焦げた床は props.ts、ここは炎・床の照り返し・立ちのぼる火の粉。
 * 記録のフレーム（fr: [x, y, 陣営, 残り秒数, 半径]）と再生の時刻だけから決める（状態を持たないので、巻き戻しても同じ絵）。
 * 炎は橙（どちらの陣営の火かは、縁の輪の色で見分ける）。消える前の 0.5 秒で小さくなる
 */
import { hash01 } from './fx';
import type { FxScene } from './fx-event';
import { fxMotion } from './motion';

const FLAME = '#FF8A3D',
  CORE = '#FFD06A';

export function fireFx(S: FxScene): void {
  const X = S.fx;
  for (const q of (S.frames[S.i].fr ?? []) as number[][]) {
    const [x, y, , life, rad] = q,
      k = Math.min(1, life / 0.5),
      seed = x * 0.37 + y * 0.11;
    // 外の低い炎と、真ん中の明るい炎（範囲の縁の輪と、中にいるマシンが隠れない濃さにする）
    X.aura('flame', x, y, 0.8, rad * 0.56, rad * 0.5 * k, FLAME, 0.5 * k, S.t, seed);
    X.aura('flame', x, y, 0.8, rad * 0.26, rad * 0.42 * k, CORE, 0.4 * k, S.t * 1.3, seed + 3);
    X.glow(x, y, 1.4, rad * 2.6, FLAME, 0.22 * k, true);
    X.flare(x, y, 22, FLAME, 0.25 * k);
    if (fxMotion.calm) continue;
    // 火の粉: 範囲の中のあちこちから、順に立ちのぼる
    for (let j = 0; j < 5; j++) {
      const turn = S.t * 1.1 + j / 5 + hash01(seed + j),
        n = Math.floor(turn),
        an = hash01(seed + j * 7.1 + n * 3.3) * 6.28,
        d = rad * 0.75 * Math.sqrt(hash01(seed + j * 2.9 + n * 5.7));
      X.puff(x + Math.cos(an) * d, y + Math.sin(an) * d, 5, 3.4 * k, turn - n, seed + j + n, '#FFB061', 30);
    }
  }
}
