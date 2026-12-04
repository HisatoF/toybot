// オンラインの対戦で、人が足りないときに入るリーグの NPC（ランクマッチの奇数の余り・世界大会の空き枠）
import { LEAGUES, NPCS, GAME_DATA, SHOP, validateBuild } from '@toybot/data';
import { missingItem } from '@toybot/economy';
import type { Build } from '@toybot/types';
import { ServerError } from './accounts';
import { NPC_OWNER } from './matches';
import type { Store } from './store';

/** NPC のレート: いちばん下のリーグの値と、リーグ1つぶんの差（リーグが上ほど高い） */
const NPC_BASE = 820;
const NPC_STEP = 70;

export interface HouseNpc {
  owner: string;
  name: string;
  build: Build;
  rating: number;
}

export function houseNpcs(): HouseNpc[] {
  const out: HouseNpc[] = [];
  LEAGUES.forEach((lg, i) => {
    for (const nm of lg.npcs) {
      const b = NPCS.find((n) => n.name === nm);
      if (b) out.push({ owner: `${NPC_OWNER}${nm}`, name: nm, build: b, rating: NPC_BASE + NPC_STEP * i });
    }
  });
  return out;
}

export const isNpc = (owner: string) => owner.startsWith(NPC_OWNER);

/** エントリーする構成を確かめる（正しい構成で、持っている物だけで組んである） */
export function checkEntry(store: Store, account: string, build: Build): void {
  const acc = store.accountById(account);
  if (!acc) throw new ServerError(401, 'ログインしていない');
  const errs = validateBuild(build);
  if (errs.length) throw new ServerError(400, `構成が正しくない: ${errs[0]}`);
  const miss = missingItem(acc.save.wallet, SHOP, GAME_DATA, build);
  if (miss) throw new ServerError(400, `持っていない物を使っている: ${miss}`);
}
