/**
 * ガレージの「作戦」タブ: AIチップ（条件×行動）の編集（ADR-014・045〜053）。
 * 役割（移動・攻撃・防御）ごとに上から並べ、上ほど優先。枚数は合計で上限まで（rules.maxChips）。
 * 相手を読む条件は店で買う（ADR-063・097）。持っていない読む条件は選べず、見本も使えない（理由をその場で出す）。
 * パーツが要る行動（盾を構える・踏み込み など）も、そのパーツを付けていなければ選べない（tactics-needs.ts）。
 * 言葉は短く: 見本は名前だけ（説明は吹き出しへ）、決まりの説明は 1 行。
 * hisato:「作戦は説明が長いのでもっとシンプルに(説明なくても良いかも)」
 * ガレージから店へのボタンは置かない（店はホームから入る。選び窓の「店」の札が買える場所を知らせる）。
 */
import type { Build, Chip, ChipSet, Role } from '@toybot/types';
import { ROLES } from '@toybot/types';
import { GAME_DATA, LEAGUES, NPCS, PRESETS } from '@toybot/data';
import { stats } from '@toybot/engine';
import { actionName, condName, getLang, leagueName, presetText, t, type UiKey } from './i18n';
import { usesRead } from './guide';
import type { ShopAccess } from './shop-access';
import { specialPanel, specialShelf, specialSlot } from './special-ui';
import { actUsable, lackingActs, needName } from './tactics-needs';

const ROLE_LABEL: Record<Role, UiKey> = { mv: 'roleMv', at: 'roleAt', df: 'roleDf' };
const ROLE_DEFAULT: Record<Role, UiKey> = { mv: 'dfltMv', at: 'dfltAt', df: 'dfltDf' };

function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}

const total = (c: ChipSet) => ROLES.reduce((n, r) => n + c[r].length, 0);
const copy = (c: ChipSet): ChipSet => ({ mv: [...c.mv], at: [...c.at], df: [...c.df] });
const same = (a: ChipSet, b: ChipSet) => JSON.stringify(a) === JSON.stringify(b);
/** 作戦タブの中で見ている所（作戦チップ／特殊チップ）。描き直しても保つ */
let pane: 'tactics' | 'special' = 'tactics';
const CHIP_ICON =
  '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3"/></svg>';
/** 「自分で組む」を開いたままにするか（画面を描き直しても閉じないように） */
let ownOpen = false;
/** 開いている選び窓（「役割.行.if|do」）。描き直しても開いたままにする */
let openPick: string | null = null;
/** 選んだ後に焦点を戻す選ぶボタン（キーボード・パッドで続けて操作できるように） */
let refocus: string | null = null;
/** 条件の見出しの英語 */
const GROUP_EN: Record<string, string> = { 基本: 'Basic', 自分: 'Self', 相手: 'Enemy', 位置: 'Position', 読む: 'Read' };

/** 開いている選び窓を閉じる（Esc・パッドの B）。閉じたら true */
export function closeChipPicker(): boolean {
  if (!openPick) return false;
  openPick = null;
  return true;
}

interface PickItem {
  key: string;
  label: string;
  disabled?: boolean;
  tag?: string;
}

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
  ic.innerHTML = CHIP_ICON;
  const cur = PRESETS.find((p) => {
    const from = NPCS.find((x) => x.name === p.from);
    return from && same(from.chips, b.chips);
  });
  const sp = specialSlot(b, shop);
  bar.append(
    tile('tactics', ic, t('tacticsSlot'), cur ? presetText(cur.name, cur.d)[0] : t('tacticsOwn'), null),
    tile('special', sp.icon, t('spTitle'), sp.value, sp.mark),
  );
  return bar;
}

