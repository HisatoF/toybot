/**
 * 作戦タブのチップの札（ADR-191）: 1 枚 = 「もし〔条件〕▷〔行動〕」。条件と行動は、かみ合う 2 つの積み木。
 * 役割（移動・攻撃・防御）ごとに上から並べ、上ほど優先（ADR-047）。枚数は合計で上限まで（ADR-050）。
 * - 条件・行動の積み木を押すと、札の下に選び窓が開く（プルダウンの代わり。パッドでも十字キーで選べる）
 * - パーツが要る行動は、付けていなければ選べない（tactics-needs.ts）。入っている物は外せるように残し、要るパーツを短く出す
 * - 前の自分の試合で、その札が選ばれていた時間の割合を札の右に出す（review.ts）
 * - 結果の札の振り返りから来たときは、押されたチップの札を少しの間だけ光らせる（tactics-memo.ts）
 * - 3 つの役割の下に、チーム戦の「狙い」の段を置く（ADR-201）: 1 枚 = 「もし〔条件〕▷ 狙う〔相手〕」。
 *   チップの枚数には数えない（上限は AIM_MAX 枚）。段の作りは役割の段と同じ（laneOf）
 */
import type { AimChip, AimKey, Build, Chip, ChipSet, Role } from '@toybot/types';
import { AIM_KEYS, AIM_MAX, ROLES } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { actionHelp, actionName, aimName, condName, getLang, t, type UiKey } from './i18n';
import { chipReason } from './chip-reason';
import { lastChip, percent, type ChipUse } from './review';
import type { ShopAccess } from './shop-access';
import { clearSpot, spotNow, takeSpotFocus } from './tactics-memo';
import { actUsable, needName } from './tactics-needs';
import { h } from './dom';

const ROLE_LABEL: Record<Role, UiKey> = { mv: 'roleMv', at: 'roleAt', df: 'roleDf' };
const ROLE_DEFAULT: Record<Role, UiKey> = { mv: 'dfltMv', at: 'dfltAt', df: 'dfltDf' };
/** 条件の見出しの英語 */
const GROUP_EN: Record<string, string> = {
  基本: 'Basic',
  自分: 'Self',
  相手: 'Enemy',
  位置: 'Position',
  流れ: 'Flow',
  読む: 'Read',
};
/** 狙いの段の、積み木の名前の頭（役割の鍵と並べて使う） */
const AIM = 'aim';

/** 開いている選び窓（「役割.行.if|do」）。描き直しても開いたままにする */
let openPick: string | null = null;
/** 押したあとに焦点を戻す物の名前（キーボード・パッドで続けて操作できるように） */
let refocus: string | null = null;

/** Esc・パッドの B なら元の積み木に焦点を返す。画面やタブを離れるときは予約も消す。 */
export function closeChipPicker(restoreFocus = false): boolean {
  clearSpot();
  refocus = restoreFocus ? openPick : null;
  if (!openPick) return false;
  openPick = null;
  return true;
}

/** 名前を「主の言葉」と「かっこの中の補足」に分ける（札では補足を小さく下に出す） */
export function splitName(s: string): [string, string] {
  const m = /^(.*?)\s*[（(](.*)[）)]\s*$/.exec(s);
  return m && m[1] ? [m[1], m[2]] : [s, ''];
}

interface PickItem {
  key: string;
  label: string;
  disabled?: boolean;
  /** 名前の下の一行の説明 */
  help?: string;
  tag?: string;
}

export interface LaneCtx {
  b: Build;
  /** 今の構成で使える行動（stats().acts） */
  acts: readonly string[];
  /** チップは上限まで入っているか */
  full: boolean;
  shop: ShopAccess;
  onChips: (c: ChipSet) => void;
  /** 狙いの札（チーム戦）を変える。渡したときだけ「狙い」の段を出す */
  onAims?: (a: AimChip[]) => void;
  refresh: () => void;
}

