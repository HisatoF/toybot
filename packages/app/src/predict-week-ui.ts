/**
 * 週の予想ランキングと称号（ADR-222）の板。予想の窓の中に出す。
 * 文字より絵と数字（ADR-102）: 順位の丸・名前・称号の札・ポイントのひし形だけ。自分の行は縁で目立たせる。
 * 載っていない人には「あと N 票」で載る条件を数字で見せる。
 */
import { t, titleName } from './i18n';
import type { PredictLine, PredictWeekView } from './online/predict-api';

const h = <K extends keyof HTMLElementTagNameMap>(tag: K, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

/** 称号の札（鍵ごとに色が変わる。名前は i18n） */
export function titleBadge(key: string): HTMLElement {
  return h('span', `pwtitle pw-${key}`, titleName(key));
}

/** ポイントの数（ひし形＋数） */
function pts(n: number): HTMLElement {
  const s = h('span', 'pwpts');
  s.append(h('i', 'pt'), document.createTextNode(String(n)));
  return s;
}

function row(l: PredictLine): HTMLElement {
  const r = h('div', `pwrow${l.me ? ' me' : ''}`);
  r.append(h('b', `pwrank${l.rank && l.rank <= 3 ? ` r${l.rank}` : ''}`, l.rank ? String(l.rank) : '–'));
  const who = h('span', 'pwname', l.name);
  r.append(who);
  if (l.title) r.append(titleBadge(l.title));
  const hit = h('span', 'pwhit', `${l.hits}/${l.votes}`);
  hit.title = t('pwHits');
  r.append(hit, pts(l.points));
  return r;
}

/** 週の予想ランキングの板。view がなければ（つながらない）何も出さない */
export function predictWeekBoard(v: PredictWeekView | null, now: number): HTMLElement | null {
  if (!v) return null;
  const box = h('section', 'pweek');
  const head = h('div', 'pwhead');
  head.append(h('h3', 'predh', t('pwTitle')));
  if (v.myTitle) head.append(titleBadge(v.myTitle));
  const left = h('span', 'pwleft', `${t('pwEnds')} ${days(v.endsAt - now)}`);
  head.append(left);
  box.append(head);
  const shown = v.top.slice(0, 5);
  if (!shown.length) box.append(h('p', 'prednote', t('pwEmpty')));
  for (const l of shown) box.append(row(l));
  // 5 位より下の自分・まだ載っていない自分
  if (v.mine && !shown.some((l) => l.me)) box.append(row(v.mine));
  if (v.mine?.rank === 0 || !v.mine)
    box.append(h('p', 'pwneed', `${t('pwNeed')} ${Math.max(0, v.minVotes - (v.mine?.votes ?? 0))}${t('pwNeed2')}`));
  return box;
}

/** 残り時間を「N日」か「N時間」で */
function days(ms: number): string {
  const hrs = Math.max(0, Math.ceil(ms / 3_600_000));
  return hrs >= 24 ? `${Math.ceil(hrs / 24)}${t('pwDays')}` : `${hrs}${t('pwHours')}`;
}
