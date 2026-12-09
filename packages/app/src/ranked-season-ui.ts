/**
 * ランクマッチの季節の札（ADR-221）。文字より絵と数字（ADR-102）で、ゲームの表彰台として見せる:
 * - 上: 季節の旗と、締めまでの日数の時計
 * - 左: 積み木の階段 8 段（500・100・50・10・5 位までは旗、3・2・1 位は勲章）。右へ行くほど高い。
 *   今のままでもらえる段に「いま」の札が立ち、越えた段は明るく、まだ上の段は薄い
 * - 右: 今の順位を大きく、その下に最高レートと試合の数の棒（10 試合で順位に載る）
 * - 下: もらった物を棚に並べる（季節の番号つき）
 */
import { t } from './i18n';
import { h, medalIcon } from './online-ui';
import type { SeasonInfo, SeasonMedal } from './online/predict-api';

interface Step {
  /** この段に入る順位の下限（N 位まで） */
  top: number;
  medal?: SeasonMedal;
  ribbon?: string;
}

/** 勲章と飾りを、下の段（順位の大きい方）から上の段へ並べる */
function stepsOf(s: SeasonInfo): Step[] {
  const out: Step[] = [
    ...s.places.map((p) => ({ top: p.top ?? 0, ribbon: p.key })),
    ...s.tiers.map((x) => ({ top: x.top ?? 0, medal: x.medal })),
  ];
  return out.sort((a, b) => b.top - a.top);
}

export function seasonStrip(s: SeasonInfo, now: number): HTMLElement {
  const box = h('div', 'rkseason');
  box.append(banner(s, now));

  const body = h('div', 'rksbody');
  const steps = stepsOf(s);
  const mine = steps.findIndex((st) => (st.medal ? st.medal === s.medal : st.ribbon === s.ribbon));
  const stairs = h('div', 'rkstairs');
  steps.forEach((st, i) => {
    const on = i === mine;
    const cls = on ? ' on' : mine >= 0 && i < mine ? ' passed' : '';
    const c = h('div', `rkstep${cls}${st.medal ? ` m-${st.medal}` : ''}`);
    c.style.setProperty('--step', String(i));
    if (on) c.append(h('span', 'rksme', t('rsYou')));
    c.append(st.medal ? medalIcon(st.medal, 34) : pennant(st.ribbon ?? '', 30));
    const block = h('div', 'rksblock');
    block.append(h('b', '', t('rsPlaceN').replace('{0}', String(st.top))));
    c.append(block);
    c.title = st.medal ? t('rsPlaceN').replace('{0}', String(st.top)) : t('rsTopN').replace('{0}', String(st.top));
    stairs.append(c);
  });
  body.append(stairs, board(s));
  box.append(body);

  if (s.medals.length) box.append(shelf(s));
  return box;
}

/** 季節の旗と締めまでの日数 */
function banner(s: SeasonInfo, now: number): HTMLElement {
  const b = h('div', 'rksbanner');
  const flag = h('span', 'rksflag');
  flag.append(h('small', '', t('rsSeason')), h('b', '', String(s.id)));
  const days = Math.max(0, Math.ceil((s.endsAt - now) / 86_400_000));
  const clock = h('span', 'rksclock');
  clock.innerHTML = CLOCK;
  clock.append(h('b', '', String(days)), document.createTextNode(t('pwDays')));
  clock.title = `${t('pwEnds')} ${days}${t('pwDays')}`;
  b.append(flag, clock);
  return b;
}

/** 今の順位（大きく）・最高レート・試合の数の棒 */
function board(s: SeasonInfo): HTMLElement {
  const d = h('div', 'rksboard');
  const place = h('div', 'rksplace');
  place.append(h('small', '', t('rsPlace')));
  const big = h('div', 'rksbig');
  big.append(h('b', '', s.place ? String(s.place) : '–'), h('span', '', `/ ${s.ranked}`));
  place.append(big);
  d.append(place);

  const peak = h('div', 'rksstat');
  peak.append(h('span', '', t('rsPeak')), h('b', '', s.peak ? String(s.peak) : '–'));
  d.append(peak);

  const ok = s.games >= s.minGames;
  const games = h('div', `rksstat rksgames${ok ? ' ok' : ''}`);
  games.append(h('span', '', t('rsGames')), h('b', '', `${s.games} / ${s.minGames}${ok ? ' ✓' : ''}`));
  const bar = h('div', 'rksbar');
  const fill = h('i', '');
  fill.style.width = `${Math.min(1, s.games / Math.max(1, s.minGames)) * 100}%`;
  bar.append(fill);
  games.append(bar);
  d.append(games);
  return d;
}

/** もらった物の棚 */
function shelf(s: SeasonInfo): HTMLElement {
  const sh = h('div', 'rksshelf');
  sh.append(h('span', 'rksshelfname', t('rsGot')));
  const row = h('div', 'rksshelfrow');
  for (const m of s.medals.slice(-8)) {
    const g = h('span', 'rkstrophy');
    if (m.medal) g.append(medalIcon(m.medal, 26));
    else if (m.ribbon) g.append(pennant(m.ribbon, 24));
    g.append(h('small', '', `S${m.season}`));
    g.title = `${t('rsSeason')} ${m.season} · ${t('rsPeak')} ${m.peak}${m.place ? ` · ${t('rsPlaceN').replace('{0}', String(m.place))}` : ''}`;
    row.append(g);
  }
  sh.append(row);
  return sh;
}

/** 順位の飾りの旗（鍵は topN。段ごとに塗りが変わり、旗に N を書く） */
function pennant(key: string, size: number): HTMLElement {
  const n = key.replace(/^top/, '');
  const e = h('span', `rkpennant rb-${key}`);
  e.style.width = `${Math.round(size * 1.25)}px`;
  e.style.height = `${size}px`;
  e.innerHTML = `<svg viewBox="0 0 30 24" aria-hidden="true"><path class="pole" d="M4 2v21"/><path class="cloth" d="M5 3h23l-4 5.5 4 5.5H5z"/><text x="14" y="11.3" font-size="7.5" text-anchor="middle">${n}</text></svg>`;
  e.setAttribute('aria-label', t('rsTopN').replace('{0}', n));
  return e;
}

const CLOCK =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/></svg>';
