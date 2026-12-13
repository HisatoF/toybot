/**
 * チーム戦の狙いの札（Build.aims、ADR-201）: フレームの頭で、場にいるマシンそれぞれの狙う相手を決める。
 * 札は上から順に見て、最初に条件が成り立った札の狙い方を使う。札が無い・どれも成り立たないときは近い敵（ADR-196 のまま）。
 * 条件は作戦チップと同じ物（chips.ts の cond）。相手を読む条件は、今の狙う相手について見る
 */
import type { AimKey } from '@toybot/types';
import { cond } from './chips';
import type { Machine } from './state';
import { foe, retarget } from './team';
import type { World } from './world';

function aimOf(ctx: World, me: Machine): AimKey {
  const list = me.b.aims;
  if (!list?.length) return 'near';
  const en = foe(ctx, me.i),
    d = Math.hypot(en.x - me.x, en.y - me.y);
  for (const c of list) if (cond(ctx, c.if, me, en, d)) return c.to;
  return 'near';
}

export function pickTargets(ctx: World): void {
  for (const me of ctx.M) {
    if (me.hp <= 0) continue;
    const before = me.tg;
    retarget(ctx, me, aimOf(ctx, me));
    if (me.tg !== before) {
      // 相手が替わったら、以前の相手との距離・耐久差の遊び幅と射程外の時間を引き継がない。
      me.farSince = undefined;
      me.farOn = me.nearOn = me.aheadOn = me.behindOn = false;
    }
  }
}
