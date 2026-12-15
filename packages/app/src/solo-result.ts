/** 通常対戦の精算と表示用の一言。比較試運転、録画の再生では呼ばない。 */
import { GAME_DATA, SHOP, LEAGUES } from '@toybot/data';
import { rngF, type BattleResult } from '@toybot/engine';
import { settleSolo, type SoloState } from '@toybot/economy';
import type { BattleRecord } from '@toybot/record';
import { itemName, lootLabel, t } from './i18n';
import { guidePlayed } from './guide';
import { leagueNote, promoLabel } from './league-note';
import { markFresh, starMatchOf } from './league-pick';
import type { Kind } from './solo-match';
import type { Online } from './online/online';

export function soloResult(
  state: SoloState,
  kind: Kind,
  ticket: ReturnType<Online['take']>,
  online: Online | null,
  rec: BattleRecord,
  run: BattleResult,
) {
  const win = run.win;
  guidePlayed();
  if (kind === 'practice') return t('practiceNote');
  // オンラインでは試合券がないと賞金なし（つながると補充される）
  if (online?.ready && !ticket) return t('noTicket');
  const before = state.progress;
  const rand = ticket ? rngF(ticket.dropSeed) : Math.random;
  const sm = kind === 'league' ? starMatchOf(before, rec, run) : {};
  const x = settleSolo(state, GAME_DATA, SHOP, LEAGUES, win, kind, rand, sm);
  markFresh(before, x.state.progress, sm.opp ?? null);
  if (online && ticket) online.addMatch(ticket, kind, rec, sm);
  const got = x.coins > 0 ? `+${x.coins} ${t('coins')}` : undefined;
  const drop = x.drop ? t('gotLoot') + lootLabel(x.drop) : undefined;
  const note = x.outcome ? leagueNote(win, before.league, x, x.state.progress, itemName) : undefined;
  // 昇格・制覇は結果の札の上に大きく出す
  const promo = promoLabel(x.outcome);
  return {
    state: x.state,
    outcome: x.outcome,
    note: [got, drop, note].filter(Boolean).join(' · ') || undefined,
    promo,
  };
}
