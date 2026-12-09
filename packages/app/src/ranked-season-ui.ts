/**
 * ランクマッチの季節の札（ADR-221）。文字より絵と数字（ADR-102）:
 * 勲章 3 つ（銅・銀・金）と、それぞれに要る順位（上位 N%）。勲章も飾りも季節の順位だけで決まる（レートのしきい値はない）。
 * 今のままでもらえる勲章を光らせ、届かない物は薄く。試合の数は「N / 10」、足りれば ✓。
 * 下の段は順位の飾り（1 位・トップ 10）と今の順位。
 * もらった勲章と飾りは小さく並べる（季節の番号つき）。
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
    const c = h('div', `rkstier${s.medal === tier.medal ? ' on' : ''}`);
    const need = tier.pct != null ? t('rsTopPct').replace('{0}', String(tier.pct)) : `${tier.top}${t('rsPlaceSuffix')}`;
    c.append(medalIcon(tier.medal, 30), h('b', '', need));
    c.title = `${t('rsPlace')} ${need}`;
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

  // 順位の飾りと今の順位（季節の最高レートで並べた順位。試合が足りれば載る）
  const pr = h('div', 'rksrow rksplaces');
  for (const p of s.places) {
    const c = ribbonChip(p.key);
    if (s.ribbon === p.key) c.classList.add('on');
    pr.append(c);
  }
  const now2 = h('div', 'rksnums');
  const at = h('span', '', `${t('rsPlace')} `);
  at.append(h('b', '', s.place ? `${s.place}` : '–'), document.createTextNode(` / ${s.ranked}`));
  now2.append(at);
  pr.append(now2);
  box.append(pr);

  if (s.medals.length) {
    const got = h('div', 'rksgot');
    got.append(h('span', '', t('rsGot')));
    for (const m of s.medals.slice(-6)) {
      const g = h('span', 'rksmedal');
      if (m.medal) g.append(medalIcon(m.medal, 20));
      if (m.ribbon) g.append(ribbonChip(m.ribbon, true));
      g.append(document.createTextNode(`S${m.season}`));
      g.title = `${t('rsSeason')} ${m.season} · ${t('rsPeak')} ${m.peak}${m.place ? ` · ${m.place}${t('rsPlaceSuffix')}` : ''}`;
      got.append(g);
    }
    box.append(got);
  }
  return box;
}

/** 順位の飾りの札（鍵ごとに塗りが変わる。名前は i18n） */
function ribbonChip(key: string, small = false): HTMLElement {
  return h('span', `rkribbon rb-${key}${small ? ' sm' : ''}`, t(RIBBON[key] ?? 'rsTop10'));
}
const RIBBON: Record<string, 'rsChamp' | 'rsTop10'> = {
  champ: 'rsChamp',
  top10: 'rsTop10',
};
