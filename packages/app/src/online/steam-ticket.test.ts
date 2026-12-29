// preload.cjs は券を toybotHost.steam.webTicket に出す。その形から読めることを確かめる
import { describe, expect, it } from 'vitest';
import { steamTicket } from './online';

describe('Steam の券の取り出し（ADR-092）', () => {
  it('preload と同じ形（steam.webTicket）から券を読む', async () => {
    expect(await steamTicket({ steam: { webTicket: async () => 'abcd' } })).toBe('abcd');
  });
  it('Steam がない・取れない・失敗したときは null（仮ログインに回る）', async () => {
    expect(await steamTicket(undefined)).toBeNull();
    expect(await steamTicket({ steam: { webTicket: async () => null } })).toBeNull();
    expect(
      await steamTicket({
        steam: {
          webTicket: async () => {
            throw new Error('x');
          },
        },
      }),
    ).toBeNull();
  });
});
