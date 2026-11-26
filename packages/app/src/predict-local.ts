/**
 * ひとりで遊ぶ勝敗予想（サーバーにつながないとき）。NPC どうしの試合を1つ出し、勝つと思う方に賭けて観戦する。
 * - 倍率は、その2台・そのステージを手元で何試合か計算した勝率から決める（胴元の取り分 rules.betTake を引く）。
 *   どちらに賭けても期待値は同じなので、コインを増やす抜け道にはならない。当てる楽しみと、相手を見る目のための遊び
 * - オンラインの予想（プレイヤーどうしで分け合う方式、ADR-007・123）とは別物。つないでいるときは出さない
 * - 見せるのは姿・名前・型の一言・倍率だけ（オンラインと同じく、作戦の中身は出さない）
 */
import { GAME_DATA } from '@toybot/data';
import { sim } from '@toybot/engine';
import type { Build, StageKey } from '@toybot/types';
import { getLang, npcName, stageName, t } from './i18n';
import { portrait } from './menu-panels';

export const STAKES = [10, 50, 100, 200];
/** 勝率を見積もる試合の数 */
const TRIALS = 24;

export interface LocalCard {
  a: Build;
  b: Build;
  stage: StageKey;
  /** [A が勝ったときの倍率, B が勝ったときの倍率] */
  odds: [number, number];
}

/** 勝率 p の側の倍率: 取り分を引いた公平な倍率を、1.1〜9.9 に収めて小数1桁に */
export function oddsFor(p: number, take: number): number {
  return Math.round(Math.min(9.9, Math.max(1.1, (1 - take) / Math.max(p, 0.01))) * 10) / 10;
}

/** 2台とステージから倍率を見積もる（決まった種で TRIALS 試合。引き分けは半分ずつに数える） */
export function estimateOdds(a: Build, b: Build, stage: StageKey): [number, number] {
  let wa = 0;
  for (let s = 1; s <= TRIALS; s++) {
    const w = sim(GAME_DATA, a, b, stage, s * 7919, false).win;
    wa += w === 0 ? 1 : w === 1 ? 0 : 0.5;
  }
  // 0 勝・全勝でも極端にならないよう、1勝1敗ぶんを足してならす
  const pa = (wa + 1) / (TRIALS + 2);
  const take = GAME_DATA.rules.betTake;
  return [oddsFor(pa, take), oddsFor(1 - pa, take)];
}

/** 当たったときに戻る額（賭けた額を含む。端数は切り捨て） */
export const payoutOf = (stake: number, odds: number): number => Math.floor(stake * odds);

export interface LocalPredictHooks {
  money: () => number;
  /** 次の試合の札を配る（2台とステージ） */
  deal: () => { a: Build; b: Build; stage: StageKey };
  /** 賭けて観戦を始める */
  go: (card: LocalCard, side: 0 | 1, stake: number) => void;
}

const h = (tag: string, cls = '', text = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
};

export class LocalPredict {
  private root = document.getElementById('predict')!;
  private box = h('div', 'setbox predbox');
  private card: LocalCard | null = null;
  private side: 0 | 1 | null = null;
  private stake = STAKES[1];
  private back: HTMLElement | null = null;

  constructor(private hooks: LocalPredictHooks) {
    this.box.setAttribute('role', 'dialog');
    this.box.setAttribute('aria-modal', 'true');
    this.root.addEventListener('click', (e) => {
      if (e.target === this.root && this.isOpen) this.close();
    });
  }

  get isOpen(): boolean {
    return !this.root.hidden && this.box.isConnected;
  }
  /** パッドの移動に使う枠 */
  get el(): HTMLElement {
    return this.box;
  }
  /** Esc で閉じる */
  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') {
      e.preventDefault();
      this.close();
    }
  }

  open(): void {
    this.back = document.activeElement as HTMLElement | null;
    this.root.replaceChildren(this.box);
    this.root.hidden = false;
    if (!this.card) this.deal();
    else this.render();
  }

  close(): void {
    this.root.hidden = true;
    this.back?.focus?.();
  }

  private deal(): void {
    const d = this.hooks.deal();
    this.card = { ...d, odds: estimateOdds(d.a, d.b, d.stage) };
    this.side = null;
    this.render();
  }

  private render(): void {
    const c = this.card!;
    const money = this.hooks.money();
    const head = h('div', 'sethead');
    const x = h('button', 'ghost', t('close')) as HTMLButtonElement;
    x.onclick = () => this.close();
    head.append(h('b', '', t('lpTitle')), x);

    const top = h('div', 'predtop');
    top.append(
      h('span', '', t('lpNote')),
      h('span', '', stageName(c.stage, GAME_DATA.stages[c.stage]?.name ?? c.stage)),
    );

    const cards = h('div', 'predcards');
    const side = (b: Build, k: 0 | 1) => {
      const btn = h('button', `predcard side${k}` + (this.side === k ? ' on' : '')) as HTMLButtonElement;
      btn.setAttribute('aria-pressed', String(this.side === k));
      btn.append(portrait(b, k, 'predpic', 240), h('b', '', npcName(b.name)));
      if (b.tip && getLang() !== 'en') btn.append(h('small', '', b.tip));
      btn.append(h('span', 'lpodds', `×${c.odds[k].toFixed(1)}`));
      btn.onclick = () => {
        this.side = k;
        this.render();
      };
      return btn;
    };
    cards.append(side(c.a, 0), h('span', 'mmark', 'VS'), side(c.b, 1));

    const stakes = h('div', 'seg lpstakes');
    for (const s of STAKES) {
      const b = h('button', s === this.stake ? 'on' : '', String(s)) as HTMLButtonElement;
      b.disabled = s > money;
      b.onclick = () => {
        this.stake = s;
        this.render();
      };
      stakes.append(b);
    }
    if (this.stake > money) this.stake = STAKES.filter((s) => s <= money).pop() ?? 0;

    const act = h('div', 'lpact');
    const again = h('button', 'ghost', t('lpDeal')) as HTMLButtonElement;
    again.onclick = () => this.deal();
    const go = h('button', 'primary', t('lpGo')) as HTMLButtonElement;
    go.disabled = this.side === null || !this.stake;
    go.onclick = () => {
      const side = this.side!;
      this.close();
      this.card = null;
      this.hooks.go(c, side, this.stake);
    };
    const info = h('span', 'lpinfo');
    if (!this.stake) info.textContent = t('lpShort');
    else if (this.side !== null)
      info.textContent = `${t('lpWin')} +${payoutOf(this.stake, c.odds[this.side]) - this.stake} ${t('coins')}`;
    act.append(again, info, go);

    const row = h('div', 'lprow');
    row.append(h('span', '', t('lpStake')), stakes);
    this.box.replaceChildren(head, top, cards, row, act);
    (this.box.querySelector<HTMLElement>('.predcard.on') ?? this.box.querySelector<HTMLElement>('.predcard'))?.focus();
  }
}
