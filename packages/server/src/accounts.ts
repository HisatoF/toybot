// 手元用のログイン。本番では Steam の認証に置き換える（ADR-092）。名前を送るとトークンを返すだけ
import { SHOP } from '@toybot/data';
import { START, startWallet, type SoloState } from '@toybot/economy';
import type { Account, Store } from './store';

/** 新しいアカウントの財布と進み（一人遊びの最初と同じ） */
export const startSave = (): SoloState => ({ wallet: startWallet(SHOP, []), progress: START });

/** コインを増減する（予想・払い戻し・報酬）。足りなければ false */
export function addCoins(store: Store, id: string, n: number): boolean {
  const a = store.accountById(id);
  if (!a || a.save.wallet.money + n < 0) return false;
  store.setSave(id, { ...a.save, wallet: { ...a.save.wallet, money: a.save.wallet.money + n } });
  return true;
}

/** 予想ポイントを足す（ADR-222） */
export function addPoints(store: Store, id: string, n: number): void {
  const a = store.accountById(id);
  if (!a || n <= 0) return;
  store.setSave(id, { ...a.save, wallet: { ...a.save.wallet, points: (a.save.wallet.points ?? 0) + n } });
}

export function devLogin(store: Store, name: string, makeToken: () => string): { token: string; account: Account } {
  const clean = name.trim().slice(0, 24);
  if (!clean) throw new ServerError(400, '名前が空');
  const token = makeToken();
  return { token, account: store.createAccount(clean, token, startSave()) };
}

export class ServerError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
