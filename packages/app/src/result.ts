/**
 * 試合の結果カード: 勝ち負け・決まり方・2台の成績・賞金と進み、次の一手（ADR-102 の 5: 大きなボタン1つ）。
 * 成績は「読み合い」を振り返る材料（読み勝ち・最大連続HIT・命中率）を並べ、組み直しのきっかけにする。
 */
import type { Build, StopTally, Winner } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { stageName, t } from './i18n';
import { percent, shotCounts, type ReviewView } from './review';
import type { CoachView } from './coach';
import { victoryMedal } from './result-medal';
import { coachBox } from './coach-box';
import { portrait } from './menu-panels';
import { tuningNotes, type EditTarget } from './result-tuning';
import { h } from './dom';
import { navIcon } from './nav';
import { functionIcon, type FunctionIcon } from './function-icons';
import type { TrialPair } from './trial';
import { trialView } from './trial-view';
import { gainBox, type Gain, type Wearer } from './gain-box';
import { confetti } from './league-win';
import { contributionPanel } from './contribution-panel';

/** 1台ぶんの成績（エンジンの結果から作る） */
export interface SideStats {
  dealt: number;
  hits: number;
  shots: number;
  chain: number;
  reads: number;
  /** 自分の攻撃が止められた内訳（振り返り「なぜ通らなかったか」、ADR-237）。古い記録・チーム戦にはない */
  stop?: StopTally;
}

export interface ResultInfo {
  /** 勝利の印が着地した瞬間の音。見本と再描画では渡さない。 */
  onStamp?: () => void;
  comparison?: TrialPair;
  restore?: () => void;
  win: Winner;
  ko: boolean;
  /** 場外で決まった（机のはし） */
  out?: boolean;
  mine: boolean;
  /** チーム戦（2 対 2）。見出しを「チームの勝ち」にし、成績はチームの合計 */
  team?: boolean;
  /** 左右の名前（表示用に訳したもの。チーム戦は「自分 ＆ 相棒」） */
  names: [string, string];
  machines?: readonly Build[];
  stage?: string;
  seconds?: number;
  /** 自分のガレージへ直行できる通常の試合だけに渡す。 */
  edit?: (target: EditTarget) => void;
  stats: [SideStats, SideStats];
  /** 賞金・昇格などの一言（なければ出さない） */
  note?: string;
  /** 増えたコインと品。wearer があれば、その場で付けられる */
  gain?: Gain;
  wearer?: Wearer;
  /** 昇格・制覇の見出し（札の上に大きく出して、紙吹雪を降らせる）。なければ出さない */
  promo?: string;
  /** 戻るボタンの文言（ランクマッチなど、戻り先がガレージでないとき） */
  back?: string;
  /** 練習の相手がリーグの次の相手なら、本番へ進む。 */
  league?: () => void;
  /** 練習なら常に、リーグでは勝てなかったとき、同じ相手に再挑戦する。 */
  rematch?: 'always' | 'loss';
  /** 自分の試合の振り返り（何に削られたか・作戦の働き）。なければ出さない */
  review?: ReviewView;
  /** デザイン確認画面では内訳を開いた例を表示する */
  reviewOpen?: boolean;
  /** リーグ前半で負けたときの一言と直すボタン（ADR-178）。なければ出さない */
  coach?: CoachView;
}

interface ResultAction {
  key: 'next' | 'replay' | 'again' | 'fix' | 'league';
  icon?: 'garage' | 'retry' | 'next';
  label: string;
  run: () => void;
}

