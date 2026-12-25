/** トーナメント優勝の表と、次のリーグに進む手順。試合開始とは分ける。 */
import type { Build, League } from '@toybot/types';
import type { Outcome } from '@toybot/economy';
import { badgeCase } from './badge-row';
import { leagueIndex, leagueRow, type NextMatch } from './menu-panels';
import { bracket } from './bracket';
import { h } from './dom';
import { leagueName, t } from './i18n';

/** リーグ途中の勝利と、トーナメント形式でない昇格戦はここでは扱わない。 */
export function completedTournament(league: League | undefined, outcome: Outcome | undefined): League | undefined {
  return league && !league.stars && (outcome?.promotedTo || outcome?.champion) ? league : undefined;
}

export function renderTournamentEnd(
  cleared: League,
  next: NextMatch,
  me: Build,
  onContinue: () => void,
): HTMLElement[] {
  const completed = { ...next, league: cleared, beaten: cleared.npcs.length };
  const top = h('div', 'vstop');
  // 手に入れたばかりのバッジが、ケースにはまる
  top.append(badgeCase(leagueIndex(next.league), true), ...leagueRow(next));
  const bar = h('div', 'vsbar');
  const info = h('div', 'vsinfo', '', bar);
  const head = h('div', 'vshead', '', info);
  h('b', '', t('bkLeagueWon').replace('{0}', leagueName(cleared.key, cleared.name)), head);
  if (next.stars) {
    const label = leagueName(next.stars.league.key, next.stars.league.name);
    h('p', '', t('bkToStars').replace('{0}', label).replace('{1}', String(next.stars.need)), info);
  } else if (next.league) h('p', '', leagueName(next.league.key, next.league.name) + t('promoted'), info);
  else h('p', '', t('champion'), info);
  const act = h('div', 'vsact', '', bar);
  const go = h('button', 'primary', t(next.league ? 'bkNextLeague' : 'bkBackToPlay'), act);
  go.type = 'button';
  go.dataset.route = 'league-completed';
  go.onclick = onContinue;
  return [top, bracket(completed, me, true), bar];
}
