import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS, SHOP } from '@toybot/data';
import { ENGINE_VERSION, sim } from '@toybot/engine';
import { missingItem } from '@toybot/economy';
import { createRecord } from '@toybot/record';
import type { Build } from '@toybot/types';
import { describe, expect, it } from 'vitest';
import {
  devLogin,
  issueTickets,
  MAX_TICKETS,
  MemoryStore,
  submitSolo,
  buyItem,
  enchantLoot,
  scrapLoot,
  tradeLockFor,
  verifyRecord,
  type Ticket,
} from '../src/index';
import { ServerError } from '../src/accounts';

function setup() {
  const store = new MemoryStore();
  let n = 0;
  const { account } = devLogin(store, 'あ', () => `tok${++n}`);
  const tickets = issueTickets(
    store,
    account.id,
    () => (++n * 2654435761) >>> 0,
    () => `t${++n}`,
  );
  return { store, me: account.id, tickets };
}

const npc = (name: string) => NPCS.find((x) => x.name === name)!;
const firstOpp = () => npc(LEAGUES[0]!.npcs[0]!);

/** 手元で遊んだのと同じように記録を作る */
function play(me: Build, opp: Build, t: Ticket) {
  const input = { engineVersion: ENGINE_VERSION, a: me, b: opp, stage: 'open', seed: t.seed };
  return createRecord(input, sim(GAME_DATA, me, opp, 'open', t.seed, false));
}

const status = (f: () => unknown) => {
  try {
    f();
    return 200;
  } catch (e) {
    if (e instanceof ServerError) return e.status;
    throw e;
  }
};

