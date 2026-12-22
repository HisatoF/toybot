/**
 * 星のリーグの表（ADR-217）。ラジコン以降は、トーナメント表（bracket.ts）の代わりにこれを出す。
 * - 上に星の道: 節目ごとにもらえる品と、そこまでの棒（ADR-295）
 * - 相手は組に分け、1 画面には 1 組だけ出す。札を押すとその相手を次の試合に選ぶ（開いた組の中では好きな順に戦える）
 * - 札には絵・名前と、星 3 つの条件を 1 行ずつ書く（組に分けて札が大きいので、選ぶ前に読み比べられる）
 * - 昇格戦は組の札の右端。星が need 個たまると開き、1 人だけの大きな札（star-promo.ts）に替わる
 * 星の計算は economy（stars.ts）、見せる様子は star-view.ts。ここは描くだけ。
 */
import type { StarTask } from '@toybot/types';
import { GAME_DATA, LEAGUES } from '@toybot/data';
import { STAR_FIRST, STAR_FULL, countStars } from '@toybot/economy';
import { promoOpen, roadOf, type RoadStep, type StarView } from './star-view';
import { portrait } from './menu-panels';
import { leagueName, npcName, partName, stageName, t, type UiKey } from './i18n';
import { h } from './dom';
import { rangeOf } from './range-word';
import { partIcon, partKind } from './part-icons';
import { sizeTag } from './size-tag';
import { goods, lostTag, npcOf } from './star-goods';
import { promoCard } from './star-promo';

/** 課題ごとの一言（i18n-stars.ts） */
export const TASK_TEXT: Record<'first' | StarTask, UiKey> = {
  first: 'stFirst',
  hp50: 'stHp50',
  read: 'stRead',
  quick: 'stQuick',
  ko: 'stKo',
  loot: 'stLoot',
  newMain: 'stNewMain',
};

/** 星の頂点（外・内を交互に 10 個、中心 12,12.6） */
const STAR_PTS = Array.from({ length: 10 }, (_, i) => {
  const r = i % 2 ? 4.9 : 10;
  const a = (i * Math.PI) / 5 - Math.PI / 2;
  return `${(12 + r * Math.cos(a)).toFixed(2)} ${(12.6 + r * Math.sin(a)).toFixed(2)}`;
});
const STAR_PATH = `M${STAR_PTS.join('L')}z`;
/** 折り紙のような面: 頂点の片側だけを暗くして、マシンの面取りに合わせた立体に見せる */
const STAR_SHADE = [0, 2, 4, 6, 8].map((i) => `M12 12.6L${STAR_PTS[i]}L${STAR_PTS[i + 1]}z`).join('');

/** 星 1 つ（取った星は面のある金、まだの星はくぼんだ型） */
export function starIcon(got: boolean, fresh = false, i = 0): HTMLElement {
  const s = h('span', 'star' + (got ? ' got' : '') + (fresh ? ' fresh' : ''));
  if (fresh) s.style.setProperty('--i', String(i));
  s.innerHTML =
    `<svg viewBox="0 0 24 24" aria-hidden="true"><path class="sb" d="${STAR_PATH}"/>` +
    (got ? `<path class="sd" d="${STAR_SHADE}"/>` : '') +
    '</svg>';
  return s;
}

/** 相手 1 人の星 3 つと、その条件（fresh = いま付いた印）。1 行に 1 つ、星と短い文（ADR-295） */
export function starRows(bits: number, tasks: readonly [StarTask, StarTask], fresh = 0, coins = 0): HTMLElement {
  const box = h('span', 'stars');
  let n = 0;
  (['first', ...tasks] as const).forEach((k, i) => {
    const bit = i === 0 ? STAR_FIRST : 2 << (i - 1);
    const got = !!(bits & bit);
    const line = h('span', 'stline' + (got ? ' got' : ''));
    line.append(starIcon(got, !!(fresh & bit), fresh & bit ? n++ : 0), h('span', '', t(TASK_TEXT[k])));
    if (!got && coins) {
      const c = h('span', 'stcoin');
      c.append(h('i', 'coin'), String(coins));
      line.append(c);
    }
    box.append(line);
  });
  return box;
}

/** 星の数の札（★ 7 / 12）。昇格戦に挑めるなら金 */
export function starCount(v: StarView): HTMLElement {
  const c = h('span', 'stcount' + (promoOpen(v) ? ' open' : ''));
  c.append(starIcon(true), h('b', '', String(v.have)), h('small', '', `/ ${v.need}`));
  c.title = `${t('stHave')} ${v.have} / ${v.need}（${t('stPromo')}）`;
  return c;
}

