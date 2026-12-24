/**
 * 相手の下見の札: 次の相手の姿・型の一言・得意な距離・装備・数値・使える行動を1枚に出す。
 * 相手に合わせて組む手がかり（見れば分かる物だけを出す。強さの見立てなどのマスクデータは使わない）。
 * 対戦の画面の下の帯と、ガレージの下の帯から開く。
 */
import { GAME_DATA } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { Build } from '@toybot/types';
import { actionName, leagueName, npcName, partName, t, type UiKey } from './i18n';
import { keyLabel } from './stat-icons';
import { rangeOf } from './range-word';
import { portrait, type NextMatch } from './menu-panels';
import { partIcon, partKind } from './part-icons';
import { h } from './dom';
import { sizeTag } from './size-tag';
import { starCount } from './star-board';

/**
 * 次の相手への問いかけ。見て分かる装備とステージだけから、考える所を 1 つ聞く（答えは書かない）。
 * 前半の 2 つのリーグだけ（星のリーグは、相手の札に課題が出る）。最初の 1 戦は出さない
 */
function scoutQuestion({ league, beaten, opp }: NextMatch): string | undefined {
  if (!league || league.stars || (league.key === 'tin' && !beaten)) return;
  const main = GAME_DATA.parts.main[opp.main];
  const reach = (key: UiKey) => t(key).replace('{r}', String(main.range)).replace('{w}', partName(opp.main, main.name));
  if (opp.main === 'laser') return reach('scoutLaserAsk');
  if (opp.device === 'mine' || opp.device === 'bigmine') return t('scoutMineAsk');
  if (opp.defense === 'reflector') return t('scoutReflectAsk');
  if (main.burn) return t('scoutFireAsk');
  if (main.melee) return reach('scoutReachAsk');
  if (opp.sub === 'missile') return t('scoutWindupAsk');
  if (opp.defense === 'armor') return t('scoutArmorAsk');
  if (league.stage === 'blocks') return t('scoutCoverAsk');
}

/** 次の相手の主武器と問いかけ（リーグ戦の画面の下の帯。試合の前に、挑むか組み直すかを選べるように、ADR-308） */
export function rivalBrief(n: NextMatch): HTMLElement | undefined {
  const ask = scoutQuestion(n);
  if (!ask) return;
  const p = GAME_DATA.parts.main[n.opp.main];
  const row = h('div', 'vsask');
  const gun = h('span', 'vsgun');
  const ic = h('span', 'picon');
  ic.innerHTML = partIcon(partKind('main', p), 22);
  gun.append(ic, h('b', '', partName(n.opp.main, p.name)));
  row.append(gun, h('span', '', ask));
  return row;
}

/** リーグの対戦カード。 */
export function leagueStage(n: NextMatch, me: Build, open: boolean, toggle: () => void): HTMLElement {
  const side = (b: Build, s: 0 | 1, who: string) => {
    const c = h('div', 'vsside s' + s);
    c.append(portrait(b, s, 'vspic', 240), h('b', '', who));
    return c;
  };
  const stage = h('div', 'vsstage');
  const scout = h('button', 'ghost vscout' + (open ? ' on' : ''), t('scoutBtn'));
  scout.setAttribute('aria-expanded', String(open));
  scout.onclick = toggle;
  stage.append(side(me, 0, me.name), h('span', 'mmark', 'VS'), side(n.opp, 1, npcName(n.opp.name)), scout);
  return stage;
}

/** ガレージの下見の入口には、リーグとその中の進みも出す。 */
export function garageScout(n: NextMatch, open: boolean, toggle: () => void): HTMLButtonElement {
  const { opp: o, league: lg, beaten, retry } = n;
  const head = h('span', 'k');
  if (lg) {
    head.append(h('span', '', leagueName(lg.key, lg.name)));
    const dots = h('span', 'dots');
    lg.npcs.forEach((_, i) => dots.append(h('i', i < beaten ? 'done' : i === beaten ? 'now' : '')));
    head.append(n.stars ? starCount(n.stars) : dots);
  } else head.textContent = t('allClear');
  const scout = h('button', 'gscout' + (open ? ' on' : ''));
  const label = h('span', 'gbrief');
  const rival = h('b', 'grival', npcName(o.name));
  rival.append(' ', sizeTag(o.frame));
  label.append(head, rival, h('small', '', t('scoutBtn')));
  if (retry) label.append(h('span', 'retry', t('lostLast')));
  scout.append(portrait(o, 1, 'gportrait'), label);
  scout.setAttribute('aria-expanded', String(open));
  scout.onclick = toggle;
  return scout;
}

interface ScoutActions {
  close: () => void;
  tactics: () => void;
  /** 重量超過のときは渡さない。 */
  practice?: () => void;
}

export function scoutCard(next: NextMatch, go: ScoutActions): HTMLElement {
  const { opp, league, beaten } = next;
  const { parts, actions } = GAME_DATA;
  const s = stats(GAME_DATA, opp);
  const box = h('div', 'scout');
  box.setAttribute('role', 'dialog');
  box.setAttribute('aria-label', t('scoutBtn'));

  const head = h('div', 'schead');
  const nm = h('div', 'scname');
  nm.append(h('b', '', npcName(opp.name)), sizeTag(opp.frame));
  const x = h('button', 'sclose', '×') as HTMLButtonElement;
  x.title = x.ariaLabel = t('close');
  x.onclick = go.close;
  head.append(portrait(opp, 1, 'scpic', 240), nm, x);
  box.append(head);

  const nums = h('div', 'scnums');
  for (const [k, v] of [
    ['hp', String(s.hp)],
    ['armorS', String(s.armor)],
    ['spd', String(s.spd)],
    ['scoutRange', rangeOf(opp)],
  ] as [UiKey, string][]) {
    const n = h('div', 'scnum');
    const lab = h('span', '');
    lab.append(keyLabel(k === 'scoutRange' ? 'rangeK' : k, t(k), false, 13));
    n.append(lab, h('b', '', v));
    nums.append(n);
  }
  box.append(nums);
  const question = scoutQuestion(next);
  if (question) box.append(h('div', 'scquestion', question));

  box.append(h('div', 'group', t('scoutGear')));
  const gear = h('div', 'scgear');
  for (const slot of ['main', 'sub', 'device', 'legs', 'defense'] as const) {
    const key = opp[slot];
    const p = parts[slot][key];
    if (!p || key === 'none') continue;
    const row = h('div', 'scpart');
    const ic = h('span', 'picon');
    ic.innerHTML = partIcon(partKind(slot, p), 20);
    row.append(ic, h('span', '', partName(key, p.name)));
    gear.append(row);
  }
  box.append(gear);

  if (s.acts.length) {
    const acts = h('div', 'scacts');
    for (const a of s.acts) acts.append(h('span', 'pill', actionName(a, actions[a]?.name ?? a)));
    box.append(acts);
  }
  if (league && (league.key !== 'tin' || beaten > 0)) {
    const actions = h('div', 'scactions');
    const edit = h('button', 'ghost sctactics', t('gotoTactics'));
    edit.onclick = go.tactics;
    const practice = h('button', 'ghost scpractice', t('garagePractice'));
    practice.disabled = !go.practice;
    practice.onclick = go.practice ?? null;
    actions.append(edit, practice);
    box.append(actions, h('small', 'scnote', t(go.practice ? 'practiceNote' : 'overW')));
  }
  return box;
}