/** 小ボタンを左から、最後が主ボタン。画面の見た目と Tab の順序をそろえる。 */
export function resultActions(
  r: Pick<ResultInfo, 'mine' | 'back' | 'win' | 'coach' | 'rematch' | 'comparison' | 'league'>,
  onNext: () => void,
  onReplay: () => void,
  onAgain?: () => void,
): ResultAction[] {
  const actions: ResultAction[] = [{ key: 'replay', label: t('replay'), run: onReplay }];
  let main: ResultAction = {
    key: 'next',
    icon: r.mine && !r.back ? 'garage' : undefined,
    label: r.back ?? (r.mine ? t('rebuild') : t('next')),
    run: onNext,
  };
  if (r.mine && onAgain && !r.back) {
    const retry = r.rematch === 'always' || (r.rematch === 'loss' && r.win !== 0);
    const again: ResultAction = {
      key: 'again',
      icon: retry ? 'retry' : undefined,
      label: t(r.comparison ? 'trialNormal' : r.rematch === 'always' ? 'practiceAgain' : retry ? 'retry' : 'nextMatch'),
      run: onAgain,
    };
    if ((r.win === 0 || r.coach?.preferRetry) && !r.comparison) {
      actions.push(main);
      main = again;
    } else actions.push(again);
  }
  if (r.coach?.btn) {
    actions.push(main);
    main = { key: 'fix', label: r.coach.btn.label, run: r.coach.btn.run };
  }
  // 練習で勝てた組みは、組み直しの画面を挟まずに本番へ
  if (r.league && r.win === 0) {
    actions.push(main);
    main = { key: 'league', icon: 'next', label: t('trialToLeague'), run: r.league };
  }
  return [...actions, main];
}

/** ガレージの入口はホームと同じ印。コーチの「付けて再戦」はスパナで区別する。 */
function mark(key: FunctionIcon | 'garage') {
  const span = h('span', 'rmark');
  span.innerHTML = key === 'garage' ? navIcon('garage', 20) : functionIcon(key);
  return span;
}

/**
 * 結果カードを root に描く。onNext は「ガレージへ（組み直す）／別の試合」、onReplay は「もう一度見る」。
 * 自分の試合で onAgain があれば「次の試合」も出す。大きなボタンは勝てば次の試合、負けたら組み直す（ADR-137）。
 * 返り値の要素の大きなボタンに、出したときに焦点を当てる（Enter で進める）
 */
export function renderResult(
  root: HTMLElement,
  r: ResultInfo,
  onNext: () => void,
  onReplay: () => void,
  onAgain?: () => void,
): HTMLButtonElement {
  const outcome = r.win === -1 ? 'draw' : r.mine ? (r.win === 0 ? 'win' : 'lose') : 'watch';
  root.className = `result ${outcome}`;
  const big =
    r.win === -1
      ? t('draw')
      : r.mine
        ? t(r.win === 0 ? (r.team ? 'teamYouWin' : 'youWin') : r.team ? 'teamYouLose' : 'youLose')
        : // 観戦: チーム戦は「（先頭の名前）チーム」で短く言う（2 台の名前を並べると見出しが 2 行に割れる）
          `${r.team ? t('teamOf').replace('{0}', r.names[r.win].split(' ＆ ')[0]) : r.names[r.win]}${t('win')}`;
  const stamp = outcome === 'win' && !r.team;
  const card = h('div', 'rcard');
  card.dataset.winner = String(r.win);
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', big);
  const header = h('div', 'rtitle', '', card);
  const how = r.out ? t('ringOut') : r.ko ? t('ko') : t('timeUp');
  const title = h('h2', 'rbig', big);
  const finish = h('span', 'rhow', how);
  if (r.seconds !== undefined) h('b', '', r.seconds.toFixed(1) + t('sec'), finish);
  header.append(mark(outcome === 'draw' ? 'draw' : outcome === 'win' && !stamp ? 'win' : 'finish'), title, finish);
  if (r.stage) finish.before(h('span', 'rstage', stageName(r.stage, GAME_DATA.stages[r.stage]?.name ?? r.stage)));
  const body = h('div', 'rbody', '', card);
  if (r.promo) {
    // 昇格・制覇: リボンの見出しと紙吹雪（ふつうの1勝と見分けが付く節目のごほうび）
    card.append(confetti());
    header.prepend(h('div', 'rpromo', r.promo));
  }
  body.append(scoreTable(r, stamp));
  const gain = r.gain && gainBox(r.gain, r.wearer);
  if (gain) body.append(gain);
  if (r.note) h('div', 'rnote', r.note, body);
  const edit = r.mine && !r.back && !r.team ? r.edit : undefined;
  if (r.comparison) body.append(trialView(r.comparison, edit, r.restore));
  if (r.coach) body.append(coachBox(r.coach));
  if (r.review) body.append(reviewBox(r.review, r.reviewOpen ?? false, edit));

  const btns = h('div', 'rbtns', '', card);
  const buttons = resultActions(r, onNext, onReplay, onAgain).map(({ key, icon, label, run }) => {
    const btn = h('button', 'r' + key, '', btns);
    btn.type = 'button';
    btn.append(mark(icon ?? (key as FunctionIcon)), h('span', 'rlabel', label));
    btn.onclick = run;
    return btn;
  });
  const main = buttons.at(-1)!;
  main.classList.add('primary');
  root.replaceChildren(card);
  return main;
}