/** 星の道: 集めた数と、節目ごとにもらえる品。右端は昇格戦の相手と、勝つともらえる品 */
function starRoad(v: StarView, anim: boolean): HTMLElement {
  const road = h('div', 'stroad');
  road.setAttribute('role', 'list');
  road.setAttribute('aria-label', t('stGoalAll'));
  road.append(starIcon(true), h('b', 'sthave', String(v.have)));
  const before = v.have - (anim && v.fresh ? countStars(v.fresh.bits) : 0);
  let from = 0;
  let next = true;
  for (const s of roadOf(v)) {
    const got = v.have >= s.at;
    const bar = h('span', 'stmeter');
    const fill = h('i');
    fill.style.width = `${Math.max(0, Math.min(1, (v.have - from) / (s.at - from))) * 100}%`;
    bar.append(fill);
    const step = h('span', 'ststep' + (got ? ' got' : next ? ' next' : '') + (got && before < s.at ? ' fresh' : ''));
    step.setAttribute('role', 'listitem');
    const text = h('span', 'stgtext');
    if (s.promo) {
      step.classList.add('boss');
      const prize = h('span', 'stprize');
      if (v.prize.length) {
        const g = goods(s, v.prize);
        prize.innerHTML = g.icon;
        prize.append(h('span', '', g.label));
      }
      text.append(h('small', '', `★ ${s.at} ${t('stPromo')}`), prize);
      step.append(portrait(npcOf(v.promo), 1, 'stgoal', 160), text);
    } else {
      const g = goods(s, s.item ? [s.item] : []);
      const pic = h('i', 'stgoal');
      pic.innerHTML = g.icon;
      text.append(h('small', '', `★ ${s.at}`), h('b', '', g.label));
      step.append(pic, text);
    }
    road.append(bar, step);
    if (!got) next = false;
    from = s.at;
  }
  return road;
}

/** 組の札。押すと、その組で星の残っている相手を選ぶ。開いていない組は、開く星の数を出す */
function groupTabs(v: StarView, onPick: (name: string) => void): HTMLElement {
  const tabs = h('div', 'sttabs');
  const bits = (n: string) => v.opps.find((o) => o.name === n)?.bits ?? 0;
  v.groups.forEach((g, i) => {
    const b = h('button', 'sttab' + (i === v.shown ? ' on' : ''));
    b.type = 'button';
    b.disabled = !g.open;
    b.setAttribute('aria-pressed', String(i === v.shown));
    b.append(h('b', '', t('stGroup').replace('{0}', String(i + 1))));
    if (g.open) {
      const dots = h('span', 'stdots');
      for (const n of g.opps) dots.append(h('i', bits(n) === STAR_FULL ? 'full' : bits(n) ? 'won' : ''));
      b.append(dots);
    } else b.append(h('small', '', `★ ${g.at}`));
    b.onclick = () => onPick(g.opps.find((n) => !bits(n)) ?? g.opps.find((n) => bits(n) !== STAR_FULL) ?? g.opps[0]);
    tabs.append(b);
  });
  const open = promoOpen(v);
  const p = h('button', 'sttab promo' + (v.shown < 0 ? ' on' : ''));
  p.type = 'button';
  p.disabled = !open;
  p.setAttribute('aria-pressed', String(v.shown < 0));
  p.append(h('b', '', t('stPromo')), h('small', '', open ? t('stPromoOpen') : `★ ${v.need}`));
  p.onclick = () => onPick(v.promo);
  tabs.append(p);
  return tabs;
}

/** 相手の札: 絵・名前・主武器と得意な距離・星 3 つの条件 */
function rivalCard(v: StarView, name: string, onPick: (name: string) => void, fresh: number): HTMLElement {
  const o = v.opps.find((x) => x.name === name);
  const nb = npcOf(name);
  const c = h('button', 'stc' + (name === v.pick ? ' on' : '') + (o?.bits === STAR_FULL ? ' full' : ''));
  c.type = 'button';
  const title = h('span', 'stname');
  title.append(h('b', '', npcName(name)), ...(nb ? [sizeTag(nb.frame)] : []));
  const info = h('span', 'stinfo');
  info.append(title);
  if (nb) {
    const gear = h('span', 'stgear');
    const main = GAME_DATA.parts.main[nb.main];
    gear.innerHTML = partIcon(partKind('main', main), 22);
    gear.append(h('span', '', partName(nb.main, main.name)), h('small', '', rangeOf(nb)));
    info.append(gear);
  }
  if (o) info.append(starRows(o.bits, o.tasks, fresh, v.coins));
  c.append(portrait(nb, 1, 'stpic', 240), info);
  c.append(...lostTag(v, name));
  c.onclick = () => onPick(name);
  return c;
}

/**
 * 星の表。onPick は札を押したとき（その相手を次の試合に選ぶ）。anim = 勝った直後（いま付いた星を光らせる）
 */
export function starBoard(v: StarView, onPick: (name: string) => void, anim = false): HTMLElement {
  const box = h('div', 'bracket starboard');
  box.append(starRoad(v, anim), groupTabs(v, onPick));
  if (v.shown < 0) {
    box.append(promoCard(v));
    return box;
  }
  const names = v.groups[v.shown].opps;
  const grid = h('div', 'stgrid');
  grid.style.setProperty('--n', String(Math.max(3, names.length)));
  for (const n of names) grid.append(rivalCard(v, n, onPick, anim && v.fresh?.name === n ? v.fresh.bits : 0));
  box.append(grid);
  return box;
}

/** 星のリーグの見出し: リーグの名前・全体の何番目か・ステージ。選べない 8 リーグの札は並べない */
export function starHead(v: StarView): HTMLElement {
  const at = LEAGUES.indexOf(v.league);
  const box = h('div', 'sthead');
  const dots = h('span', 'stlgs');
  LEAGUES.forEach((_, i) => dots.append(h('i', i < at ? 'done' : i === at ? 'now' : '')));
  box.append(
    h('b', '', leagueName(v.league.key, v.league.name)),
    dots,
    h('small', '', stageName(v.league.stage, GAME_DATA.stages[v.league.stage]?.name ?? v.league.stage)),
  );
  return box;
}
