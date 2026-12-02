// 山場と逆転の試し（rules.swing）: 白い傷・切り札
import { hurt } from './combat';
import { losOK } from './queries';
import type { World } from './world';

export function tickSwing(ctx: World): void {
  const SW = ctx.swing!,
    dt = ctx.dt;
  for (const me of ctx.M) {
    const en = ctx.M[1 - me.i];
    if (me.hp <= 0) continue;
    if (SW.white && me.white && ctx.t - (me.hurtT ?? -99) >= SW.white.delay) {
      const back = Math.min(me.white, SW.white.rate * me.s.hp * dt);
      me.hp = Math.min(me.s.hp, me.hp + back);
      me.white -= back;
    }
    if (SW.trump) {
      const T = SW.trump,
        d = Math.hypot(en.x - me.x, en.y - me.y);
      if ((me.trumpT ?? 0) > 0) {
        me.trumpT! -= dt;
        // 浮かされる等で溜めが切れたら、切り札は不発（使った扱いのまま）
        if (me.windT <= 0 && me.trumpT! > dt) me.trumpT = 0;
        else if (me.trumpT! <= 0) {
          me.trumpRes =
            en.dodgeT > 0 || en.evDodge >= me.windStart ? 'dodge' : en.guard ? 'guard' : en.airT > 0 ? 'air' : 'hit';
          if (me.trumpRes === 'dodge') en.reads++;
          else if (!(en.airT > 0)) hurt(ctx, me, en, T.dmg * en.s.hp, 'trump', 0, true);
        }
      } else if (
        !me.trumpUsed &&
        ctx.t >= T.at &&
        me.windT <= 0 &&
        !(me.dodgeT > 0 || me.lungeT > 0 || me.airT > 0) &&
        d <= T.range &&
        losOK(ctx, me, en)
      ) {
        me.trumpUsed = true;
        me.trumpT = T.wind;
        me.windT = T.wind;
        me.windAct = 'trump';
        me.windStart = ctx.t;
      }
    }
  }
}
