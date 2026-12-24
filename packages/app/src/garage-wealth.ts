/** ガレージ・店の見出しの右: コインの数と、ガレージから店への入口。 */
import type { ShopAccess } from './shop-access';
import { newCount } from './shop-screen';
import { navIcon } from './nav';
import { t } from './i18n';
import { h } from './dom';

export class GarageWealth {
  readonly el = document.getElementById('gmoney')!;
  readonly shopBtn = h('button', 'sback gshop');
  /** 前に出したコインの数（増減を見せるため） */
  private shown: number | null = null;

  constructor(
    private shop: ShopAccess,
    openShop: () => void,
  ) {
    this.shopBtn.type = 'button';
    this.shopBtn.onclick = openShop;
  }

  render(toShop: boolean): void {
    this.shopBtn.hidden = !toShop;
    this.shopBtn.innerHTML = navIcon('shop', 20);
    this.shopBtn.append(h('span', '', t('navShop')));
    const fresh = newCount(this.shop);
    if (fresh) this.shopBtn.append(h('span', 'n', `NEW ${fresh}`));
    this.money();
  }

  /** コイン: 増えたり減ったりしたら、その差をふわっと出す */
  private money(): void {
    const { el } = this;
    const m = this.shop.money();
    const prev = this.shown;
    this.shown = m;
    el.replaceChildren(h('i', 'coin'), h('span', '', `${m}`), h('small', '', t('coins')));
    el.title = `${m} ${t('coins')}`;
    // オンラインで、まだサーバーが確かめていない分（ADR-126）
    const p = this.shop.pending();
    if (p) {
      el.append(h('span', 'pending', `${t('pending')} ${p > 0 ? '+' : ''}${p}`));
      el.title += ` (${t('pending')} ${p})`;
    }
    if (prev !== null && prev !== m) {
      const d = h('em', m > prev ? 'gain' : 'spend', `${m > prev ? '+' : ''}${m - prev}`);
      el.append(d);
      el.classList.remove('bump');
      void el.offsetWidth;
      el.classList.add('bump');
      setTimeout(() => d.remove(), 1400);
    }
  }
}
