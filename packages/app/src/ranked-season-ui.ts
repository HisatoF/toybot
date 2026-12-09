/**
 * ランクマッチの季節の札（ADR-221）。文字より絵と数字（ADR-102）:
 * 勲章 3 つ（銅・銀・金）と、それぞれに要る最高レート。今のままで届く勲章を光らせ、届かない物は薄く。
 * 試合の数は「N / 10」、足りれば ✓。もらった勲章は小さく並べる（季節の番号つき）。
 */
import { t } from './i18n';
import { h, medalIcon } from './online-ui';
import type { SeasonInfo } from './online/predict-api';

export function seasonStrip(s: SeasonInfo, now: number): HTMLElement {
  const box = h('div', 'rkseason');
  const head = h('div', 'rkshead');
  head.append(h('b', '', `${t('rsSeason')} ${s.id}`));
  const days = Math.max(0, Math.ceil((s.endsAt - now) / 86_400_000));
  head.append(h('span', 'rksleft', `${t('pwEnds')} ${days}${t('pwDays')}`));
  box.append(head);

  const row = h('div', 'rksrow');
  // 下の段から並べる（銅 → 銀 → 金）
  for (const tier of [...s.tiers].reverse()) {
    const on = s.medal === tier.medal;
    const reached = s.peak >= tier.rating;
    const c = h('div', `rkstier${on ? ' on' : reached ? ' hit' : ''}`);
    c.append(medalIcon(tier.medal, 30), h('b', '', String(tier.rating)));
    c.title = `${t('rsPeak')} ${tier.rating}`;
    row.append(c);
  }
  const nums = h('div', 'rksnums');
  const peak = h('span', '', `${t('rsPeak')} `);
  peak.append(h('b', '', s.peak ? String(s.peak) : '–'));
  const ok = s.games >= s.minGames;
  const games = h('span', ok ? 'ok' : '', `${t('rsGames')} `);
  games.append(h('b', '', `${s.games} / ${s.minGames}${ok ? ' ✓' : ''}`));
  nums.append(peak, games);
  row.append(nums);
  box.append(row);

  if (s.medals.length) {
    const got = h('div', 'rksgot');
    got.append(h('span', '', t('rsGot')));
    for (const m of s.medals.slice(-6)) {
      const g = h('span', 'rksmedal');
      g.append(medalIcon(m.medal, 20), document.createTextNode(`S${m.season}`));
      g.title = `${t('rsSeason')} ${m.season} · ${t('rsPeak')} ${m.peak}`;
      got.append(g);
    }
    box.append(got);
  }
  return box;
}
