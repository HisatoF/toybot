// 手元用のログイン。本番では Steam の認証に置き換える（ADR-092）。名前を送るとトークンを返すだけ
import type { Account, Store } from './store';

/** 最初に渡すオンライン用のコイン（仮の値。コインの持ち方は決定待ち） */
export const START_COINS = 1000;

export function devLogin(store: Store, name: string, makeToken: () => string): { token: string; account: Account } {
  const clean = name.trim().slice(0, 24);
  if (!clean) throw new ServerError(400, '名前が空');
  const token = makeToken();
  return { token, account: store.createAccount(clean, token, START_COINS) };
}

export class ServerError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}