/** 作戦タブの中身を作る。変えたら onChips で新しいチップ一式を返す。読む条件を買ったり選び窓を開いたら refresh */
export function renderChips(
  b: Build,
  onChips: (c: ChipSet) => void,
  shop: ShopAccess,
  refresh: () => void,
  /** この作戦で練習試合をする（賞金・進みなし）。渡したときだけボタンを出す */
  onTry?: () => void,
  /** 特殊チップを付け替える（undefined で外す。sub = そのチップに付いているおまけ）。渡したときだけ上の札に出す */
  onSpecial?: (key: string | undefined, sub?: string) => void,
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

  /** その行動に要るパーツの短い呼び名 */
  const partFor = (k: string): string => needName(D, k, getLang() === 'en');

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

  if (onTry) out.push(tryButton());

  // よく使う道を先に（ADR-102）: 見本を選ぶのが先、自分で組むのは開いてから
  out.push(h('div', 'group', t('presets')));
  const grid = h('div', 'presets');
  let matched = false;
  /** 今は選べない見本（選べる物の後ろに並べる） */
  const locked: HTMLElement[] = [];
  for (const p of PRESETS) {
    const from = NPCS.find((x) => x.name === p.from);
    if (!from) continue;
    const [name, d] = presetText(p.name, p.d);
    const on = same(from.chips, b.chips);
    matched ||= on;
    // 持っていない読む条件を使う見本は選べない（ADR-102）。パーツが要る行動を使う見本も、付けていなければ選べない
    const missing = [...new Set(ROLES.flatMap((r) => from.chips[r].map((c) => c.if)))].filter(
      (k) => shop.state(`cond.${k}`) !== 'owned',
    );
    const lacking = lackingActs(D, from.chips, s.acts);
    const btn = h('button', 'opt' + (on ? ' on' : '')) as HTMLButtonElement;
    btn.append(h('b', '', name));
    // 説明は札に書かない（名前だけ）。読みたいときは吹き出しで
    if (d) btn.title = d;
    // 足りない物は、短い札で出す: 店で買う読みチップ（1 枚なら名前、2 枚からは枚数）と、付けていないパーツ
    const need = h('span', 'pneed');
    if (missing.length)
      need.append(
        h(
          'span',
          'ptag lock',
          t('needCond') +
            (missing.length === 1
              ? condName(missing[0], D.conditions[missing[0]].name)
              : `${t('readShelf')} ${missing.length}${t('sheets')}`),
        ),
      );
    for (const k of lacking) need.append(h('span', 'ptag lock', t('needParts') + partFor(k)));
    if (need.childElementCount) btn.append(need);
    // 今選んでいる作戦は、パーツを外した後でも選んだままにする（足りない物だけ出す）
    btn.disabled = !on && need.childElementCount > 0;
    btn.onclick = () => onChips(copy(from.chips));
    if (btn.disabled) locked.push(btn);
    else grid.append(btn);
  }
  grid.append(...locked);
  out.push(grid);

  const own = h('details', 'own') as HTMLDetailsElement;
  own.open = ownOpen || !matched;
  own.ontoggle = () => (ownOpen = own.open);
  const sum = h('summary');
  sum.append(h('b', '', t('ownTactics')), h('span', 'count' + (n >= max ? ' full' : ''), `${n} / ${max}`));
  own.append(sum, h('p', 'note', t('chipsNote')));
  out.push(own);

  /**
   * 選ぶボタンと選び窓（プルダウンの代わり）。押すと下に選択肢を見出しごとに並べ、選ぶと閉じる。
   * パッドでも十字キーで選べる。持っていない読む条件は「店」の札を付けて押せなくする。
   */
  const chooser = (
    id: string,
    cls: string,
    label: string,
    groups: [string, PickItem[]][],
    cur: string,
    onPick: (k: string) => void,
  ): HTMLElement[] => {
    const open = openPick === id;
    const btn = h('button', `choose ${cls}${open ? ' open' : ''}`) as HTMLButtonElement;
    btn.append(h('span', 'cl', label), h('span', 'caret', '▾'));
    btn.setAttribute('aria-expanded', String(open));
    if (refocus === id) {
      refocus = null;
      requestAnimationFrame(() => btn.focus({ preventScroll: true }));
    }
    btn.onclick = () => {
      openPick = open ? null : id;
      refresh();
    };
    if (!open) return [btn];
    const pop = h('div', 'pickpop');
    pop.setAttribute('role', 'listbox');
    for (const [title, items] of groups) {
      if (title) pop.append(h('div', 'pgroup', title));
      const grid = h('div', 'pgrid');
      for (const it of items) {
        const o = h('button', 'popt' + (it.key === cur ? ' on' : '')) as HTMLButtonElement;
        o.setAttribute('role', 'option');
        o.setAttribute('aria-selected', String(it.key === cur));
        o.append(h('span', '', it.label));
        if (it.tag) o.append(h('span', 'ptag lock', it.tag));
        o.disabled = !!it.disabled;
        o.onclick = () => {
          openPick = null;
          refocus = id;
          if (it.key === cur) refresh();
          else onPick(it.key);
        };
        grid.append(o);
      }
      pop.append(grid);
    }
    // 開いたら今の値に焦点を当てる（キーボード・パッドでそのまま選べる）
    requestAnimationFrame(() => {
      const f = pop.querySelector<HTMLElement>('.popt.on') ?? pop.querySelector<HTMLElement>('.popt:not(:disabled)');
      f?.focus({ preventScroll: true });
      pop.scrollIntoView({ block: 'nearest' });
    });
    return [btn, pop];
  };
  const condGroups = (cur: string): [string, PickItem[]][] => {
    const by = new Map<string, PickItem[]>();
    for (const [k, c] of Object.entries(D.conditions)) {
      const has = shop.state(`cond.${k}`) === 'owned';
      // 店で買う読みの条件は、店の棚と同じ呼び名（読みチップ）で出す
      const g = c.g === '読む' ? t('readShelf') : getLang() === 'en' ? (GROUP_EN[c.g] ?? c.g) : c.g;
      const list = by.get(g) ?? [];
      list.push({
        key: k,
        label: condName(k, c.name),
        disabled: !has && k !== cur,
        tag: has ? undefined : t('inShop'),
      });
      by.set(g, list);
    }
    return [...by.entries()];
  };
  // パーツが要る行動は、付けていなければ選べない（今入っている行動は、外せるように残す）
  const actGroups = (role: Role, cur: string): [string, PickItem[]][] => [
    [
      '',
      Object.entries(D.actions)
        .filter(([, a]) => a.role === role)
        .map(([k, a]) => {
          const ok = actUsable(D, k, s.acts);
          return {
            key: k,
            label: actionName(k, a.name),
            disabled: !ok && k !== cur,
            tag: ok ? undefined : t('noPart'),
          };
        }),
    ],
  ];
  const isRead = (k: string) => D.conditions[k]?.g === '読む';

  for (const role of ROLES) {
    const sec = h('div', 'role');
    const top = h('div', 'rolehead');
    top.append(h('b', '', t(ROLE_LABEL[role])), h('span', 'dflt', t(ROLE_DEFAULT[role])));
    sec.append(top);
    const list = b.chips[role];
    const change = (fn: (l: Chip[]) => void) => {
      const c = copy(b.chips);
      const l = [...c[role]];
      fn(l);
      c[role] = l;
      onChips(c);
    };
    list.forEach((chip, i) => {
      const row = h('div', 'chiprow2');
      const c = D.conditions[chip.if];
      const [ifBtn, ifPop] = chooser(
        `${role}.${i}.if`,
        'if' + (isRead(chip.if) ? ' read' : ''),
        c ? condName(chip.if, c.name) : chip.if,
        condGroups(chip.if),
        chip.if,
        (k) => change((l) => (l[i] = { ...l[i], if: k })),
      );
      const [doBtn, doPop] = chooser(
        `${role}.${i}.do`,
        'do',
        actionName(chip.do, D.actions[chip.do]?.name ?? chip.do),
        actGroups(role, chip.do),
        chip.do,
        (k) => change((l) => (l[i] = { ...l[i], do: k })),
      );
      row.append(h('span', 'num', String(i + 1)), ifBtn, h('span', 'arrow', '→'), doBtn);
      // 入れ替え・消すのあとは、動かしたチップの同じボタンへ焦点を戻す（キーボード・パッドで続けて押せる）。
      // after は押したあとに焦点を置くボタンの名前。そのボタンが端で押せなくなっていたら、同じ行の押せるボタンへ
      const btn = (key: UiKey, label: string, disabled: boolean, after: string, fn: (l: Chip[]) => void) => {
        const x = h('button', 'mini', label) as HTMLButtonElement;
        x.setAttribute('aria-label', t(key));
        x.disabled = disabled;
        if (refocus === `${role}.${i}.${key}`) {
          refocus = null;
          requestAnimationFrame(() =>
            (x.disabled ? row.querySelector<HTMLElement>('.mini:not(:disabled)') : x)?.focus({ preventScroll: true }),
          );
        }
        x.onclick = () => {
          refocus = after;
          change(fn);
        };
        return x;
      };
      const last = list.length - 1;
      row.append(
        btn('up', '▲', i === 0, `${role}.${i - 1}.up`, (l) => ([l[i - 1], l[i]] = [l[i], l[i - 1]])),
        btn('down', '▼', i === last, `${role}.${i + 1}.down`, (l) => ([l[i + 1], l[i]] = [l[i], l[i + 1]])),
        btn('remove', '✕', false, last ? `${role}.${Math.min(i, last - 1)}.remove` : `${role}.add`, (l) =>
          l.splice(i, 1),
        ),
      );
      // パーツが無くて使えない行動は、試合で飛ばされる（ADR-024）。何が要るかだけ短く出す
      if (!actUsable(D, chip.do, s.acts)) row.append(h('div', 'need', t('needParts') + partFor(chip.do)));
      sec.append(row);
      // 選び窓は行の下に全幅で出す
      if (ifPop) sec.append(ifPop);
      if (doPop) sec.append(doPop);
    });
    const add = h('button', 'addchip', t('addChip')) as HTMLButtonElement;
    // 足すチップの最初の行動は、今のパーツで使える物にする。使える行動がない役割（盾も回避もない防御）は足せない
    const first = Object.entries(D.actions).find(([k, a]) => a.role === role && actUsable(D, k, s.acts))?.[0];
    add.disabled = n >= max || !first;
    if (!first) add.title = t('noPart');
    if (refocus === `${role}.add`) {
      refocus = null;
      requestAnimationFrame(() => add.focus({ preventScroll: true }));
    }
    add.onclick = () => {
      if (!first) return;
      // 足したチップの条件へ焦点を移す（続けて条件を選べる）
      refocus = `${role}.${list.length}.if`;
      change((l) => l.push({ if: 'always', do: first }));
    };
    sec.append(add);
    own.append(sec);
  }
  return out;
}

/**
 * 店の画面の「作戦の条件」: まだ持っていない読む条件を、値段・並ぶリーグつきで並べる（ADR-097）。
 * 見ていない並んでいる品には NEW の印。
 */
export function condShelf(shop: ShopAccess, refresh: () => void, isNew: (key: string) => boolean): HTMLElement[] {
  const D = GAME_DATA;
  const shelf = Object.entries(D.conditions).filter(([k, c]) => c.g === '読む' && shop.state(`cond.${k}`) !== 'owned');
  const box = h('div', 'shelf');
  box.append(h('div', 'group', t('readShelf')), h('p', 'note', t('readHelp')));
  if (!shelf.length) box.append(h('p', 'pempty', t('noSale')));
  for (const [k, c] of shelf) {
    const key = `cond.${k}`;
    const row = h('div', 'shelfrow');
    row.append(h('span', 'cname', condName(k, c.name)));
    if (shop.state(key) === 'locked') {
      const lg = LEAGUES[shop.league(key)];
      row.append(h('span', 'ptag lock', `${lg ? leagueName(lg.key, lg.name) : ''}${t('unlockAt')}`));
    } else {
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
  return [box, specialShelf(shop, refresh, isNew)];
}
