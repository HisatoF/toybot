/**
 * 上の段の「対戦」と「予想・観戦」の右の枠（ADR-137）。展示台（左）と下の挑戦ボタンはガレージと同じ物を使う。
 * - 対戦: リーグのトーナメント表（倒した・次・この後）と、リーグの並び（2周目の印）
 * - 予想・観戦: 勝敗予想（オンラインのときだけ、ADR-123）と NPC どうしの観戦
 */
import type { Build, League } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { PortraitMaker, SIDE } from '@toybot/render';
import { frameName, leagueName, npcName, t } from './i18n';

/** ガレージの下に出す次の試合（リーグの何人目か、制覇後はフリー対戦） */
export interface NextMatch {
  opp: Build;
  /** 今いるリーグ（制覇後は null） */
  league: League | null;
  /** そのリーグで倒した人数 */
  beaten: number;
  /** 前回この相手に負けた */
  retry: boolean;
}

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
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
  return lg ? LEAGUES.findIndex((l) => l.key === lg.key) : LEAGUES.length;
}

/**
 * 対戦の左: リーグのトーナメント表（勝ち抜き。下の自分から1人ずつ倒して上の優勝へ登る、ADR-096）。
 * 相手の順はリーグの並びどおり。倒した所まで道を色で塗り、次の相手を光らせる。
 */
export function bracket(next: NextMatch, me: Build): HTMLElement {
  const box = h('div', 'bracket');
  const lg = next.league;
  if (!lg) {
    box.append(h('div', 'lclear', t('allClear')));
    return box;
  }
  const top = h('div', 'bktop');
  top.append(h('span', 'crown', '👑'), h('b', '', leagueName(lg.key, lg.name)), h('span', '', t('bkChamp')));
  box.append(top);
  // 上（決勝）から下（1戦目）へ並べ、いちばん下に自分
  [...lg.npcs].reverse().forEach((name, ri) => {
    const i = lg.npcs.length - 1 - ri;
    const st = i < next.beaten ? 'done' : i === next.beaten ? 'now' : 'later';
    const b = NPCS.find((n) => n.name === name);
    const row = h('div', 'bkrow ' + st);
    const card = h('div', 'bkcard');
    const pic = portrait(b, 1, 'lpic');
    pic.append(h('span', 'lmark', st === 'done' ? '✓' : String(i + 1)));
    const tx = h('span', 'bktx');
    tx.append(
      h('b', '', npcName(name)),
      h('span', 'lsub', b ? frameName(b.frame, GAME_DATA.frames[b.frame].name) : ''),
    );
    card.append(
      pic,
      tx,
      h('span', 'lst', t(st === 'done' ? 'ladderBeat' : st === 'now' ? 'ladderNext' : 'ladderLater')),
    );
    if (st === 'now' && next.retry) card.append(h('span', 'retry', t('lostLast')));
    row.append(h('span', 'bkline'), card);
    box.append(row);
  });
  const mine = h('div', 'bkrow me');
  const card = h('div', 'bkcard');
  const tx = h('span', 'bktx');
  tx.append(h('b', '', me.name), h('span', 'lsub', frameName(me.frame, GAME_DATA.frames[me.frame].name)));
  card.append(portrait(me, 0, 'lpic'), tx);
  mine.append(h('span', 'bkline'), card);
  box.append(mine);
  return box;
}

/** 対戦の右下: リーグの並び（制覇・挑戦中・まだ、2周目は印） */
export function leagueRow(next: NextMatch): HTMLElement[] {
  const cur = leagueIndex(next.league);
  const row = h('div', 'lgrow');
  LEAGUES.forEach((l, i) => {
    const st = i < cur ? 'done' : i === cur ? 'now' : 'locked';
    const c = h('span', 'lgchip ' + st);
    c.append(h('b', '', leagueName(l.key, l.name)));
    c.append(
      h(
        'small',
        '',
        (l.lap === 2 ? `${t('lapTwo')} · ` : '') + t(st === 'done' ? 'lgDone' : st === 'now' ? 'lgNow' : 'lgLocked'),
      ),
    );
    row.append(c);
  });
  return [h('div', 'group', t('leagues')), row];
}

export interface WatchHooks {
  /** 勝敗予想の窓を開く（オフラインなら null） */
  predict: (() => void) | null;
  /** NPC どうしの観戦を始める */
  watch: () => void;
  /** 絵に使う2台（今のリーグの相手など） */
  pair: [Build, Build];
}

const BIG_ICON = {
  predict:
    '<svg viewBox="0 0 24 24" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="6"/><path d="M9 6v6M7 8h4"/><path d="M15.5 9.5a6 6 0 1 1-6 6"/></svg>',
};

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
  // 予想: 2台の絵とコイン。観戦: 2台の絵と VS
  const pairArt = (mark: HTMLElement) => {
    const a = h('div', 'mart');
    a.append(portrait(hooks.pair[0], 0, 'mpic'), mark, portrait(hooks.pair[1], 1, 'mpic'));
    return a;
  };
  const coin = h('span', 'mmark coinmark');
  coin.innerHTML = BIG_ICON.predict;
  return [
    card(pairArt(coin), t('predictCard'), t('predictNote'), t('predictOpen'), hooks.predict, t('predictOff')),
    card(pairArt(h('span', 'mmark', 'VS')), t('watchNpc'), t('watchNpcNote'), t('watchGo'), hooks.watch),
  ];
}
