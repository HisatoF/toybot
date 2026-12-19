/**
 * デザインの見本ページの「ガレージの塗りのタブ」。本番と同じ paintPanel を、見本の持ち物（買う品・交換する品・
 * 限定の品の手に入れた物とまだの物）で描く。札を直せばここも同じに変わる。
 */
import { DEFAULT_BUILD, SHOP } from '@toybot/data';
import type { LookState } from '@toybot/economy';
import type { Build } from '@toybot/types';
import { paintPanel } from './garage-paint';
import type { LookAccess } from './shop-access';
import { $ } from './dom';

/** 見本の持ち物: 限定の品は銀ぴか・勲章だけ手に入れていて、ほかはまだ（錠前） */
const OWNED = ['col.silver', 'em.medal', 'em.paw'];
const looks: LookAccess = {
  state: (k): LookState => {
    const it = SHOP.looks?.[k];
    if (!it) return 'free';
    if (OWNED.includes(k)) return 'owned';
    if (it.rank !== undefined) return 'rank';
    if (it.reward !== undefined || it.title !== undefined) return 'earn';
    return it.points !== undefined ? 'points' : 'coins';
  },
  price: (k) => SHOP.looks?.[k]?.points ?? SHOP.looks?.[k]?.price ?? SHOP.looks?.[k]?.rank ?? 0,
  money: () => 350,
  points: () => 160,
  buy: () => false,
};

let b: Build = { ...DEFAULT_BUILD, paint: { c1: '#D8DCE2', c2: '#D9473B', pat: 'stripe', em: 'medal' } };
function draw(): void {
  $('dsPaint').replaceChildren(
    ...paintPanel(
      b,
      (patch) => {
        b = { ...b, ...patch };
        draw();
      },
      looks,
    ),
  );
}
draw();
