/**
 * 体験版の終わりの画面（ADR-300）。最後のリーグに勝った後の「リーグ戦」の画面に出す。
 * 次のリーグの相手の絵と、製品版の量（体験版 → 製品版の数字、データから数える）、次の一手のボタンだけ。
 */
import { LEAGUES, NPCS, SHOP } from '@toybot/data';
import { DEMO_LEAGUES } from './demo';
import { h } from './dom';
import { leagueName, t, type UiKey } from './i18n';
import { portrait } from './menu-panels';

/** 体験版と製品版の量（リーグ・相手・車体と武装） */
export function demoCounts(): { label: UiKey; demo: number; full: number }[] {
  const mine = LEAGUES.slice(0, DEMO_LEAGUES);
  const gear = Object.entries(SHOP.items).filter(
    ([k]) => /^(chassis|main|sub|device)\./.test(k) && !k.endsWith('.none'),
  );
  const got = gear.filter(([, it]) => it.points == null && (it.reward ?? it.league) < DEMO_LEAGUES);
  return [
    { label: 'demoLeagues', demo: mine.length, full: LEAGUES.length },
    { label: 'demoRivals', demo: mine.flatMap((l) => l.npcs).length, full: NPCS.length },
    { label: 'demoParts', demo: got.length, full: gear.length },
  ];
}

export interface DemoEndHooks {
  /** ストアページを開く（App ID がまだなければ null で、ボタンを出さない） */
  store: (() => void) | null;
  garage: () => void;
  free: () => void;
  /** 今の構成で出撃できるか */
  ok: boolean;
}

export function demoEnd(hk: DemoEndHooks): HTMLElement {
  const next = LEAGUES[DEMO_LEAGUES];
  const box = h('div', 'demoend');
  h('h2', '', t('demoEndTitle'), box);
  const faces = h('div', 'defaces', '', box);
  for (const n of next.npcs.slice(0, 5))
    faces.append(
      portrait(
        NPCS.find((x) => x.name === n),
        1,
        'deface',
        320,
      ),
    );
  h('p', '', t('demoEndNote').replace('{0}', leagueName(next.key, next.name)), box);
  const nums = h('div', 'denums', '', box);
  for (const c of demoCounts()) {
    const d = h('div', 'denum', '', nums);
    h('span', '', t(c.label), d);
    const v = h('b', '', '', d);
    v.append(h('small', '', `${c.demo} → `), String(c.full));
  }
  h('p', 'deonline', `＋ ${t('demoOnline')}`, box);
  const act = h('div', 'vsact', '', box);
  const btn = (cls: string, label: UiKey, route: string, go: () => void, off = false) => {
    const b = h('button', cls, t(label), act) as HTMLButtonElement;
    b.type = 'button';
    b.dataset.route = route;
    b.disabled = off;
    b.onclick = go;
  };
  btn('secondary', 'prepGarage', 'garage', hk.garage);
  btn(hk.store ? 'secondary' : 'primary', 'freeFight', 'free', hk.free, !hk.ok);
  if (hk.store) btn('primary', 'demoWish', 'store', hk.store);
  if (!hk.ok) h('span', 'why', t('overW'), box);
  return box;
}