describe('一人遊びの確かめ（ADR-125・126）', () => {
  it('チャフが弾を消す試合も、画面用に記録した結果をサーバーで再現できる', () => {
    const a = npc('ピョンタ'),
      b = npc('モクモク');
    const input = { engineVersion: ENGINE_VERSION, a, b, stage: 'open', seed: 1 };
    const recorded = sim(GAME_DATA, a, b, input.stage, input.seed, true);
    expect(recorded.E.some((e) => e.kind === 'chaff')).toBe(true);
    expect(verifyRecord(createRecord(input, recorded))).toEqual({ ok: true });
  });

  it('リーグ戦は、リーグごとに決まったステージの記録だけを受け付ける（フリー対戦はどのステージでもよい）', () => {
    const { store, me, tickets } = setup();
    const opp = firstOpp();
    const other = Object.keys(GAME_DATA.stages).find((s) => s !== LEAGUES[0]!.stage)!;
    const on = (stage: string, t: Ticket) =>
      createRecord(
        { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage, seed: t.seed },
        sim(GAME_DATA, DEFAULT_BUILD, opp, stage, t.seed, false),
      );
    // 違うステージのリーグ戦は断る（券は使い切る）
    expect(status(() => submitSolo(store, me, tickets[0]!.id, on(other, tickets[0]!), 'league'))).toBe(400);
    // 決まったステージなら通る
    expect(status(() => submitSolo(store, me, tickets[1]!.id, on(LEAGUES[0]!.stage, tickets[1]!), 'league'))).toBe(200);
    // フリー対戦はステージを問わない
    expect(status(() => submitSolo(store, me, tickets[2]!.id, on(other, tickets[2]!), 'free'))).toBe(200);
  });

  it('チーム戦（2 対 2）の記録は、相棒ごと計算し直して確かめられる。ただし 1 対 1 の試合としては受け取らない（ADR-196）', () => {
    const { store, me, tickets } = setup();
    const t = tickets[0]!;
    const opp = firstOpp(),
      mates: [Build, Build] = [npc(LEAGUES[0]!.npcs[1]!), npc(LEAGUES[0]!.npcs[2]!)];
    const input = { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage: 'open', seed: t.seed, mates };
    const x = sim(GAME_DATA, DEFAULT_BUILD, opp, 'open', t.seed, false, undefined, mates);
    const rec = createRecord(input, x);
    expect(verifyRecord(rec)).toEqual({ ok: true });
    // 結果を書き換えた記録・相棒の構成が壊れた記録は通らない
    expect(verifyRecord({ ...rec, result: { ...rec.result, win: x.win === 0 ? 1 : 0 } }).ok).toBe(false);
    const bad = { ...mates[0], main: 'ない武器' } as Build;
    expect(verifyRecord({ ...rec, input: { ...input, mates: [bad, mates[1]] } }).ok).toBe(false);
    // 賞金の出る試合としては送れない
    expect(status(() => submitSolo(store, me, t.id, rec, 'free'))).toBe(400);
  });

  it('試合券は上限まで補われ、使うまで同じものが返る', () => {
    const { store, me, tickets } = setup();
    expect(tickets).toHaveLength(MAX_TICKETS);
    let n = 1000;
    const again = issueTickets(
      store,
      me,
      () => n++,
      () => `x${n++}`,
    );
    expect(again.map((t) => t.id)).toEqual(tickets.map((t) => t.id));
  });

  it('負けは何も変えずに券だけ使い、勝ちなら賞金と進みが入る。同じ券は2度使えない', () => {
    const { store, me, tickets } = setup();
    const mine = DEFAULT_BUILD;
    expect(missingItem(store.accountById(me)!.save.wallet, SHOP, GAME_DATA, mine)).toBeNull();
    const before = store.accountById(me)!.save;
    // 勝つ券まで順に使う（負けた試合も送る）
    let won: Ticket | undefined;
    for (const t of tickets) {
      const rec = play(mine, firstOpp(), t);
      const x = submitSolo(store, me, t.id, rec, 'league');
      if (rec.result.win === 0) {
        expect(x.coins).toBe(SHOP.prize.league[0]);
        won = t;
        break;
      }
      // 負けは財布と進みを変えない（負けた相手だけ覚える。再挑戦の案内に使う）
      const now = store.accountById(me)!.save;
      expect(now.wallet).toEqual(before.wallet);
      expect({ ...now.progress, lostTo: null }).toEqual({ ...before.progress, lostTo: null });
      expect(now.progress.lostTo).toBe(firstOpp().name);
    }
    expect(won).toBeDefined();
    const after = store.accountById(me)!.save;
    expect(after.wallet.money).toBe(before.wallet.money + SHOP.prize.league[0]!);
    expect(after.progress.beaten).toBe(1);
    expect(status(() => submitSolo(store, me, won!.id, play(mine, firstOpp(), won!), 'league'))).toBe(409);
  });

  it('結果を書き換えた記録・違うシード・違う相手・順番飛ばしは通らない', () => {
    const { store, me, tickets } = setup();
    const save = store.accountById(me)!.save;
    const mine = DEFAULT_BUILD;
    const t0 = tickets[0]!,
      t1 = tickets[1]!,
      t2 = tickets[2]!,
      t3 = tickets[3]!;
    // 順番飛ばし
    expect(status(() => submitSolo(store, me, t1.id, play(mine, firstOpp(), t1), 'league'))).toBe(409);
    // 結果の書き換え
    const rec = play(mine, firstOpp(), t0);
    const lie = { ...rec, result: { ...rec.result, win: rec.result.win === 0 ? 1 : 0 } } as typeof rec;
    expect(status(() => submitSolo(store, me, t0.id, lie, 'league'))).toBe(400);
    // 違うシード（券は使い切られている）
    expect(status(() => submitSolo(store, me, t1.id, play(mine, firstOpp(), t2), 'league'))).toBe(400);
    // 違う相手（最後のリーグの人）
    const far = npc(LEAGUES[LEAGUES.length - 1]!.npcs[0]!);
    expect(status(() => submitSolo(store, me, t2.id, play(mine, far, t2), 'league'))).toBe(400);
    // 何も反映されていない
    expect(store.accountById(me)!.save).toEqual(save);
    expect(t3.used).toBe(false);
  });

  it('手で動かした試合は、動かした向きの並びごと計算し直して確かめる（並びを書き換えた記録は通らない）', () => {
    const { store, me, tickets } = setup();
    const opp = firstOpp();
    const [t0, t1] = [tickets[0]!, tickets[1]!];
    const stage = LEAGUES[0]!.stage;
    // 相手から離れ続ける並び（作戦どおりの試合とは、結果の時刻が変わる）
    const hand: number[] = [];
    for (let f = 0; f < 1800; f++) hand.push(-100, f % 60 < 30 ? 100 : -100);
    const rec = (t: Ticket, h: number[] | undefined, by: number[] | undefined) =>
      createRecord(
        { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: opp, stage, seed: t.seed, hand: h },
        sim(GAME_DATA, DEFAULT_BUILD, opp, stage, t.seed, false, by),
      );
    const auto = sim(GAME_DATA, DEFAULT_BUILD, opp, stage, t0.seed, false),
      manual = sim(GAME_DATA, DEFAULT_BUILD, opp, stage, t0.seed, false, hand);
    expect([manual.win, manual.t]).not.toEqual([auto.win, auto.t]);
    // 手で動かした結果に、並びを付けずに送ると合わない
    expect(status(() => submitSolo(store, me, t0.id, rec(t0, undefined, hand), 'league'))).toBe(400);
    // 並びごと送れば通る
    expect(status(() => submitSolo(store, me, t1.id, rec(t1, hand, hand), 'league'))).toBe(200);
  });

  it('持っていない物を使った記録は通らない', () => {
    const { store, me, tickets } = setup();
    const pricey = Object.entries(SHOP.items).find(([k, it]) => it.price > 0 && k.startsWith('main.'))![0];
    const b: Build = { ...firstOpp(), main: pricey.split('.')[1]! };
    expect(status(() => submitSolo(store, me, tickets[0]!.id, play(b, firstOpp(), tickets[0]!), 'league'))).toBe(400);
  });

  it('店で買える物はサーバーのコインで買う', () => {
    const { store, me } = setup();
    const cheap = Object.entries(SHOP.items)
      .filter(([, it]) => it.price > 0 && it.league === 0 && it.reward == null)
      .sort(([, a], [, b]) => a.price - b.price)[0]!;
    const save = buyItem(store, me, cheap[0]);
    expect(save.wallet.owned).toContain(cheap[0]);
    expect(save.wallet.money).toBe(SHOP.startMoney - cheap[1].price);
    expect(status(() => buyItem(store, me, cheap[0]))).toBe(409);
  });

  it('エンチャントの抽選はサーバーが決め、確定の財布で払えなければ断る（ADR-131）', () => {
    const { store, me } = setup();
    const acc = store.accountById(me)!;
    const loot = [{ id: 1, slot: 'main' as const, part: 'blaster', opts: ['kaeshi'] }];
    store.setSave(me, { ...acc.save, wallet: { ...acc.save.wallet, money: 1000, loot } });
    expect(status(() => enchantLoot(store, me, 1, [], () => 7))).toBe(409);
    // 枠はリーグの進みで開く（始めたばかりは0枠なので断る）
    store.setSave(me, { ...acc.save, wallet: { ...acc.save.wallet, money: 1000, loot, shards: 9 } });
    expect(status(() => enchantLoot(store, me, 1, [], () => 7))).toBe(409);
    const progress = { ...acc.save.progress, league: SHOP.craft!.slotLeagues[0]! };
    store.setSave(me, { progress, wallet: { ...acc.save.wallet, money: 1000, loot, shards: 9 } });
    const x = enchantLoot(store, me, 1, [], () => 7);
    expect(x.save.wallet.loot![0]!.ench).toEqual(x.ench);
    expect(store.accountById(me)!.save.wallet.shards).toBe(9 - SHOP.craft!.cost.shards);
    expect(status(() => enchantLoot(store, me, 99, [], () => 7))).toBe(409);
    const s2 = scrapLoot(store, me, 1);
    expect(s2.wallet.loot).toEqual([]);
    expect(s2.wallet.shards).toBe(9 - SHOP.craft!.cost.shards + 1);
  });
});

