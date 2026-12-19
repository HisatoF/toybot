/**
 * 週の予想ランキングと称号（ADR-222）の板。予想の窓の中に出す。
 * 文字より絵と数字（ADR-102）: 順位の丸・名前・称号の札・ポイントのひし形だけ。自分の行は縁で目立たせる。
 * 載っていない人には「あと N 票」で載る条件を数字で見せる。
 */
import { GAME_DATA, SHOP } from '@toybot/data';
import { pointItems } from '@toybot/economy';
import type { Slot } from '@toybot/types';
import { itemName, t, titleName } from './i18n';
import { chassisKind, partIcon, partKind } from './part-icons';
import type { PredictLine, PredictWeekView } from './online/predict-api';
import { h } from './dom';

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

/**
 * 予想ポイントで交換する品の棚（予想専用の癖パーツ ADR-222、ワンオフ機体の車体とそろいの武器 ADR-281）。絵・名前・ポイントの値段・交換のボタン。
 * 足りないときは「あと N」で押せない。持っている物は ✓
 */
export function pointShelf(points: number, owned: readonly string[], trade: (key: string) => void): HTMLElement {
  const box = h('section', 'pwshop');
  box.append(h('h3', 'predh', t('pwShop')));
  const row = h('div', 'pwitems');
  for (const key of pointItems(SHOP)) {
    const [slot, k] = key.split('.') as [Slot | 'chassis', string];
    const chassis = slot === 'chassis' ? GAME_DATA.chassis[k] : undefined,
      part = slot === 'chassis' ? undefined : GAME_DATA.parts[slot]?.[k];
    const mark = chassis ? chassisKind(chassis, GAME_DATA.parts) : part && partKind(slot, part);
    if (!mark) continue;
    const cost = SHOP.items[key]!.points!;
    const has = owned.includes(key);
    const it = h('div', `pwitem${has ? ' own' : ''}`);
    const ic = h('span', 'pwic');
    ic.innerHTML = partIcon(mark, 28);
    it.append(ic, h('b', 'pwiname', itemName(key)));
    it.title = (chassis ?? part)?.d ?? '';
    const price = h('span', 'pwpts');
    price.append(h('i', 'pt'), document.createTextNode(String(cost)));
    it.append(price);
    const b = h('button', has ? 'ghost' : 'secondary', has ? `✓ ${t('pwOwned')}` : t('lookTrade'));
    if (!has && points < cost) {
      b.textContent = `${t('lookShort')}${cost - points}`;
      b.disabled = true;
    }
    if (has) b.disabled = true;
    b.onclick = () => trade(key);
    it.append(b);
    row.append(it);
  }
  box.append(row);
  return box;
}
