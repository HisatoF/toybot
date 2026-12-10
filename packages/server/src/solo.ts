// 一人遊びの試合をサーバーで確かめて、コイン・ドロップ・進みを反映する（ADR-125・126・127）
// 種（シードとドロップの種）はサーバーが試合券として前もって渡し、渡した順に使わせるので、
// 手元で種を選び直したり、良い券だけを選んだりしても得をしない
import { GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import {
  buy,
  rollSpecialSub,
  enchant,
  missingItem,
  scrap,
  tradeLock,
  buyLook,
  nextOpponent,
  canFight,
  factsOf,
  inStarLeague,
  settleSolo,
  type MatchKind,
  type SoloResult,
} from '@toybot/economy';
import { rngF } from '@toybot/engine';
import type { BattleRecord } from '@toybot/record';
import type { Build } from '@toybot/types';
import { ServerError } from './accounts';
import type { SoloState, Store, Ticket } from './store';
import { verifyRun } from './verify';
import { logBattle } from './battle-log';
import { NPC_OWNER } from './matches';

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

/** 星のリーグ（ADR-217）で、記録の相手がリーグの誰か（名前）。戦える相手でなければ null */
function starOpponent(s: SoloState, b: Build): string | null {
  const lg = LEAGUES[s.progress.league];
  const name = lg?.npcs.find((nm) => sameBuild(npc(nm)!, b));
  return name && canFight(s.progress, LEAGUES, name) ? name : null;
}

/** 相手が、その試合で出てくるはずの NPC か */
function rightOpponent(s: SoloState, kind: MatchKind, b: Build): boolean {
  if (kind === 'league' && inStarLeague(s.progress, LEAGUES)) return starOpponent(s, b) !== null;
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

/** 戦績の記録に添えること（ADR-133）。now はサーバーの時刻、lagMs と offline は lagOf で決める */
export interface SubmitMeta {
  now: number;
  lagMs?: number | null;
  offline?: boolean;
}

/**
 * 試合の記録を確かめて反映する。届いた順に処理するので、手元は遊んだ順に送る。
 * 試合券は正しくても間違っていても使い切る（同じ券で何度も試せないように）。
 * 確かめ終わった試合は戦績として記録する（meta がないときは時刻 0）
 */
export function submitSolo(
  store: Store,
  account: string,
  ticketId: string,
  rec: BattleRecord,
  kind: MatchKind,
  meta: SubmitMeta = { now: 0 },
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
  // チーム戦（2 対 2）はお試しで、賞金も進みも変えない（ADR-196）。1 対 1 の試合として受け取らない
  if (rec.input.mates) throw new ServerError(400, 'チーム戦の記録は、1 対 1 の試合として送れない');
  const v = verifyRun(rec);
  if (!v.ok) throw new ServerError(400, v.reason);
  const miss = missingItem(acc.save.wallet, SHOP, GAME_DATA, rec.input.a);
  if (miss) throw new ServerError(400, `持っていない物を使っている: ${miss}`);
  if (kind !== 'league' && kind !== 'free') throw new ServerError(400, 'kind は league か free');
  if (!rightOpponent(acc.save, kind, rec.input.b)) throw new ServerError(400, '相手がこの試合の相手と違う');
  // リーグ戦は、リーグごとに決まったステージで戦う（有利なステージを選び直せないように）
  const lg = LEAGUES[acc.save.progress.league];
  if (kind === 'league' && lg && rec.input.stage !== lg.stage)
    throw new ServerError(400, `リーグ戦のステージが違う（${lg.name} は ${lg.stage}）`);
  // 星のリーグは、戦った相手と勝ち方（課題）も計算し直した結果から見る（ADR-217）
  const rival =
    kind === 'league' && inStarLeague(acc.save.progress, LEAGUES) ? starOpponent(acc.save, rec.input.b) : null;
  const x = settleSolo(acc.save, GAME_DATA, SHOP, LEAGUES, rec.result.win, kind, rngF(t.dropSeed), {
    opp: rival,
    facts: factsOf(v.run, rec.input.a),
  });
  store.setSave(account, x.state);
  const opp = NPCS.find((n) => sameBuild(n, rec.input.b));
  logBattle(store, {
    id: t.id,
    at: meta.now,
    lagMs: meta.lagMs ?? null,
    offline: meta.offline ?? false,
    mode: kind,
    engineVersion: rec.input.engineVersion,
    stage: rec.input.stage,
    seed: rec.input.seed,
    builds: [rec.input.a, rec.input.b],
    owners: [account, `${NPC_OWNER}${opp?.name ?? '?'}`],
    league: acc.save.progress.league,
    run: v.run,
  });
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

/** 見た目の品を買う・予想ポイントと交換する（ADR-222・223）。手元と同じ計算 */
export function buyLookFor(store: Store, account: string, key: string): SoloState {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const w = buyLook(acc.save.wallet, SHOP, key);
  if (!w) throw new ServerError(409, '手に入らない（品がない・持っている・コインかポイントが足りない）');
  const save = { ...acc.save, wallet: w };
  store.setSave(account, save);
  return save;
}

/** かけらを固定シールと交換する（ADR-219）。手元と同じ計算 */
export function tradeLockFor(store: Store, account: string): SoloState {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const w = tradeLock(acc.save.wallet, SHOP);
  if (!w) throw new ServerError(409, '交換できない（かけらが足りない）');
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
  if (!x) throw new ServerError(409, 'エンチャントできない（拾い物がない・コインかかけら・固定シールが足りない）');
  const save = { ...acc.save, wallet: x.wallet };
  store.setSave(account, save);
  return { save, ench: x.ench };
}

/** 特殊チップの副を引く（引き直す）。抽選はサーバーが決める。引くたびにコイン（最初の 1 回も無料にしない） */
export function rollSpecial(store: Store, account: string, key: string, rand: () => number) {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const x = rollSpecialSub(acc.save.wallet, SHOP, GAME_DATA, key, rngF(rand() >>> 0));
  if (!x) throw new ServerError(409, '副を引けない（その特殊チップを持っていない・コインが足りない）');
  const save = { ...acc.save, wallet: x.wallet };
  store.setSave(account, save);
  return { save, sub: x.sub };
}
