import { afterEach, expect, it, vi } from 'vitest';
import { Online } from './online';

const prod = 'https://toybot-api.tokotoko.uk';
const dev = 'http://127.0.0.1:8787';

function setup(owner: boolean, ticket: string | null = null) {
  const storage = new Map<string, string>();
  vi.stubGlobal('localStorage', {
    getItem: (k: string) => storage.get(k),
    setItem: (k: string, v: string) => storage.set(k, v),
  });
  const webTicket = vi.fn(async () => ticket);
  vi.stubGlobal('toybotHost', { ownerAvailable: () => owner, steam: { webTicket } });
  const requests: [string, string | null][] = [];
  vi.stubGlobal('fetch', async (url: string, options: RequestInit) => {
    requests.push([url, new Headers(options.headers).get('authorization')]);
    if (url.endsWith('/me')) return Response.json({ account: { save: { wallet: { money: 200 } } } });
    if (url.endsWith('/tickets')) return Response.json([{ id: 'one' }]);
    return Response.json({ token: 'local-token' });
  });
  return { storage, requests, webTicket };
}

afterEach(() => vi.unstubAllGlobals());

it('dev のログインと試合券を本人用の prod に持ち込まない。本人用の認証は Electron に任せる', async () => {
  const { storage, requests, webTicket } = setup(true);
  await new Online(dev, () => {}).flush();
  const online = new Online(prod, () => {});
  expect(online.ready).toBe(false);
  expect(online.tickets()).toBe(0);
  await online.flush();
  expect(online.tickets()).toBe(1);
  expect(requests).toEqual([
    [dev + '/login', null],
    [dev + '/me', 'Bearer local-token'],
    [dev + '/tickets', 'Bearer local-token'],
    [prod + '/me', null],
    [prod + '/tickets', null],
  ]);
  expect(storage.size).toBe(2);
  expect(webTicket).not.toHaveBeenCalled();
});

it('配布版は Steam が使えないときも本番の仮ログインを呼ばない', async () => {
  const { requests } = setup(false);
  await new Online(prod, () => {}).flush();
  expect(requests).toEqual([]);
});

it('Steam の券は本番だけに送る', async () => {
  const { requests } = setup(false, 'ticket');
  await new Online('https://example.org', () => {}).flush();
  expect(requests).toEqual([]);
  await new Online(prod, () => {}).flush();
  expect(requests[0]).toEqual([prod + '/login/steam', null]);
});
