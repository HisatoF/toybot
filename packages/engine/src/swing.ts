// 山場と逆転の試し（rules.swing）。読み勝ちの崩し・終盤の場の縮み・白い傷の戻り
import { clamp } from './geometry';
import type { World } from './world';

export function tickSwing(ctx: World): void {
  const SW = ctx.swing!;
  for (const me of ctx.M) {
    const en = ctx.M[1 - me.i];
    // 読み勝ちした瞬間（tickSpecials が evRead を今の時刻にした）に、相手を崩す
    if (SW.brk && me.evRead === ctx.t) {
      en.stagT = SW.brk.t;
      en.guard = false;
      en.windT = 0;
      en.windAct = null;
    }
    if (SW.white && me.white && me.hp > 0 && ctx.t - (me.hurtT ?? -99) >= SW.white.delay) {
      const back = Math.min(me.white, SW.white.rate * me.s.hp * ctx.dt);
      me.hp = Math.min(me.s.hp, me.hp + back);
      me.white -= back;
    }
    if (SW.late && ctx.t >= SW.late.t) {
      const k = Math.min(1, (ctx.t - SW.late.t) / SW.late.ramp),
        lo = SW.late.inset * k + me.s.r;
      me.x = clamp(me.x, lo, 600 - lo);
      me.y = clamp(me.y, lo, 600 - lo);
    }
  }
}
