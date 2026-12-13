import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD } from '@toybot/data';
import type { ItemState } from '@toybot/economy';
import { PartPicker } from './picker';
import type { ShopAccess } from './shop-access';

function shelf(state: ItemState) {
  const buy = vi.fn(),
    set = vi.fn();
  const shop: Partial<ShopAccess> = { state: () => state, buy };
  const picker = new PartPicker({
    build: DEFAULT_BUILD,
    shop: shop as ShopAccess,
    set,
    render: vi.fn(),
    preview: vi.fn(),
  });
  picker.shopMode = true;
  picker.slot = 'device';
  picker.openDetail('device.mine');
  return { picker, buy, set };
}

describe('試合後の案内から店で見る', () => {
  it('装置を見た後も主武器の棚で指定の品を開く。購入・装備はしない', () => {
    const { picker, buy, set } = shelf('buy');
    const open = vi.spyOn(picker, 'openDetail');
    picker.openShopItem('main.rifle');
    expect(picker.slot).toBe('main');
    expect(open).toHaveBeenCalledWith('main.rifle');
    expect(picker.closeDetail()).toBe(true);
    expect(buy).not.toHaveBeenCalled();
    expect(set).not.toHaveBeenCalled();
  });

  it.each(['owned', 'locked', 'reward'] as const)('今は並んでいない品（%s）なら前の札を閉じて棚だけを開く', (state) => {
    const { picker } = shelf(state);
    picker.openShopItem('sub.bomb');
    expect(picker.slot).toBe('sub');
    expect(picker.closeDetail()).toBe(false);
  });
});
