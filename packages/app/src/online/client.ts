/**
 * サーバーとのやりとり（ADR-124〜126）。送り待ちを順に送り、確定と試合券を受け取る。
 * つながらないときは何も変えずに戻る（オフラインでも遊べる）。
 */
import { encodeRecord } from '@toybot/record';
import type { SoloState } from '@toybot/economy';
import { mergeTickets, type OnlineState, type TicketView } from './queue';

export interface Api {
  call(method: string, path: string, body?: unknown): Promise<{ status: number; body: unknown }>;
}

/** fetch で話す窓口。token はログインで受け取ったもの */
export function httpApi(base: string, token: () => string | null): Api {
  return {
    async call(method, path, body) {
      const tk = token();
      const res = await fetch(base.replace(/\/$/, '') + path, {
        method,
        headers: { 'content-type': 'application/json', ...(tk ? { authorization: `Bearer ${tk}` } : {}) },
        body: body === undefined ? undefined : JSON.stringify(body),
      });
      return { status: res.status, body: await res.json().catch(() => null) };
    },
  };
}

export interface SyncReport {
  state: OnlineState;
  /** つながったか */
  online: boolean;
  /** サーバーに断られて捨てたもの（数） */
  rejected: number;
}

/**
 * 送り待ちを先頭から順に送る。受け付けられたら確定を差し替えて列から外す。
 * 初めてつながったときは、手元のセーブ（local）から体験版の分をサーバーに受け取ってもらう（ADR-300。もう始めている人は断られる）。
 * 断られた（4xx）ものは捨てる。つながらない・サーバーの中の失敗は、そこで止めて次の機会に送る
 */
export async function sync(api: Api, o: OnlineState, local?: SoloState): Promise<SyncReport> {
  let s = o;
  let rejected = 0;
  try {
    if (!s.confirmed) {
      if (local) {
        const r = await api.call('POST', '/demo-save', { save: local });
        if (r.status >= 500) return { state: s, online: false, rejected };
      }
      const me = await api.call('GET', '/me');
      if (me.status !== 200) return { state: s, online: false, rejected };
      s = { ...s, confirmed: (me.body as { account: { save: SoloState } }).account.save };
    }
    while (s.queue.length) {
      const [q, ...rest] = s.queue;
      const r =
        q!.type === 'match'
          ? await api.call('POST', '/solo', {
              ticket: q!.ticket.id,
              kind: q!.kind,
              record: encodeRecord(q!.record),
              playedAt: q!.playedAt,
              sentAt: Date.now(),
            })
          : q!.type === 'buy'
            ? await api.call('POST', '/buy', { key: q!.key })
            : q!.type === 'lock'
              ? await api.call('POST', '/lock', {})
              : q!.type === 'look'
                ? await api.call('POST', '/look', { key: q!.key })
                : await api.call('POST', '/scrap', { loot: q!.loot });
      if (r.status >= 500) return { state: s, online: true, rejected };
      if (r.status === 200) {
        const save = q!.type === 'match' ? (r.body as { save: SoloState }).save : (r.body as SoloState);
        s = { ...s, confirmed: save, queue: rest };
      } else {
        rejected++;
        s = { ...s, queue: rest };
        // 断られたら確定を取り直す（ずれたままにしない）
        const me = await api.call('GET', '/me');
        if (me.status === 200) s = { ...s, confirmed: (me.body as { account: { save: SoloState } }).account.save };
      }
    }
    const tk = await api.call('POST', '/tickets');
    if (tk.status === 200) s = mergeTickets(s, tk.body as TicketView[]);
    return { state: s, online: true, rejected };
  } catch {
    return { state: s, online: false, rejected };
  }
}
