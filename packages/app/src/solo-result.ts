/** 通常対戦の精算と表示用の一言。比較試運転、録画の再生では呼ばない。 */
import { GAME_DATA, SHOP } from '@toybot/data';
import { rngF, type BattleResult } from '@toybot/engine';
import { settleSolo, type SoloState } from '@toybot/economy';
import type { BattleRecord } from '@toybot/record';
import { t } from './i18n';
import { guidePlayed } from './guide';
import { PLAY_LEAGUES, reach } from './demo';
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
  // 体験版で制覇した後のフリー対戦は、賞金と拾い物を体験版の最後のリーグのままにして、進みは元に戻す（ADR-307）
  const past = reach(before.league) !== before.league;
  const from = past ? { ...state, progress: { ...before, league: reach(before.league) } } : state;
  const x = settleSolo(from, GAME_DATA, SHOP, PLAY_LEAGUES, win, past ? 'free' : kind, rand, sm);
  if (past) x.state.progress = before;
  markFresh(before, x.state.progress, sm.opp ?? null);
  if (online && ticket) online.addMatch(ticket, kind, rec, sm);
  const note = x.outcome ? leagueNote(win, before.league, x, x.state.progress) : undefined;
  // 昇格・制覇は結果の札の上に大きく出す
  const promo = promoLabel(x.outcome);
  return {
    state: x.state,
    outcome: x.outcome,
    note,
    promo,
    gain: { coins: x.coins, drop: x.drop, rewards: x.rewards },
    leagueWin:
      kind === 'league' && promo
        ? {
            cleared: PLAY_LEAGUES[before.league],
            next: PLAY_LEAGUES[x.state.progress.league] ?? null,
            rewards: x.rewards,
          }
        : undefined,
  };
}