/** サーバーの録画には全ダメージの回数も含まれるので、内訳を優先する。 */
function accuracyOf(s: SideStats): number | null {
  const { hits, shots } = s.stop ? shotCounts(s.stop) : s;
  return shots && hits <= shots ? Math.round((100 * hits) / shots) : null;
}

/** 札に見える整数で長さと優勢を比べる。命中率は100％、ほかは両者の大きい方が棒いっぱい。 */
export function resultRows(stats: ResultInfo['stats']) {
  const rows: [string, (s: SideStats) => number | null, boolean?][] = [
    [t('resDealt'), (s) => Math.round(s.dealt)],
    [t('resAcc'), accuracyOf, true],
    [t('resChain'), (s) => s.chain],
    [t('resReads'), (s) => s.reads],
  ];
  return rows.map(([label, get, accuracy]) => {
    const a = get(stats[0]),
      b = get(stats[1]);
    const max = Math.max(a ?? 0, b ?? 0, accuracy ? 100 : 1);
    const cell = (n: number | null, other: number | null) => ({
      text: n === null ? '—' : String(n) + (accuracy ? '%' : ''),
      share: (n ?? 0) / max,
      lead: n !== null && other !== null && n > other,
    });
    return { label, left: cell(a, b), right: cell(b, a) };
  });
}

function scoreTable(r: ResultInfo, stamp: boolean) {
  const table = h('table', 'rstats');
  if (!r.team) table.dataset.solo = '';
  // 実際に表が沈んだ瞬間に鳴らす。印の回転や光の線から伝わる開始イベントは除く。
  if (stamp && r.onStamp)
    table.onanimationstart = (event) => {
      if (event.target !== table || event.animationName !== 'medalPress') return;
      table.onanimationstart = null;
      r.onStamp?.();
    };
  const head = table.createTHead().insertRow();
  const side = (k: 0 | 1) => {
    const th = h('th', k === 0 ? 'ra' : 'rb');
    th.scope = 'col';
    th.title = r.names[k];
    const faces = h('div', 'rfaces');
    r.machines?.forEach((b, i) => {
      if ((i & 1) === k) faces.append(portrait(b, k, 'rface'));
    });
    if (faces.childElementCount) th.append(faces);
    const lines = r.team ? r.names[k].split(' ＆ ') : [r.names[k]];
    lines.forEach((name, i) => h('span', '', (i ? '＆ ' : '') + name, th));
    if (stamp && k === 0) th.append(victoryMedal());
    return th;
  };
  head.append(side(0), h('td', 'rk', 'VS'), side(1));
  const body = table.createTBody();
  for (const { label, left, right } of resultRows(r.stats)) {
    const row = body.insertRow();
    const cell = (cls: string, value: typeof left) => {
      const td = h('td', cls + (value.lead ? ' lead' : ''));
      const inner = h('div', 'rvalue', '', td);
      h('b', '', value.text, inner);
      h('i', '', '', inner).style.setProperty('--share', String(value.share));
      return td;
    };
    const th = h('th', 'rk', label);
    th.scope = 'row';
    row.append(cell('ra', left), th, cell('rb', right));
  }
  return table;
}

