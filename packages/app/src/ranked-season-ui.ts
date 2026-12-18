/**
 * ランクマッチの季節のカード（ADR-221）。文字より絵と数字（ADR-102）、窓の幅（640px）に収まる大きさ:
 * - 左: 今のままでもらえる報酬のエンブレムを大きく（勲章か順位の旗）。順位に載っていなければ鍵
 * - 右: 季節の番号と締めまでの日数、今の順位を大きく、次の段まで「あと N 位」
 * - その下に 8 段の報酬の道（500 位 → 1 位）。越えた段は色、今の段は輪、まだの段は影
 * - いちばん下に最高レートと試合の数の棒、もらった物
 * - 道の下に、順位の限定の見た目（ADR-277）: 絵と「トップ N」。今の順位で届く物は色、まだの物は影
 */
import { SHOP } from '@toybot/data';
import { drawEmblem, drawPattern } from '@toybot/render';
import { emblemName, patternName, t } from './i18n';
import { h } from './dom';
import { medalIcon } from './online-ui';
import { pennant } from './rank-pennant';
import type { SeasonInfo, SeasonMedal } from './online/predict-api';

interface Step {
  /** この段に入る順位（N 位まで） */
  top: number;
  medal?: SeasonMedal;
  ribbon?: string;
}

/** 報酬の段を、下（順位の大きい方）から上へ */
function stepsOf(s: SeasonInfo): Step[] {
  return [
    ...s.places.map((p) => ({ top: p.top ?? 0, ribbon: p.key })),
    ...s.tiers.map((x) => ({ top: x.top ?? 0, medal: x.medal })),
  ].sort((a, b) => b.top - a.top);
}

const prize = (st: Step, size: number): HTMLElement =>
  st.medal ? medalIcon(st.medal, size) : pennant(st.ribbon ?? '', size);

export function seasonStrip(s: SeasonInfo, now: number): HTMLElement {
  const steps = stepsOf(s);
  const mine = steps.findIndex((st) => (st.medal ? st.medal === s.medal : st.ribbon === s.ribbon));
  const cur = steps[mine];
  const box = h('div', `rkseason${cur ? ` g-${cur.medal ?? cur.ribbon}` : ' g-none'}`);

  // 左: エンブレム
  const emb = h('div', 'rksemb');
  const plate = h('div', 'rksplate');
  if (cur) plate.append(prize(cur, cur.medal ? 56 : 44));
  else plate.innerHTML = LOCK;
  emb.append(plate);
  emb.append(h('b', 'rksembname', cur ? stepName(cur) : t('rsUnranked')));
  box.append(emb);

  // 右: 順位と道
  const main = h('div', 'rksmain');
  const head = h('div', 'rkshead');
  head.append(h('span', 'rksid', `${t('rsSeason')} ${s.id}`));
  const days = Math.max(0, Math.ceil((s.endsAt - now) / 86_400_000));
  const clock = h('span', 'rksclock');
  clock.innerHTML = CLOCK;
  clock.append(document.createTextNode(`${days}${t('pwDays')}`));
  clock.title = `${t('pwEnds')} ${days}${t('pwDays')}`;
  head.append(clock);
  main.append(head);

  const place = h('div', 'rksplace');
  if (s.place) {
    place.append(
      h('b', '', String(s.place)),
      h('span', 'rksunit', t('rsPlaceUnit')),
      h('span', 'rksof', `/ ${s.ranked}`),
    );
  } else {
    place.append(h('b', 'none', '–'));
  }
  const next = nextGoal(s, steps, mine);
  if (next) place.append(next);
  main.append(place);

  const road = h('div', 'rksroad');
  steps.forEach((st, i) => {
    const c = h('span', `rksnode${i === mine ? ' on' : mine >= 0 && i < mine ? ' got' : ''}`);
    c.append(prize(st, i === mine ? 26 : 18));
    c.title = stepName(st);
    road.append(c);
  });
  main.append(road);
  const gifts = limitedLooks(s);
  if (gifts) main.append(gifts);

  const foot = h('div', 'rksfoot');
  const peak = h('span', 'rksstat');
  peak.append(document.createTextNode(t('rsPeak')), h('b', '', s.peak ? String(s.peak) : '–'));
  const ok = s.games >= s.minGames;
  const games = h('span', `rksstat rksgames${ok ? ' ok' : ''}`);
  const bar = h('i', 'rksbar');
  const fill = h('i', '');
  fill.style.width = `${Math.min(1, s.games / Math.max(1, s.minGames)) * 100}%`;
  bar.append(fill);
  games.append(document.createTextNode(t('rsGames')), bar, h('b', '', `${s.games}/${s.minGames}`));
  foot.append(peak, games);
  if (s.medals.length) {
    const got = h('span', 'rksgot');
    got.title = t('rsGot');
    for (const m of s.medals.slice(-5)) {
      const g = h('span', 'rkstrophy');
      if (m.medal) g.append(medalIcon(m.medal, 18));
      else if (m.ribbon) g.append(pennant(m.ribbon, 16));
      g.title = `${t('rsSeason')} ${m.season}${m.place ? ` · ${t('rsPlaceN').replace('{0}', String(m.place))}` : ''} · ${t('rsPeak')} ${m.peak}`;
      got.append(g);
    }
    foot.append(got);
  }
  main.append(foot);
  box.append(main);
  return box;
}

