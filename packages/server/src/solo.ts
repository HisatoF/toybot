// 一人遊びの試合をサーバーで確かめて、コイン・ドロップ・進みを反映する（ADR-125・126・127）
// 種（シードとドロップの種）はサーバーが試合券として前もって渡し、渡した順に使わせるので、
// 手元で種を選び直したり、良い券だけを選んだりしても得をしない
import { GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import {
  buy,
  enchant,
  missingItem,
  scrap,
  nextOpponent,
  settleSolo,
  type MatchKind,
  type SoloResult,
} from '@toybot/economy';
import { rngF } from '@toybot/engine';
import type { BattleRecord } from '@toybot/record';
import type { Build } from '@toybot/types';
import { ServerError } from './accounts';
import type { SoloState, Store, Ticket } from './store';
import { verifyRecord } from './verify';

/** 使っていない試合券を持てる数（オフラインで遊べる試合の数） */
export const MAX_TICKETS = 50;

/** 使っていない試合券を MAX_TICKETS まで補って、全部を返す。rand は 0 以上 2^32 未満の整数を返す */
export function issueTickets(store: Store, account: string, rand: () => number, makeId: () => string): Ticket[] {
  const have = store.tickets(account).filter((t) => !t.used);
  for (let i = have.length; i < MAX_TICKETS; i++) {
    const t: Ticket = { id: makeId(), account, seed: rand() >>> 0, dropSeed: rand() >>> 0, used: false };
    store.putTicket(t);
    have.push(t);
  }
  return have;
}

/** キーの順に関係なく同じ構成か */
function sameBuild(a: Build, b: Build): boolean {
  const norm = (x: unknown): unknown =>
    x && typeof x === 'object' && !Array.isArray(x)
      ? Object.fromEntries(
          Object.entries(x as Record<string, unknown>)
            .filter(([, v]) => v !== undefined)
            .sort(([p], [q]) => (p < q ? -1 : 1))
            .map(([k, v]) => [k, norm(v)]),
        )
      : Array.isArray(x)
        ? x.map(norm)
        : x;
  return JSON.stringify(norm(a)) === JSON.stringify(norm(b));
}

const npc = (name: string) => NPCS.find((n) => n.name === name);

/** 相手が、その試合で出てくるはずの NPC か */
function rightOpponent(s: SoloState, kind: MatchKind, b: Build): boolean {
  const next = nextOpponent(s.progress, LEAGUES);
  if (kind === 'league' && next) return sameBuild(npc(next)!, b);
  // フリー対戦: 今のリーグの誰か（制覇後は全員から）
  const lg = LEAGUES[s.progress.league];
  const names = lg ? lg.npcs : NPCS.map((n) => n.name);
  return names.some((nm) => {
    const x = npc(nm);
    return !!x && sameBuild(x, b);
  });
}

/**
 * 試合の記録を確かめて反映する。届いた順に処理するので、手元は遊んだ順に送る。
 * 試合券は正しくても間違っていても使い切る（同じ券で何度も試せないように）
 */
export function submitSolo(
  store: Store,
  account: string,
  ticketId: string,
  rec: BattleRecord,
  kind: MatchKind,
): SoloResult {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const t = store.ticket(ticketId);
  if (!t || t.account !== account) throw new ServerError(404, '試合券がない');
  if (t.used) throw new ServerError(409, 'この試合券は使用済み');
  // 券は渡した順に使う。ドロップの種を見て良い券だけを選ぶことはできない
  const first = store.tickets(account).find((x) => !x.used);
  if (first?.id !== t.id) throw new ServerError(409, '試合券は渡した順に使う');
  store.putTicket({ ...t, used: true });
  if (rec.input.seed !== t.seed) throw new ServerError(400, '試合券のシードと記録のシードが違う');
  const v = verifyRecord(rec);
  if (!v.ok) throw new ServerError(400, v.reason);
  const miss = missingItem(acc.save.wallet, SHOP, GAME_DATA, rec.input.a);
  if (miss) throw new ServerError(400, `持っていない物を使っている: ${miss}`);
  if (kind !== 'league' && kind !== 'free') throw new ServerError(400, 'kind は league か free');
  if (!rightOpponent(acc.save, kind, rec.input.b)) throw new ServerError(400, '相手がこの試合の相手と違う');
  const x = settleSolo(acc.save, GAME_DATA, SHOP, LEAGUES, rec.result.win, kind, rngF(t.dropSeed));
  store.setSave(account, x.state);
  return x;
}

/** 店で買う */
export function buyItem(store: Store, account: string, key: string): SoloState {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const w = buy(acc.save.wallet, SHOP, key, acc.save.progress.league);
  if (!w) throw new ServerError(409, '買えない（品物がない・まだ並んでいない・持っている・コインが足りない）');
  const save = { ...acc.save, wallet: w };
  store.setSave(account, save);
  return save;
}

/** 拾い物を分解してかけらにする（ADR-131）。手元と同じ計算 */
export function scrapLoot(store: Store, account: string, lootId: number): SoloState {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const w = scrap(acc.save.wallet, SHOP, lootId);
  if (!w) throw new ServerError(409, '分解できない（拾い物がない）');
  const save = { ...acc.save, wallet: w };
  store.setSave(account, save);
  return save;
}

/**
 * エンチャント（ADR-131）。抽選はサーバーが決める（手元で引き直せないように）。
 * 払えるかは確定の財布で見る（確認待ちのコインでは払えない、ADR-126）。rand は 0 以上 2^32 未満の整数を返す
 */
export function enchantLoot(store: Store, account: string, lootId: number, lock: number[], rand: () => number) {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const x = enchant(acc.save.wallet, SHOP, GAME_DATA, lootId, lock, acc.save.progress.league, rngF(rand() >>> 0));
  if (!x) throw new ServerError(409, 'エンチャントできない（拾い物がない・コインかかけら・固定の印が足りない）');
  const save = { ...acc.save, wallet: x.wallet };
  store.setSave(account, save);
  return { save, ench: x.ench };
}