/**
 * 振り返りは戦績を見てから開く。
 * 左に「何に削られたか」の棒、右に「作戦の働き」（チップごとの選ばれていた時間。0 のチップは「一度も選ばれず」）。
 * 左右の行は同じ高さ・同じ間隔で並べ、段をそろえる（hisato:「リザルトの内訳は左右で段を合わせてほしい」）。
 * そのため役割（移動・攻撃・防御）は見出しの行にせず、その役割の最初の行の頭に書く。
 * 自機の編集先は、内訳を開いたときに数字の下で選べる。各作戦の行からもその札へ行ける。
 */
function reviewBox(v: ReviewView, open: boolean, edit?: (target: EditTarget) => void): HTMLElement {
  const box = document.createElement('details');
  box.className = 'rview';
  box.open = open;
  const sum = h('summary', '', edit ? t('rvDetail') : t('rvTitle'));
  const top = v.hurt[0];
  if (top) h('small', 'rvbrief', `${top.name} · ${t('rvDamageShare').replace('{0}', percent(top.share))}`, sum);
  if (edit && v.chips.length) h('small', 'rvedit', t('rvChipEdit'), sum);
  // 自分で開いたときは、振り返りを札の上へ寄せる（数字の表の下に隠れて、チップの行が 1〜2 行しか見えないため）
  sum.onclick = () => requestAnimationFrame(() => box.open && box.scrollIntoView({ block: 'start' }));
  box.append(sum);
  if (v.contribution) box.append(contributionPanel(v.contribution));
  const bar = (cls: string, label: string, share: number, note = '', go?: () => void) => {
    const row = h(go ? 'button' : 'div', 'rvrow ' + cls + (go ? ' go' : ''));
    row.title = label;
    if (go) {
      row.onclick = go;
      row.title += ` · ${t('rvFix')}`;
      row.setAttribute('aria-label', `${label} · ${note || percent(share)} · ${t('rvFix')}`);
    }
    const b = h('i', 'rvbar');
    b.style.setProperty('--w', String(Math.max(0, Math.min(1, share))));
    row.append(h('span', 'rvname', label), b, h('span', 'rvnum', note || percent(share)));
    return row;
  };
  const cols = h('div', 'rvcols');
  const hurt = h('div', 'rvcol');
  hurt.append(h('b', '', t('rvHurt')));
  if (v.hurt.length) for (const x of v.hurt) hurt.append(bar('hurt', x.name, x.share));
  else hurt.append(h('p', 'rvnone', t('rvNoHurt')));
  // 攻撃の記録も左の列に置き、右の作戦を長くても一緒に読めるようにする。
  if (v.stop?.length) {
    h('b', 'rvstop', t('rvStop'), hurt);
    for (const s of v.stop) hurt.append(bar('stop s-' + s.kind, s.name, s.share));
  }
  const chips = h('div', 'rvcol rvuse');
  chips.append(h('b', '', t('rvChips')));
  if (!v.chips.length) chips.append(h('p', 'rvnone', t('rvNoChips')));
  let role = '';
  for (const c of v.chips) {
    // 役割の名前は、その役割の最初の行の頭にだけ書く（2 行目からは空けておく）
    chips.append(h('span', 'rvrole', c.role !== role ? (role = c.role) : ''));
    const idle = c.share === 0;
    const go = edit && (() => edit({ tab: 'chips', role: c.key, n: c.n }));
    const note = idle ? (c.reason ? t('chipIdle') + ' · ' + c.reason.short : t('rvIdle')) : '';
    const row = bar(idle ? 'use idle' : 'use', c.text, c.share, note, go);
    row.title += '\n' + (c.reason?.detail ?? t(idle ? 'chipIdleHint' : 'chipUseHint'));
    chips.append(row);
  }
  cols.append(hurt, chips);
  box.append(cols);
  const notes = edit && tuningNotes(v, edit);
  if (notes) box.append(notes);
  return box;
}