/** 段 1 つの中身（役割の段と、狙いの段で同じ作り）。狙いの段は、札の do に狙い方を入れて渡す */
interface Lane {
  /** 積み木の名前の頭（役割の鍵か AIM） */
  id: string;
  label: string;
  /** 見出しの右に添える短い言葉（狙いの段の「チーム戦だけ」） */
  tag?: string;
  dflt: string;
  list: Chip[];
  doCls: string;
  doLead: string;
  doName: (k: string) => string;
  doGroups: (cur: string) => [string, PickItem[]][];
  /** パーツが無くて使えない行動か */
  lack: (k: string) => boolean;
  use: (c: Chip, i: number) => ChipUse | undefined;
  /** 足す札の右の積み木の最初の値（無ければ足せない） */
  first?: string;
  full: boolean;
  addLabel: string;
  change: (fn: (l: Chip[]) => void) => void;
}

/** 役割ごとの段（札の並び・「なければ…」・足すボタン）を、移動・攻撃・防御の順に返す。onAims があれば、最後に狙いの段 */
export function chipLanes(x: LaneCtx): HTMLElement[] {
  const D = GAME_DATA;
  const { b, acts } = x;
  const spot = spotNow(Date.now(), b);
  const partFor = (k: string): string => needName(D, k, getLang() === 'en');
  const isRead = (k: string) => D.conditions[k]?.g === '読む';

  /** 積み木のボタンと選び窓。押すと札の下に選択肢を見出しごとに並べ、選ぶと閉じる */
  const block = (
    id: string,
    cls: string,
    lead: string,
    label: string,
    groups: [string, PickItem[]][],
    cur: string,
    onPick: (k: string) => void,
  ): [HTMLElement, HTMLElement | null] => {
    const open = openPick === id;
    const btn = h('button', `tacblk ${cls}${open ? ' open' : ''}`) as HTMLButtonElement;
    const [main, sub] = splitName(label);
    const tx = h('span', 'tacl');
    tx.append(h('b', '', main));
    if (sub) tx.append(h('small', '', sub));
    if (lead) btn.append(h('span', 'taclead', lead));
    btn.append(tx);
    btn.setAttribute('aria-expanded', String(open));
    if (refocus === id) {
      refocus = null;
      requestAnimationFrame(() => {
        btn.focus({ preventScroll: true });
        // 長い選び窓を下まで送って選ぶと、閉じた分だけ画面が先へ飛ぶ。直していた札まで戻す
        btn.closest('.taccard')?.scrollIntoView({ block: 'nearest' });
      });
    }
    btn.onclick = () => {
      if (open) refocus = id;
      openPick = open ? null : id;
      x.refresh();
    };
    if (!open) return [btn, null];
    const pop = h('div', 'pickpop');
    pop.setAttribute('role', 'listbox');
    for (const [title, items] of groups) {
      if (title) pop.append(h('div', 'pgroup', title));
      const grid = h('div', 'pgrid');
      for (const it of items) {
        const o = h('button', 'popt' + (it.key === cur ? ' on' : '')) as HTMLButtonElement;
        o.setAttribute('role', 'option');
        o.setAttribute('aria-selected', String(it.key === cur));
        const text = h('span', 'potx', it.label);
        if (it.help) text.append(h('small', '', it.help));
        o.append(text);
        if (it.help) o.title = it.help;
        if (it.tag) o.append(h('span', 'ptag lock', it.tag));
        o.disabled = !!it.disabled;
        o.onclick = () => {
          openPick = null;
          refocus = id;
          if (it.key === cur) x.refresh();
          else onPick(it.key);
        };
        grid.append(o);
      }
      pop.append(grid);
    }
    // 開いたら今の値に焦点を当てる（キーボード・パッドでそのまま選べる）。
    // 選び窓が長くても、直している札が上に見えたままになるように送る
    requestAnimationFrame(() => {
      const f = pop.querySelector<HTMLElement>('.popt.on') ?? pop.querySelector<HTMLElement>('.popt:not(:disabled)');
      f?.focus({ preventScroll: true });
      pop.scrollIntoView({ block: 'nearest' });
      btn.closest('.taccard')?.scrollIntoView({ block: 'nearest' });
    });
    return [btn, pop];
  };
  const condGroups = (cur: string): [string, PickItem[]][] => {
    const by = new Map<string, PickItem[]>();
    for (const [k, c] of Object.entries(D.conditions)) {
      const has = x.shop.state(`cond.${k}`) === 'owned';
      // 読みの条件は、店の棚と同じ呼び名（読みチップ）で出す
      // チーム向けの条件は、チーム戦でしか成り立たないことを見出しで知らせる
      const g =
        c.g === '読む'
          ? t('readShelf')
          : c.g === 'チーム'
            ? t('condTeam')
            : getLang() === 'en'
              ? (GROUP_EN[c.g] ?? c.g)
              : c.g;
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
          const ok = actUsable(D, k, acts);
          return {
            key: k,
            label: actionName(k, a.name),
            help: actionHelp(k).match(/^.*?[。.](?=\s|$|[^\d])/)?.[0] ?? actionHelp(k),
            disabled: !ok && k !== cur,
            tag: ok ? undefined : t('noPart'),
          };
        }),
    ],
  ];

  const laneOf = (L: Lane): HTMLElement => {
    const lane = h('div', 'taclane');
    lane.setAttribute('role', 'group');
    lane.setAttribute('aria-label', L.label);
    const head = h('div', 'tacrole', L.label);
    if (L.tag) head.append(h('span', 'tactag', L.tag));
    lane.append(head);
    const { id, list, change } = L;
    list.forEach((chip, i) => {
      const lack = L.lack(chip.do);
      const here = spot?.role === id && spot.n === i;
      const card = h('div', 'taccard' + (lack ? ' lack' : '') + (here ? ' spot' : ''));
      const c = D.conditions[chip.if];
      const [ifBtn, ifPop] = block(
        `${id}.${i}.if`,
        'tacif' + (isRead(chip.if) ? ' read' : ''),
        chip.if === 'always' ? '' : t('chipIf'),
        c ? condName(chip.if, c.name) : chip.if,
        condGroups(chip.if),
        chip.if,
        (k) => change((l) => (l[i] = { ...l[i], if: k })),
      );
      const [doBtn, doPop] = block(
        `${id}.${i}.do`,
        L.doCls,
        L.doLead,
        L.doName(chip.do),
        L.doGroups(chip.do),
        chip.do,
        (k) => change((l) => (l[i] = { ...l[i], do: k })),
      );
      const pair = h('span', 'tacpair');
      pair.append(ifBtn, doBtn);
      card.append(h('span', 'tacnum', String(i + 1)), pair);
      // 前の試合での出番（同じ条件・同じ行動の札があったときだけ）
      const previous = L.use(chip, i);
      const use = previous?.share;
      const reason = previous?.unused && chipReason(previous.unused);
      const usage = use === undefined ? '' : use === 0 ? t('chipIdle') : percent(use);
      if (usage) {
        const u = h('span', 'tacuse' + (use === 0 ? ' idle' : ''), usage);
        u.title = reason?.detail ?? t(use === 0 ? 'chipIdleHint' : 'chipUseHint');
        if (here) u.prepend(h('span', 'tacfrom', t('rvTitle')));
        card.append(u);
      } else if (here) card.append(h('span', 'tacuse tacfrom', t('rvTitle')));
      // 入れ替え・外すのあとは、動かした札の同じボタンへ焦点を戻す（キーボード・パッドで続けて押せる）。
      // after は押したあとに焦点を置くボタンの名前。そのボタンが端で押せなくなっていたら、同じ札の押せるボタンへ
      const tools = h('span', 'tactools');
      const tool = (key: UiKey, label: string, disabled: boolean, after: string, fn: (l: Chip[]) => void) => {
        const b2 = h('button', 'tacmini', label) as HTMLButtonElement;
        b2.setAttribute('aria-label', t(key));
        b2.title = t(key);
        b2.disabled = disabled;
        if (refocus === `${id}.${i}.${key}`) {
          refocus = null;
          requestAnimationFrame(() =>
            (b2.disabled ? tools.querySelector<HTMLElement>('.tacmini:not(:disabled)') : b2)?.focus({
              preventScroll: true,
            }),
          );
        }
        b2.onclick = () => {
          refocus = after;
          change(fn);
        };
        tools.append(b2);
      };
      const last = list.length - 1;
      tool('up', '▲', i === 0, `${id}.${i - 1}.up`, (l) => ([l[i - 1], l[i]] = [l[i], l[i - 1]]));
      tool('down', '▼', i === last, `${id}.${i + 1}.down`, (l) => ([l[i + 1], l[i]] = [l[i], l[i + 1]]));
      tool('remove', '✕', false, last ? `${id}.${Math.min(i, last - 1)}.remove` : `${id}.add`, (l) => l.splice(i, 1));
      card.append(tools);
      // パーツが無くて使えない行動は、試合で飛ばされる（ADR-024）。何が要るかだけ短く出す
      if (lack) card.append(h('div', 'tacneed', t('needParts') + partFor(chip.do)));
      if (reason && !(lack && previous?.unused?.reason === 'equipment')) {
        h('div', 'tacwhy', t('rvLast') + ' · ' + reason.detail, card);
      }
      lane.append(card);
      // 選び窓は札の下に全幅で出す
      if (ifPop) lane.append(ifPop);
      if (doPop) lane.append(doPop);
      if (here) {
        ifBtn.setAttribute(
          'aria-description',
          [t('rvTitle'), `${L.label} ${i + 1}`, L.doName(chip.do), usage].filter(Boolean).join(' · '),
        );
        requestAnimationFrame(() => {
          if (!card.isConnected) return;
          setTimeout(() => {
            card.classList.remove('spot');
            ifBtn.removeAttribute('aria-description');
          }, spot.until - Date.now());
          if (!takeSpotFocus(spot)) return;
          card.scrollIntoView({ block: 'center' });
          ifBtn.focus({ preventScroll: true });
        });
      }
    });
    // 段の終わり: どの札も当てはまらないときの動きと、足すボタン
    const foot = h('div', 'tacfoot');
    const add = h('button', 'tacadd', L.addLabel) as HTMLButtonElement;
    const first = L.first;
    add.disabled = L.full || !first;
    if (!first) add.title = t('noPart');
    if (refocus === `${id}.add`) {
      refocus = null;
      requestAnimationFrame(() => add.focus({ preventScroll: true }));
    }
    add.onclick = () => {
      if (!first) return;
      // 足したチップは、条件の選び窓を開いて出す（続けて条件を選べる。「常に」のままでよければ閉じる）
      openPick = `${id}.${list.length}.if`;
      change((l) => l.push({ if: 'always', do: first }));
    };
    foot.append(h('span', 'tacdflt', L.dflt), add);
    lane.append(foot);
    return lane;
  };

  const lanes = ROLES.map((role) =>
    laneOf({
      id: role,
      label: t(ROLE_LABEL[role]),
      dflt: t(ROLE_DEFAULT[role]),
      list: b.chips[role],
      doCls: 'tacdo',
      doLead: '',
      doName: (k) => actionName(k, D.actions[k]?.name ?? k),
      doGroups: (cur) => actGroups(role, cur),
      lack: (k) => !actUsable(D, k, acts),
      use: (c, i) => lastChip(role, c, b.chips[role].slice(0, i)),
      // 足すチップの最初の行動は、今のパーツで使える物にする。使える行動がない役割（盾も回避もない防御）は足せない
      first: Object.entries(D.actions).find(([k, a]) => a.role === role && actUsable(D, k, acts))?.[0],
      full: x.full,
      addLabel: t('addChip'),
      change: (fn) => {
        const c: ChipSet = { mv: [...b.chips.mv], at: [...b.chips.at], df: [...b.chips.df] };
        fn(c[role]);
        clearSpot();
        x.onChips(c);
      },
    }),
  );
  const { onAims } = x;
  if (!onAims) return lanes;
  // 狙いの段（チーム戦、ADR-201）: 右の積み木は狙う相手。足す札の最初は「弱っている敵」（「近い敵」は札が無いときと同じなので）
  const aims = (b.aims ?? []).map((a): Chip => ({ if: a.if, do: a.to }));
  lanes.push(
    laneOf({
      id: AIM,
      label: t('aimLane'),
      tag: t('aimOnly'),
      dflt: t('dfltAim'),
      list: aims,
      doCls: 'tacdo tacaim',
      doLead: t('aimTo'),
      doName: aimName,
      doGroups: () => [['', AIM_KEYS.map((k) => ({ key: k, label: aimName(k) }))]],
      lack: () => false,
      use: () => undefined,
      first: 'weak' satisfies AimKey,
      full: aims.length >= AIM_MAX,
      addLabel: t('addAim'),
      change: (fn) => {
        const l = [...aims];
        fn(l);
        onAims(l.map((c) => ({ if: c.if, to: c.do as AimKey })));
      },
    }),
  );
  return lanes;
}
