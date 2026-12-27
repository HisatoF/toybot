/**
 * ガレージの「作戦」タブ（ADR-014・045〜053・191）。上の札で「作戦」と「特殊チップ」を切り替える。
 * 作戦の中身は上から:
 * - 見本: 名前だけの小さい札。押すと、下のチップが入れ替わる。今のパーツでは一部が空振りする見本はたたんでおく
 *   （たたんだ中でも選べる。ADR-176）。自分で組んだ作戦は、見本に入れ替えても 1 つだけ取っておき、押せば戻せる
 * - チップの札: 今の作戦を、最初から「もし〔条件〕▷〔行動〕」の札で見せる（chip-cards.ts）。主役はここ
 * - 狙いの札: チーム戦で狙う相手を決める札（チップの札の下の段。見本を入れ替えても変わらない、ADR-201）
 * 見本と読む条件は最初から全部使える（ADR-176）。店で買うのは特殊チップ（special-ui.ts）。
 * 見本は名前だけ。触れた見本の動きだけを下に短く出す。
 * hisato:「作戦は説明が長いのでもっとシンプルに(説明なくても良いかも)」
 * ガレージから店へのボタンは置かない（店はホームから入る。選び窓の「店」の札が買える場所を知らせる）。
 */
import type { AimChip, Build, ChipSet, Role } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { GAME_DATA, PRESETS, presetChips } from '@toybot/data';
import { stats } from '@toybot/engine';
import { tabIcon } from './garage-tabs';
import { chipLanes } from './chip-cards';
import { actionName, condName, getLang, presetText, t } from './i18n';
import { usesRead } from './guide';
import { lastUse } from './review';
import type { ShopAccess } from './shop-access';
import { specialPanel, specialShelf, specialSlot } from './special-ui';
import { presetOf } from './preset-of';
import { clearSpot, keepOwnChips, ownChips } from './tactics-memo';
import { lackingActs, needName } from './tactics-needs';
import { deviceTip } from './device-tip';
import { traitStrip } from './trait-ui';
import { unlockTag } from './unlock-tag';
import { h } from './dom';

export { closeChipPicker } from './chip-cards';

const total = (c: ChipSet) => ROLES.reduce((n, r) => n + c[r].length, 0);
/** 作戦の中身の一言: 動き・攻撃・守りの、いつもする行動（なければ一番上の札） */
const digest = (c: ChipSet): string =>
  ROLES.flatMap((r) => c[r].find((x) => x.if === 'always') ?? c[r].slice(0, 1))
    .map((x) => actionName(x.do, GAME_DATA.actions[x.do]?.name ?? x.do))
    .join('・');
/** 札の中身を全部並べた文（似た作戦どうしを、押す前に見分ける） */
const spell = (c: ChipSet): string =>
  ROLES.flatMap((r) => c[r])
    .map((x) => {
      const what = actionName(x.do, GAME_DATA.actions[x.do]?.name ?? x.do);
      return x.if === 'always' ? what : `${condName(x.if, GAME_DATA.conditions[x.if]?.name ?? x.if)} → ${what}`;
    })
    .join(' / ');
const copy = (c: ChipSet): ChipSet => ({ mv: [...c.mv], at: [...c.at], df: [...c.df] });
/** 作戦タブの中で見ている所（作戦チップ／特殊チップ）。描き直しても保つ */
let pane: 'tactics' | 'special' = 'tactics';
/** 初回の案内・試合の振り返りでチップを直接見に来たときの行き先。 */
export function showTactics(): void {
  pane = 'tactics';
}
/** 「パーツが足りない見本」を開いたままにするか（画面を描き直しても閉じないように） */
let moreOpen = false;

/**
 * 作戦タブの上の札: 「作戦」と「特殊チップ」。今付けている物を名前で見せ、押すと下の一覧を切り替える
 * （武装タブの 主武器・サブ武器・装置 と同じ型）
 */
function paneBar(b: Build, shop: ShopAccess, refresh: () => void): HTMLElement {
  const bar = h('div', 'slots two');
  const tile = (k: typeof pane, icon: HTMLElement, label: string, value: string, mark: HTMLElement | null) => {
    const btn = h('button', 'slot' + (pane === k ? ' on' : '')) as HTMLButtonElement;
    btn.setAttribute('aria-pressed', String(pane === k));
    const tx = h('span', 'stx');
    tx.append(h('small', '', label), h('b', '', value));
    btn.append(icon, tx);
    if (mark) btn.append(mark);
    btn.onclick = () => {
      if (pane === k) return;
      pane = k;
      clearSpot();
      refresh();
      // 中身が入れ替わるので一番上から、タブを替えたときと同じ現れ方で見せる。
      // 焦点は押した札に残す（キーボード・パッドで続けて操作できるように）
      const list = document.getElementById('glist');
      if (list) {
        list.scrollTo(0, 0);
        list.classList.remove('enter');
        void list.offsetWidth;
        list.classList.add('enter');
      }
      document.querySelector<HTMLElement>('.slots.two .slot.on')?.focus();
    };
    return btn;
  };
  const ic = h('span', 'picon');
  ic.innerHTML = tabIcon('chips');
  const cur = presetOf(b.chips);
  const sp = specialSlot(b, shop);
  bar.append(
    tile('tactics', ic, t('tacticsSlot'), cur ? presetText(cur.name, cur.d)[0] : t('tacticsOwn'), null),
    tile('special', sp.icon, t('spTitle'), sp.value, sp.mark),
  );
  return bar;
}

