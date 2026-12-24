/**
 * リーグを勝ち抜いたときの札（ADR-299）。結果の札より先に出す。
 * 上半分は空けて、表彰台に立ったマシンの場面（ADR-311、league-show.ts）を見せる。
 * 下に、リーグの名前・倒した相手の並び・勝ち抜きの品。押すと、いつもの結果の札へ進む。
 */
import type { Build, League } from '@toybot/types';
import { NPCS } from '@toybot/data';
import { leagueName, t } from './i18n';
import { goodsCard, type Wearer } from './gain-box';
import { portrait } from './menu-panels';
import { h } from './dom';

export interface LeagueWin {
  cleared: League;
  /** 次のリーグ（全制覇なら null） */
  next: League | null;
  rewards: string[];
}

export function confetti(count = 18): HTMLElement {
  const bits = h('div', 'rconf');
  for (let k = 0; k < count; k++) h('i', '', '', bits).style.setProperty('--k', String(k));
  return bits;
}

/** root に札を描き、進むボタンを返す */
export function renderLeagueWin(
  root: HTMLElement,
  w: LeagueWin,
  me: Build,
  wearer: Wearer | undefined,
  onDone: () => void,
): HTMLButtonElement {
  root.className = 'result champ';
  const scene = h('section', 'lwin');
  const title = t('bkLeagueWon').replace('{0}', leagueName(w.cleared.key, w.cleared.name));
  scene.setAttribute('aria-label', title);
  h('h2', 'lwtitle', title, scene);
  h('p', 'lwname', me.name, scene);

  const row = h('div', 'lwrow', '', scene);
  const beaten = h('div', 'lwbeaten', '', row);
  h('small', '', t('lwBeaten').replace('{0}', String(w.cleared.npcs.length)), beaten);
  const faces = h('div', 'lwfaces', '', beaten);
  for (const name of w.cleared.npcs)
    faces.append(
      portrait(
        NPCS.find((n) => n.name === name),
        1,
        'lwface',
      ),
    );
  for (const key of w.rewards) row.append(goodsCard(key, t('gainPrize'), wearer));

  const foot = h('div', 'lwfoot', '', scene);
  h('p', '', w.next ? t('lwNext').replace('{0}', leagueName(w.next.key, w.next.name)) : t('champion'), foot);
  const go = h('button', 'primary', t('lwGo'), foot);
  go.type = 'button';
  go.onclick = onDone;
  scene.append(confetti(18));
  root.replaceChildren(scene);
  return go;
}
