/**
 * 上の段の「対戦」と「予想・観戦」の右の枠（ADR-137）。展示台（左）と下の挑戦ボタンはガレージと同じ物を使う。
 * - 対戦: リーグのトーナメント表（倒した・次・この後）と、リーグの並び（2周目の印）
 * - 予想・観戦: 勝敗予想（オンラインのときだけ、ADR-123）と NPC どうしの観戦
 */
import type { Build, League } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { PortraitMaker, SIDE } from '@toybot/render';
import { frameName, leagueName, npcName, t, type UiKey } from './i18n';
import { DEMO, PLAY_LEAGUES } from './demo';
import type { StarView } from './star-view';
import { h } from './dom';
import { navIcon } from './nav';

/** ガレージの下に出す次の試合（リーグの何人目か、制覇後はフリー対戦） */
export interface NextMatch {
  opp: Build;
  /** 今いるリーグ（制覇後は null） */
  league: League | null;
  /** そのリーグで倒した人数 */
  beaten: number;
  /** 前回この相手に負けた */
  retry: boolean;
  /** 星のリーグ（ADR-217）なら、その様子（star-board.ts） */
  stars?: StarView;
}

/** マシンの絵（文字より絵、ADR-102・130）。px は絵の一辺（大きく出す所は大きく描く）。WebGL が使えなければ絵なしで続ける */
const makers = new Map<number, PortraitMaker | null>();
export function makerOf(px: number): PortraitMaker | null {
  if (!makers.has(px))
    try {
      makers.set(px, new PortraitMaker(px, 2));
    } catch {
      makers.set(px, null);
    }
  return makers.get(px) ?? null;
}
export function portrait(b: Build | undefined, side: 0 | 1, cls: string, px = 160): HTMLElement {
  const box = h('span', cls);
  if (!b) return box;
  const maker = makerOf(px);
  if (maker) {
    const img = document.createElement('img');
    img.alt = '';
    img.src = maker.draw(b, GAME_DATA.frames[b.frame].r, SIDE[side]);
    box.append(img);
  }
  return box;
}

/** 予想・観戦の絵に使う2台: 次の相手と、同じリーグのもう1人 */
export function rivals(next: NextMatch): [Build, Build] {
  const names = next.league?.npcs ?? [];
  const other = NPCS.find(
    (n) => n.name === names[(next.beaten + 1) % Math.max(1, names.length)] && n.name !== next.opp.name,
  );
  return [next.opp, other ?? NPCS.find((n) => n.name !== next.opp.name) ?? next.opp];
}

/** 今いるリーグの番号（全制覇の後は全部の数） */
function leagueIndex(lg: League | null): number {
  return lg ? LEAGUES.findIndex((l) => l.key === lg.key) : PLAY_LEAGUES.length;
}

/** 対戦の右下: リーグの並び（制覇・挑戦中・まだ、2周目は印） */
export function leagueRow(next: NextMatch): HTMLElement[] {
  const cur = leagueIndex(next.league);
  const row = h('div', 'lgrow');
  LEAGUES.forEach((l, i) => {
    const st = i < cur ? 'done' : i === cur && i < PLAY_LEAGUES.length ? 'now' : 'locked';
    const c = h('span', 'lgchip ' + st);
    c.append(h('b', '', leagueName(l.key, l.name)));
    c.append(
      h(
        'small',
        '',
        (l.lap === 2 ? `${t('lapTwo')} · ` : '') +
          t(st === 'done' ? 'lgDone' : st === 'now' ? 'lgNow' : i < PLAY_LEAGUES.length ? 'lgLocked' : 'demoFull'),
      ),
    );
    row.append(c);
  });
  return [h('div', 'group', t('leagues')), row];
}

/**
 * ランクマッチ（常設のレート戦）と世界大会（週1の勝ち抜き戦）の入口（ADR-183）。オフラインのときは押せず、理由を出す。
 * 体験版はサーバーにつながないので出さない（ADR-300）
 */
export function onlineEntries(hk: { ranked: (() => void) | null; cup: (() => void) | null }): HTMLElement[] {
  if (DEMO) return [];
  const btn = (cls: string, label: UiKey, sub: UiKey, go: (() => void) | null) => {
    const b = h('button', cls);
    b.append(h('b', '', t(label)), h('small', '', t(go ? sub : 'predictOff')));
    b.disabled = !go;
    b.onclick = () => go?.();
    return b;
  };
  return [
    btn('secondary vsrank', 'rkBtn', 'rkBtnSub', hk.ranked),
    btn('secondary vsrank vscup', 'cpBtn', 'cpBtnSub', hk.cup),
  ];
}

export interface WatchHooks {
  /** 勝敗予想の窓を開く（オフラインなら null） */
  predict: (() => void) | null;
  /** NPC どうしの観戦を始める */
  watch: () => void;
  /** 絵に使う2台（今のリーグの相手など） */
  pair: [Build, Build];
}

/** 予想・観戦の枠: 札ごとに大きな絵・名前・1文・ボタン1つ */
export function watchPanel(hooks: WatchHooks): HTMLElement[] {
  const card = (art: HTMLElement, title: string, note: string, btn: string, go: (() => void) | null, why?: string) => {
    const c = h('div', 'mcard' + (go ? '' : ' off'));
    const body = h('div', 'mbody');
    body.append(h('b', '', title), h('p', '', note));
    const b = h('button', 'buy', btn) as HTMLButtonElement;
    b.disabled = !go;
    if (go) b.onclick = go;
    const act = h('div', 'mact');
    act.append(b);
    if (!go && why) act.append(h('span', 'why', why));
    body.append(act);
    c.append(art, body);
    return c;
  };
  // 予想: 2台の絵と予想ポイント。観戦: 2台の絵と VS
  const pairArt = (mark: HTMLElement) => {
    const a = h('div', 'mart');
    a.append(portrait(hooks.pair[0], 0, 'mpic'), mark, portrait(hooks.pair[1], 1, 'mpic'));
    return a;
  };
  const coin = h('span', 'mmark coinmark');
  coin.innerHTML = navIcon('predict', 40);
  const watch = card(pairArt(h('span', 'mmark', 'VS')), t('watchNpc'), t('watchNpcNote'), t('watchGo'), hooks.watch);
  // 体験版はサーバーにつながないので、予想の札は出さない（ADR-300）
  if (DEMO) return [watch];
  return [
    card(pairArt(coin), t('predictCard'), t('predictNote'), t('predictOpen'), hooks.predict, t('predictOff')),
    watch,
  ];
}
