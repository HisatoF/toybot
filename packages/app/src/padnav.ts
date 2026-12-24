/**
 * パッドのボタンを、画面ごとの操作に振り分ける。下にボタンの案内を出す（パッドを使っている間だけ）。
 *
 * 決まり（Steam Deck・Xbox の並び）:
 * - どの画面でも: 十字キー/左スティック=焦点の移動、A=決定、Y=設定、B=戻る
 * - タイトル: Start=はじめる
 * - 始まりの場面: A=ぜんまいを巻く・作戦を選ぶ、B=とばす（ADR-306）
 * - ホーム・対戦・予想と観戦・勝ち抜き戦: 焦点を動かして行き先やボタンを選ぶ。Start=対戦へ／挑戦、B=1つ上へ（ADR-137）
 * - ガレージ・店: LB/RB=タブ（見出しの下の段）、Start=挑戦
 * - 試合: A/Start=再生・停止、左右=1秒戻す/進める、RB=速さ、B=戻る（直接観戦のみ次へ）。結果が出たら焦点の移動と決定
 * 試合中はキーボードの操作（battle.ts の key）と同じ動きになるよう、キーの押下として渡す。
 */
import { t, type UiKey } from './i18n';
import { focusEl, focusables, moveFocus, pressFocused, type Dir, type PadButton } from './pad';
import { $ } from './dom';

export type PadScreen =
  'title' | 'home' | 'play' | 'versus' | 'watch' | 'run' | 'team' | 'garage' | 'battle' | 'opening';

export interface PadContext {
  screen: () => PadScreen;
  /** URL から直接観戦を始めたときだけ、Esc は別の試合へ進む。 */
  watching?: boolean;
  settingsOpen: () => boolean;
  settingsEl: () => HTMLElement;
  openSettings: () => void;
  closeSettings: () => void;
  start: () => void;
  back: () => void;
  cycleTab: (d: 1 | -1) => void;
  /** ホーム・対戦・予想と観戦で最初に焦点を当てる物 */
  first: () => HTMLElement | null;
  /** 武装タブの差し込み口を切り替える（武装タブでなければ何もしない） */
  cycleSlot: (d: 1 | -1) => void;
  fight: () => void;
}

const isDir = (b: PadButton): b is Dir => b === 'up' || b === 'down' || b === 'left' || b === 'right';
/** 試合の画面にはキーの押下として渡す（同じ処理を通す） */
const key = (code: string) => window.dispatchEvent(new KeyboardEvent('keydown', { code }));

/** ガレージで最初に焦点を当てる物: 今のタブで選んでいるカード（無ければ最初のカード、それも無ければ挑戦） */
function garageFirst(): HTMLElement {
  const list = $('glist');
  return list.querySelector<HTMLElement>('.opt.on') ?? focusables(list)[0] ?? $('fightBtn');
}

/** 焦点の移動と決定（範囲 root、最初は first） */
function navigate(b: PadButton, root: HTMLElement, first: HTMLElement | null): boolean {
  if (isDir(b)) moveFocus(root, b, first);
  else if (b === 'a') {
    const cur = document.activeElement;
    if (cur && cur !== document.body && root.contains(cur)) pressFocused(root);
    else moveFocus(root, 'down', first);
  } else return false;
  return true;
}

export function routePad(bs: PadButton[], c: PadContext): void {
  for (const b of bs) {
    if (c.settingsOpen()) {
      if (!navigate(b, c.settingsEl(), null) && (b === 'b' || b === 'y' || b === 'start')) c.closeSettings();
      continue;
    }
    const s = c.screen();
    // 始まりの場面: A は押し続けるので毎フレーム読む（opening.ts の tick）。ここでは札選びと「とばす」だけ
    if (s === 'opening') {
      if (b === 'b') key('Escape');
      else if (c.first()) navigate(b, $('opening'), c.first());
      continue;
    }
    if (s !== 'battle' && b === 'y') {
      c.openSettings();
      continue;
    }
    if (s === 'title') {
      if (b === 'start') c.start();
      else navigate(b, $('titleScr'), $('startBtn'));
    } else if (s === 'garage') {
      if (b === 'lb' || b === 'rb') {
        c.cycleTab(b === 'lb' ? -1 : 1);
        const first = garageFirst();
        if (first !== $('fightBtn')) focusEl(first);
      } else if (b === 'lt' || b === 'rt') {
        c.cycleSlot(b === 'lt' ? -1 : 1);
        focusEl(garageFirst());
      } else if (b === 'start') c.fight();
      else if (b === 'b') c.back();
      // X: 焦点のある行の「詳しく」を開く（付け替えずに細かい数値を見る）
      else if (b === 'x') document.activeElement?.closest('.prow')?.querySelector<HTMLElement>('.pinfo')?.click();
      else navigate(b, $('garageScr'), garageFirst());
    } else if (s !== 'battle') {
      if (b === 'start') c.fight();
      else if (b === 'b') c.back();
      else navigate(b, $(`${s}Scr`), c.first());
    } else {
      const banner = $('banner');
      if (!banner.hidden) {
        if (b === 'b') key('Escape');
        else navigate(b, banner, banner.querySelector<HTMLElement>('.rbtns .primary'));
      } else if (b === 'a' || b === 'start') key('Space');
      else if (b === 'left') key('ArrowLeft');
      else if (b === 'right') key('ArrowRight');
      else if (b === 'rb') $('speedBtn').click();
      else if (b === 'b') key('Escape');
    }
  }
}