/** 「あと N 位で [次の段]」。順位に載っていなければ「あと N 試合」 */
function nextGoal(s: SeasonInfo, steps: Step[], mine: number): HTMLElement | undefined {
  const e = h('span', 'rksnext');
  if (!s.place) {
    const n = Math.max(0, s.minGames - s.games);
    e.append(document.createTextNode(t('rsNeedGames').replace('{0}', String(n))));
    return e;
  }
  const up = steps[mine + 1] ?? (mine < 0 ? steps.find((st) => st.top < s.place!) : undefined);
  if (!up) return undefined;
  e.append(document.createTextNode(t('rsNextUp').replace('{0}', String(s.place - up.top))), prize(up, 18));
  return e;
}

/** 絵の見本の色（どのマシンにも付くので、生成りの地に紺で描く） */
const GIFT_C1 = '#F1EDE2';
const GIFT_C2 = '#3A3F55';
/** 絵の高さ（画素。表示はこの半分） */
const GIFT = 44;

/** 順位の限定の見た目（ADR-277）。季節の締めに N 位以内ならもらえる。店の表から読む */
function limitedLooks(s: SeasonInfo): HTMLElement | undefined {
  const items = Object.entries(SHOP.looks ?? {})
    .flatMap(([key, it]) => (it.rank === undefined ? [] : [{ key, rank: it.rank }]))
    .sort((a, b) => b.rank - a.rank);
  if (!items.length) return undefined;
  const row = h('div', 'rksgifts');
  row.append(h('span', 'rksgiftlabel', t('rsLimited')));
  for (const { key, rank } of items) {
    const [kind, name = ''] = key.split('.');
    const pat = kind === 'pat';
    const g = h('span', `rksgift${s.place && s.place <= rank ? ' on' : ''}`);
    const cv = document.createElement('canvas');
    cv.width = pat ? GIFT * 2 : GIFT;
    cv.height = GIFT;
    const c = cv.getContext('2d');
    if (c && pat) drawPattern(c, GIFT * 2, GIFT, name, GIFT_C1, GIFT_C2);
    else if (c) {
      c.fillStyle = GIFT_C1;
      c.fillRect(0, 0, GIFT, GIFT);
      drawEmblem(c, GIFT, name, GIFT_C2);
    }
    g.append(cv, pennant(`top${rank}`, 18));
    g.title = `${pat ? patternName(name) : emblemName(name)} · ${t('lookRankHow').replace('{0}', String(rank))}`;
    row.append(g);
  }
  return row;
}

const stepName = (st: Step): string =>
  st.medal ? t('rsPlaceN').replace('{0}', String(st.top)) : t('rsTopN').replace('{0}', String(st.top));

const CLOCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>';
const LOCK =
  '<svg class="rkslock" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>';