/**
 * 見本の札の並び。押すと今のチップが見本に入れ替わる（自分で組んだ作戦からなら、それを取っておく）。
 * 今のパーツで全部の行動が動く見本を先に並べ、足りないパーツがある見本はたたむ（開けば選べ、要るパーツを札で出す）
 */
function presetStrip(
  b: Build,
  acts: readonly string[],
  onChips: (c: ChipSet) => void,
  refresh: () => void,
): HTMLElement {
  const D = GAME_DATA;
  const row = h('div', 'tacpills');
  row.append(h('span', 'taclabel', t('presets')));
  const cur = presetOf(b.chips);
  const preview = h('div', 'tac-preview');
  const current = cur ? presetText(cur.name, cur.d)[1] : '';
  const reset = () => {
    preview.textContent = current || t('presetHelp');
  };
  reset();
  const apply = (c: ChipSet) => {
    keepOwnChips(b.chips);
    clearSpot();
    onChips(copy(c));
  };
  const pill = (name: string, tip: string, on: boolean, chips: ChipSet, lacking: string[]) => {
    const btn = h('button', 'tacpill' + (on ? ' on' : '') + (lacking.length ? ' partial' : '')) as HTMLButtonElement;
    btn.setAttribute('aria-pressed', String(on));
    btn.append(h('b', '', name));
    const describe = () => {
      preview.textContent = tip || t('ownHelp');
    };
    btn.setAttribute('aria-description', tip || t('ownHelp'));
    btn.onmouseenter = btn.onfocus = describe;
    btn.onmouseleave = btn.onblur = reset;
    for (const k of lacking) btn.append(h('span', 'ptag', t('needParts') + needName(D, k, getLang() === 'en')));
    btn.onclick = () => !on && apply(chips);
    return btn;
  };
  // 自分で組んだ作戦: 今がそれなら選んでいる札として出し、入れ替える前の物は「戻す」札として新しい順に並べる
  if (!cur) row.append(pill(t('tacticsOwn'), '', true, b.chips, lackingActs(D, b.chips, acts)));
  ownChips(D, b.chips).forEach((own, i) => {
    const name = cur && !i ? t('tacticsOwn') : t('tacticsBefore').replace('{0}', String(cur ? i : i + 1));
    const btn = pill(name, `${spell(own)}\n${t('tacticsBeforeHelp')}`, false, own, lackingActs(D, own, acts));
    btn.querySelector('b')!.after(h('small', '', digest(own)));
    row.append(btn);
  });
  const more: HTMLElement[] = [];
  let moreOn = false;
  for (const p of PRESETS) {
    const chips = presetChips(p);
    if (!chips) continue;
    const [name, d] = presetText(p.name, p.d);
    const lacking = lackingActs(D, chips, acts);
    const btn = pill(name, d, p === cur, chips, lacking);
    if (lacking.length) more.push(btn);
    else row.append(btn);
    moreOn ||= p === cur && lacking.length > 0;
  }
  if (more.length) {
    // たたんだ見本を開く札（今の作戦がたたんだ中の見本なら、開いておく）
    const open = moreOpen || moreOn;
    const fold = h('button', 'tacfold' + (open ? ' open' : '')) as HTMLButtonElement;
    fold.setAttribute('aria-expanded', String(open));
    fold.append(t('presetsMore'), h('span', 'count', String(more.length)));
    fold.onclick = () => {
      moreOpen = !open;
      refresh();
      document.querySelector<HTMLElement>('.tacfold')?.focus({ preventScroll: true });
    };
    row.append(fold);
    if (open) row.append(...more);
  }
  row.append(preview);
  return row;
}