type Hint = [string, UiKey];
const A: Hint = ['a', 'padOk'];

/** 始まりの場面で、A を押すと起きること（手を待つ所だけ） */
const OPENING_HINT: Record<string, Hint[]> = { build: [['a', 'opFitPad']], wind: [['a', 'opWind']] };

/** 今の画面で使えるボタンの一覧 */
function hintsFor(c: PadContext): Hint[] {
  if (c.settingsOpen()) return [A, ['b', 'close']];
  const s = c.screen();
  if (s === 'opening')
    return [...(c.first() ? [A] : (OPENING_HINT[$('opening').dataset.phase ?? ''] ?? [])), ['b', 'opSkip']];
  if (s === 'title') return [A, ['start', 'padStart'], ['y', 'padSettings']];
  if (s === 'garage')
    return [
      A,
      ...(document.getElementById('gtabs')?.hidden ? [] : [['lbrb', 'padTabs'] as Hint]),
      ...(document.querySelector('#glist .slots') ? [['ltrt', 'padSlots'] as Hint] : []),
      ...(document.querySelector('#glist .pinfo') ? [['x', 'details'] as Hint] : []),
      ...(document.querySelector<HTMLElement>('#garageScr .gfoot')?.hidden ? [] : [['start', 'padFight'] as Hint]),
      ['b', 'padBack'],
      ['y', 'padSettings'],
    ];
  if (s === 'home' || s === 'play' || s === 'versus')
    return [A, ['start', s === 'versus' ? 'padFight' : 'navVersus'], ['b', 'padBack'], ['y', 'padSettings']];
  if (s === 'watch' || s === 'run' || s === 'team') return [A, ['b', 'padBack'], ['y', 'padSettings']];
  // 初めて勝った後の短い場面（ADR-310）: 押せば結果の札へ進む
  if ($('battleScr').classList.contains('epilogue')) return [['a', 'opSkip']];
  return battlePadHints(!$('banner').hidden, c.watching);
}

/** 試合中も結果表示中も B は Esc と同じ。結果で選んだボタンを押すのは A。 */
export function battlePadHints(result: boolean, watching = false): Hint[] {
  const leave: Hint = ['b', watching ? 'padNext' : 'padBack'];
  if (result) return [A, leave];
  return [['a', 'padPlay'], ['lr', 'padSeek'], ['rb', 'padSpeed'], leave];
}

const GLYPH: Record<string, string> = {
  a: 'A',
  b: 'B',
  x: 'X',
  y: 'Y',
  start: '≡',
  lbrb: 'LB RB',
  ltrt: 'LT RT',
  rb: 'RB',
  lr: '◀ ▶',
};

let shown = '';
/** ボタンの案内を描く（変わったときだけ描き直す） */
export function renderPadHints(on: boolean, c: PadContext): void {
  const el = $('padHints');
  const hs = on ? hintsFor(c) : [];
  const sig = hs.map((h) => h.join(':')).join('|') + t('padOk');
  el.hidden = !on;
  if (sig === shown) return;
  shown = sig;
  el.replaceChildren(
    ...hs.map(([g, k]) => {
      const item = document.createElement('span');
      item.className = 'phint';
      for (const part of GLYPH[g].split(' ')) {
        const i = document.createElement('i');
        i.className = `pbtn p-${g}${part.length > 1 ? ' wide' : ''}`;
        i.textContent = part;
        item.append(i);
      }
      item.append(t(k));
      return item;
    }),
  );
}