describe('星のリーグの確かめ（ADR-217）', () => {
  it('星のリーグでは相手を選べる。昇格戦は星がたまるまで断る', () => {
    const { store, me, tickets } = setup();
    const rc = LEAGUES.findIndex((l) => l.key === 'rc');
    const lg = LEAGUES[rc]!;
    const acc = store.accountById(me)!;
    store.setSave(me, { ...acc.save, progress: { league: rc, beaten: 0, lostTo: null } });
    const on = (name: string, t: Ticket) =>
      createRecord(
        { engineVersion: ENGINE_VERSION, a: DEFAULT_BUILD, b: npc(name), stage: lg.stage, seed: t.seed },
        sim(GAME_DATA, DEFAULT_BUILD, npc(name), lg.stage, t.seed, false),
      );
    // 並びの 3 人目でも挑める
    const third = lg.npcs[2]!;
    expect(status(() => submitSolo(store, me, tickets[0]!.id, on(third, tickets[0]!), 'league'))).toBe(200);
    // 昇格戦（最後の相手）は、星が足りないうちは断る
    const boss = lg.npcs[lg.npcs.length - 1]!;
    expect(status(() => submitSolo(store, me, tickets[1]!.id, on(boss, tickets[1]!), 'league'))).toBe(400);
  });
});

describe('固定シールの交換（ADR-219）', () => {
  it('かけらが足りれば 1 枚、足りなければ断る', () => {
    const { store, me } = setup();
    const acc = store.accountById(me)!;
    expect(status(() => tradeLockFor(store, me))).toBe(409);
    store.setSave(me, { ...acc.save, wallet: { ...acc.save.wallet, shards: 30 } });
    expect(tradeLockFor(store, me).wallet).toMatchObject({ shards: 0, locks: 1 });
  });
});