/** 作戦タブの中身を作る。変えたら onChips で新しいチップ一式を返す。選び窓を開いたら refresh */
export function renderChips(
  b: Build,
  onChips: (c: ChipSet) => void,
  shop: ShopAccess,
  refresh: () => void,
  /** この作戦で練習試合をする（賞金・進みなし）。渡したときだけボタンを出す */
  onTry?: () => void,
  /** 特殊チップを付け替える（undefined で外す。sub = そのチップに付いているおまけ）。渡したときだけ上の札に出す */
  onSpecial?: (key: string | undefined, sub?: string) => void,
  /** 狙いの札（チーム戦、ADR-201）を変える。渡したときだけ、チップの札の下に「狙い」の段を出す */
  onAims?: (a: AimChip[]) => void,
): HTMLElement[] {
  const D = GAME_DATA;
  const s = stats(D, b);
  const max = D.rules.maxChips;
  const n = total(b.chips);
  const out: HTMLElement[] = [];
  // 組んだらすぐ確かめる: 次の相手と練習試合（出られない構成のときは押せない）
  const tryButton = () => {
    const tryBtn = h('button', 'ghost trybtn', t('practiceBtn')) as HTMLButtonElement;
    tryBtn.disabled = !s.valid;
    if (onTry) tryBtn.onclick = onTry;
    return tryBtn;
  };

  // 上の札で「作戦」と「特殊チップ」を切り替える。特殊チップを見ている間は、その中身だけを出す
  const withSpecial = !!onSpecial && Object.keys(D.specials ?? {}).length > 0;
  if (withSpecial) out.push(paneBar(b, shop, refresh));
  if (onSpecial && withSpecial && pane === 'special') {
    out.push(...specialPanel(b, onSpecial, shop, refresh));
    if (onTry) out.push(tryButton());
    return out;
  }

  out.push(presetStrip(b, s.acts, onChips, refresh));
  // 積んでいるパーツの挙動のタグ（ADR-206）。作戦を組むときの手がかり
  const traits = traitStrip(b);
  if (traits) out.push(traits);

  // 読みチップの一押し: 持っている読みの条件を作戦で1枚も使っていなければ、いちばん素直な1枚を足せるようにする
  // （相手の溜めを見て、盾があれば構える・回避があれば避ける・どちらも無ければ離れる）
  const readKey = Object.keys(D.conditions).find(
    (k) => D.conditions[k].g === '読む' && shop.state(`cond.${k}`) === 'owned',
  );
  if (readKey && !usesRead(b) && n < max) {
    const [role, act]: [Role, string] = s.acts.includes('guard')
      ? ['df', 'guard']
      : s.acts.includes('dodge')
        ? ['df', 'dodge']
        : ['mv', 'retreat'];
    const tip = h('div', 'readtry');
    const add = h('button', 'buy', t('readAdd')) as HTMLButtonElement;
    add.onclick = () => {
      const c = copy(b.chips);
      c[role].unshift({ if: readKey, do: act });
      onChips(c);
    };
    const what = `${condName(readKey, D.conditions[readKey].name)} → ${actionName(act, D.actions[act]?.name ?? act)}`;
    tip.append(h('span', '', t('readTry')), h('b', '', what), add);
    out.push(tip);
  }

  out.push(...deviceTip(b, onChips));

  // チップの札の見出し: 枚数と、決まりの 1 行。右に「練習試合で試す」
  const head = h('div', 'tachead');
  const title = h('span', 'tactitle');
  title.append(h('b', '', t('chipsTitle')), h('span', 'count' + (n >= max ? ' full' : ''), `${n} / ${max}`));
  const used = ROLES.some((r) => b.chips[r].some((c) => lastUse(r, c) !== undefined));
  head.append(title, h('span', 'tacrule', t(used ? 'chipUseHelp' : 'chipsNote')));
  if (onTry) head.append(tryButton());
  out.push(head, ...chipLanes({ b, acts: s.acts, full: n >= max, shop, onChips, onAims, refresh }));
  return out;
}

/**
 * 店の画面の「チップ」の棚。読みチップは最初から全部持っているので（ADR-176）、並ぶのは特殊チップだけ。
 * まだ持っていない読みチップがある古いデータのときだけ、読みチップの棚も出す
 */
export function condShelf(shop: ShopAccess, refresh: () => void, isNew: (key: string) => boolean): HTMLElement[] {
  const D = GAME_DATA;
  const shelf = Object.entries(D.conditions).filter(([k, c]) => c.g === '読む' && shop.state(`cond.${k}`) !== 'owned');
  const out = [specialShelf(shop, refresh, isNew)];
  if (!shelf.length) return out;
  const box = h('div', 'shelf');
  box.append(h('div', 'group', t('readShelf')), h('p', 'note', t('readHelp')));
  for (const [k, c] of shelf) {
    const key = `cond.${k}`;
    const row = h('div', 'shelfrow');
    row.append(h('span', 'cname', condName(k, c.name)));
    if (shop.state(key) === 'locked') row.append(unlockTag(shop, key));
    else {
      if (isNew(key)) row.append(h('span', 'ptag new', 'NEW'));
      const price = shop.price(key);
      const btn = h('button', 'buy', `${price} ${t('coins')}${t('buyOnly')}`) as HTMLButtonElement;
      const short = price - shop.money();
      btn.disabled = short > 0;
      btn.onclick = () => shop.buy(key) && refresh();
      row.append(btn);
      if (short > 0) row.append(h('span', 'why', `${t('short')}${short} ${t('coins')}`));
    }
    box.append(row);
  }
  return [...out, box];
}
