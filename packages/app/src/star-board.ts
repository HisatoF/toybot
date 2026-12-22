/**
 * 星のリーグの表（ADR-217）。ラジコン以降は、トーナメント表（bracket.ts）の代わりにこれを出す。
 * - 上に星の道: 節目ごとにもらえる品と、そこまでの棒（ADR-295）
 * - 相手は組に分け、1 画面には 1 組だけ出す。札を押すとその相手を次の試合に選ぶ（開いた組の中では好きな順に戦える）
 * - 札には絵・名前と、星 3 つの条件を 1 行ずつ書く（組に分けて札が大きいので、選ぶ前に読み比べられる）
 * - 右端に昇格戦の札。星が need 個たまるまで鍵がかかり、勝つともらえる品を見せる
 * 星の計算は economy（stars.ts）、見せる様子は star-view.ts。ここは描くだけ。
 */
import type { Build, StarTask } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { STAR_FIRST, STAR_FULL, countStars } from '@toybot/economy';
import { promoOpen, roadOf, type RoadStep, type StarView } from './star-view';
import { portrait } from './menu-panels';
import { itemName, leagueName, npcName, partName, stageName, t, type UiKey } from './i18n';
import { h } from './dom';
import { rangeOf } from './range-word';
import { chassisKind, partIcon, partKind } from './part-icons';
import { sizeTag } from './size-tag';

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

/** 条件の文の前に置く取り方の絵（24 の枠、線の絵） */
const TASK_ICON: Record<'first' | StarTask, string> = {
  // 旗: 初めて勝つ
  first: '<path d="M8 19V5"/><path d="M8 5h8l-2 3 2 3H8"/>',
  // ハート: 体力を残す
  hp50: '<path d="M12 18s-6-3.6-6-8a3 3 0 0 1 6-1 3 3 0 0 1 6 1c0 4.4-6 8-6 8z"/>',
  // 目: 読み勝ち
  read: '<path d="M4 12s3-5 8-5 8 5 8 5-3 5-8 5-8-5-8-5z"/><circle cx="12" cy="12" r="2"/>',
  // 時計: 早く勝つ
  quick: '<circle cx="12" cy="13" r="6"/><path d="M12 10v3l2 1M10 4h4"/>',
  // ひび: ノックアウト
  ko: '<path d="M12 4l-2 5 4 2-3 5"/><path d="M6 8l3 2M18 8l-3 2M7 17l3-2M17 17l-3-2"/>',
  // 宝石: 拾い物
  loot: '<path d="M7 6h10l3 4-8 9-8-9z"/><path d="M4 10h16M10 6l2 13 2-13"/>',
  // 入れ替え: 前と違う主武器
  newMain: '<path d="M6 9h11l-3-3M18 15H7l3 3"/>',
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

/** 相手 1 人の星 3 つと、その条件（fresh = いま付いた印）。1 行に 1 つ、星・取り方の絵・短い文（ADR-295） */
export function starRows(bits: number, tasks: readonly [StarTask, StarTask], fresh = 0, coins = 0): HTMLElement {
  const box = h('span', 'stars');
  let n = 0;
  (['first', ...tasks] as const).forEach((k, i) => {
    const bit = i === 0 ? STAR_FIRST : 2 << (i - 1);
    const got = !!(bits & bit);
    const line = h('span', 'stline' + (got ? ' got' : ''));
    const icon = h('i', 'sticon');
    icon.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${TASK_ICON[k]}</svg>`;
    line.append(starIcon(got, !!(fresh & bit), fresh & bit ? n++ : 0), icon, h('span', '', t(TASK_TEXT[k])));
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

const npcOf = (name: string): Build | undefined => NPCS.find((x) => x.name === name);

/** かけら（宝石）と固定シール（錠）の絵 */
const GOODS = {
  shards: '<path d="M12 3l6 7-6 11-6-11z"/><path d="M6 10h12M12 3l-2 7 2 11 2-11z"/>',
  locks: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
};

/** 節目の品の絵と名前。items は店の鍵 */
function goods(s: RoadStep, items: readonly string[]): { icon: string; label: string } {
  const [key] = items;
  if (key) {
    const [slot, k] = key.split('.') as ['main' | 'sub' | 'device' | 'chassis', string];
    const c = slot === 'chassis' ? GAME_DATA.chassis[k] : undefined;
    const icon = c
      ? partIcon(chassisKind(c, GAME_DATA.parts), 24)
      : partIcon(partKind(slot, GAME_DATA.parts[slot as 'main'][k]), 24);
    return { icon, label: items.map(itemName).join('・') };
  }
  const kind = s.shards ? 'shards' : 'locks';
  return {
    icon: `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true">${GOODS[kind]}</svg>`,
    label: `${t(kind === 'shards' ? 'stShard' : 'stLock')} ×${s[kind] ?? 0}`,
  };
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

/** 相手の札: 絵・名前・主武器と得意な距離・星 3 つの条件。昇格戦の相手は星の代わりに、勝つともらえる品 */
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
  else if (v.prize.length) {
    const pr = h('span', 'stprize big');
    const g = goods({ at: v.need }, v.prize);
    pr.innerHTML = g.icon;
    pr.prepend(h('small', '', t('stWin')));
    pr.append(h('b', '', g.label));
    info.append(pr);
  }
  c.append(portrait(nb, 1, 'stpic', 240), info);
  if (v.lost?.name === name)
    c.append(h('span', 'stlost', v.lost.run > 1 ? t('stLostRun').replace('{0}', String(v.lost.run)) : t('stLost')));
  c.onclick = () => onPick(name);
  return c;
}

/**
 * 星の表。onPick は札を押したとき（その相手を次の試合に選ぶ）。anim = 勝った直後（いま付いた星を光らせる）
 */
export function starBoard(v: StarView, onPick: (name: string) => void, anim = false): HTMLElement {
  const box = h('div', 'bracket starboard');
  const names = v.shown < 0 ? [v.promo] : v.groups[v.shown].opps;
  const grid = h('div', 'stgrid' + (v.shown < 0 ? ' solo' : ''));
  grid.style.setProperty('--n', String(v.shown < 0 ? 1 : Math.max(3, names.length)));
  for (const n of names) grid.append(rivalCard(v, n, onPick, anim && v.fresh?.name === n ? v.fresh.bits : 0));
  box.append(starRoad(v, anim), groupTabs(v, onPick), grid);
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
