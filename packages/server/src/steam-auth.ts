// Steam のログイン（ADR-092）。本体が GetAuthTicketForWebApi で出した券を、Steam の Web API で確かめて SteamID を得る
// パブリッシャーの Web API の鍵はサーバーだけが持つ（本体には入れない）。鍵の窓口は partner.steam-api.com
import { ServerError, steamLogin } from './accounts';
import type { ApiEnv, Res } from './api';

/** 本体と同じ用途の名前。本体の steam.cjs の getAuthTicketForWebApi と合わせる */
export const STEAM_IDENTITY = 'toybot-server';

export interface SteamConfig {
  appId: string;
  key: string;
  identity?: string;
  /** 差し替え用（テスト） */
  fetch?: typeof fetch;
}

/** 券を確かめて SteamID を返す。確かめられなければ null */
export type SteamVerify = (ticket: string) => Promise<string | null>;

export function steamVerifier(cfg: SteamConfig): SteamVerify {
  const get = cfg.fetch ?? fetch;
  return async (ticket) => {
    if (!/^[0-9a-fA-F]{16,8192}$/.test(ticket)) return null;
    const q = new URLSearchParams({ key: cfg.key, appid: cfg.appId, ticket, identity: cfg.identity ?? STEAM_IDENTITY });
    const r = await get(`https://partner.steam-api.com/ISteamUserAuth/AuthenticateUserTicket/v1/?${q}`);
    if (!r.ok) return null;
    const j = (await r.json()) as {
      response?: { params?: { result?: string; steamid?: string; publisherbanned?: boolean } };
    };
    const p = j.response?.params;
    if (p?.result !== 'OK' || !p.steamid || p.publisherbanned) return null;
    return p.steamid;
  };
}

/** POST /login/steam（{ ticket, name? }）。Steam に問い合わせるので handle の外（http.ts）で受ける */
export async function steamLoginRoute(env: ApiEnv, verify: SteamVerify, body: unknown): Promise<Res> {
  const b = (body ?? {}) as Record<string, unknown>;
  let steamId: string | null;
  try {
    steamId = await verify(String(b.ticket ?? ''));
  } catch (e) {
    console.error('Steam の確かめに失敗', e);
    return { status: 503, body: { error: 'Steam に確かめられない' } };
  }
  if (!steamId) return { status: 401, body: { error: 'Steam の券が確かめられない' } };
  try {
    return {
      status: 200,
      body: env.store.transaction(() => steamLogin(env.store, steamId, String(b.name ?? ''), env.makeToken)),
    };
  } catch (e) {
    if (e instanceof ServerError) return { status: e.status, body: { error: e.message } };
    throw e;
  }
}
