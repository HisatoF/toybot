/**
 * ランクマッチの季節の札（ADR-221）。文字より絵と数字（ADR-102）:
 * 報酬は季節の順位だけで 8 段（1・2・3 位は勲章 金・銀・銅、5・10・50・100・500 位までは飾り）。
 * 上の段は勲章 3 つ、下の段は飾り 5 つと今の順位。どちらも左から右へ上がっていく並び。
 * 今のままでもらえる物を光らせ、ほかは薄く。試合の数は「N / 10」、足りれば ✓。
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
    const need = t('rsPlaceN').replace('{0}', String(tier.top ?? tier.pct));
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
  for (const p of [...s.places].reverse()) {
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
      g.title = `${t('rsSeason')} ${m.season} · ${t('rsPeak')} ${m.peak}${m.place ? ` · ${t('rsPlaceN').replace('{0}', String(m.place))}` : ''}`;
      got.append(g);
    }
    box.append(got);
  }
  return box;
}

/** 順位の飾りの札（鍵は topN。段ごとに縁の色が変わる） */
function ribbonChip(key: string, small = false): HTMLElement {
  const n = key.replace(/^top/, '');
  return h('span', `rkribbon rb-${key}${small ? ' sm' : ''}`, t('rsTopN').replace('{0}', n));
}
