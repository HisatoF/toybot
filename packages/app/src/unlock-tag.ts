/**
 * まだ手に入らない品の札: 錠前の絵と「入手先: 〔達成条件〕」（ADR-176）。
 * 店・ガレージの一覧・特殊チップの棚で同じ物を使う（言い方と見た目を 1 か所で決める）。
 * 条件は 4 つ: そのリーグに上がると店に並ぶ（locked）／そのリーグを勝ち抜くともらえる（reward）／星の節目でもらえる（ADR-295）／予想ポイントで交換（ADR-222）。
 */
import { LEAGUES, SHOP } from '@toybot/data';
import { fullOnly } from './demo';
import { leagueName, t } from './i18n';
import type { ShopAccess } from './shop-access';

/** 星の節目でもらえる品なら、その星の数（ADR-295） */
const goalAt = (key: string): number | undefined =>
  LEAGUES.flatMap((l) => l.stars?.goals ?? []).find((g) => g.item === key)?.at;

/** 錠前の絵（文字の色に合わせる） */
export const LOCK_SVG =
  '<svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>';

/** 達成条件の言葉（「ゼンマイリーグに上がる」「ゼンマイリーグを勝ち抜く」） */
export function unlockText(shop: ShopAccess, key: string): string {
  if (fullOnly(key)) return t('demoFull');
  // 予想専用の品（ADR-222）: 勝敗予想の予想ポイントで交換
  const pts = SHOP.items[key]?.points;
  if (pts != null) return t('getPoints').replace('{0}', String(pts));
  const lg = LEAGUES[shop.league(key)];
  const name = lg ? leagueName(lg.key, lg.name) : '';
  const at = goalAt(key);
  if (at != null) return t('getStars').replace('{0}', name).replace('{1}', String(at));
  return shop.state(key) === 'reward' ? t('getClear').replace('{0}', name) : t('getReach').replace('{0}', name);
}

/** 錠前＋「入手先: 〔達成条件〕」の札 */
export function unlockTag(shop: ShopAccess, key: string): HTMLElement {
  const e = document.createElement('span');
  e.className = 'ptag lock' + (shop.state(key) === 'reward' ? ' reward' : '');
  const ic = document.createElement('i');
  ic.className = 'lockic';
  ic.innerHTML = LOCK_SVG;
  e.append(ic, `${t('getFrom')}${unlockText(shop, key)}`);
  return e;
}
