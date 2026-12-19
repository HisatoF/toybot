// 自分の攻撃が止められた内訳を数える（試合の振り返り「なぜ通らなかったか」、ADR-237）。
// 数えるだけで、対戦の結果（乱数・状態）には触れない。指紋（一致テスト）に入らないよう、tally とは別の stop に持つ
import type { StopIdle, StopShot, StopTally } from '@toybot/types';
import type { Machine, Shot } from './state';

const tallyOf = (m: Machine): StopTally => (m.stop ??= { shot: {}, cut: { guard: 0, armor: 0 }, idle: {} });

/** 撃った物 1 つの行方を数える */
export function stopShot(m: Machine, why: StopShot): void {
  const s = tallyOf(m).shot;
  s[why] = (s[why] ?? 0) + 1;
}

/**
 * 飛んだ弾 1 つの行方を数える（はね返された弾は、はね返した側の物なので数えない。回避でかわされた弾が届かずに消えたら「回避」）。
 * 突き抜ける針（ADR-282）は、最初に当たった時に「当たり」と数え、そのあとの行方は数えない
 */
export function stopBullet(m: Machine, p: Shot, why: StopShot): void {
  if (p.kind === 'reflect' || p.hitOn?.length) return;
  stopShot(m, why === 'range' && p.dodged ? 'dodge' : why);
}

/** 当たったのに減らされた傷 */
export function stopCut(m: Machine, guard: number, armor: number): void {
  const c = tallyOf(m).cut;
  c.guard += guard;
  c.armor += armor;
}

/** 主武器が撃てる状態なのに撃てなかった時間 */
export function stopIdle(m: Machine, why: StopIdle, dt: number): void {
  const s = tallyOf(m).idle;
  s[why] = (s[why] ?? 0) + dt;
}
