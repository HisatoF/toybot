/**
 * 試合の結果カード: 勝ち負け・決まり方・2台の成績・賞金と進み、次の一手（ADR-102 の 5: 大きなボタン1つ）。
 * 成績は「読み合い」を振り返る材料（読み勝ち・最大連続HIT・命中率）を並べ、組み直しのきっかけにする。
 */
import type { Build, Role, StopTally, Winner } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { stageName, t } from './i18n';
import { percent, type ReviewView } from './review';
import type { CoachView } from './coach';
import { portrait } from './menu-panels';
import { tuningNotes, type EditTarget } from './result-tuning';
import { h } from './dom';
import { navIcon } from './nav';
import { functionIcon, type FunctionIcon } from './function-icons';
import { momentButtons, type MomentLinks } from './replay-panel';
import type { TrialPair } from './trial';
import { trialView } from './trial-view';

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
  comparison?: TrialPair;
  moments?: MomentLinks;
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
  /** 昇格・制覇の見出し（札の上に大きく出して、紙吹雪を降らせる）。なければ出さない */
  promo?: string;
  /** 戻るボタンの文言（ランクマッチなど、戻り先がガレージでないとき） */
  back?: string;
  /** 練習なら常に、リーグでは勝てなかったとき、同じ相手に再挑戦する。 */
  rematch?: 'always' | 'loss';
  /** 自分の試合の振り返り（何に削られたか・作戦の働き）。なければ出さない */
  review?: ReviewView;
  /** 振り返りを最初から開く（初試合、ADR-210） */
  reviewOpen?: boolean;
  /** リーグ前半で負けたときの一言と直すボタン（ADR-178）。なければ出さない */
  coach?: CoachView;
}

interface ResultAction {
  key: 'next' | 'replay' | 'again' | 'fix';
  icon?: 'garage' | 'retry';
  label: string;
  run: () => void;
}

/** 小ボタンを左から、最後が主ボタン。画面の見た目と Tab の順序をそろえる。 */
export function resultActions(
  r: Pick<ResultInfo, 'mine' | 'back' | 'win' | 'coach' | 'rematch' | 'comparison'>,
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
    if (r.win === 0 && !r.comparison) {
      actions.push(main);
      main = again;
    } else actions.push(again);
  }
  if (r.coach?.btn) {
    actions.push(main);
    main = { key: 'fix', label: r.coach.btn.label, run: r.coach.btn.run };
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
  const card = h('div', 'rcard');
  card.dataset.winner = String(r.win);
  card.setAttribute('role', 'region');
  card.setAttribute('aria-label', big);
  const header = h('div', 'rtitle', '', card);
  const how = r.out ? t('ringOut') : r.ko ? t('ko') : t('timeUp');
  const title = h('h2', 'rbig', big);
  const finish = h('span', 'rhow', how);
  if (r.seconds !== undefined) h('b', '', r.seconds.toFixed(1) + t('sec'), finish);
  header.append(mark(outcome === 'draw' ? 'draw' : outcome === 'win' ? 'win' : 'finish'), title, finish);
  if (r.stage) finish.before(h('span', 'rstage', stageName(r.stage, GAME_DATA.stages[r.stage]?.name ?? r.stage)));
  const body = h('div', 'rbody', '', card);
  if (r.promo) {
    // 昇格・制覇: リボンの見出しと紙吹雪（ふつうの1勝と見分けが付く節目のごほうび）
    const bits = h('div', 'rconf');
    for (let k = 0; k < 18; k++) {
      const bit = h('i');
      bit.style.setProperty('--k', String(k));
      bits.append(bit);
    }
    card.append(bits);
    header.prepend(h('div', 'rpromo', r.promo));
  }
  const overview = h('div', 'roverview', '', body);
  const score = h('div', 'rscore', '', overview);
  score.append(scoreTable(r));
  if (r.note) h('div', 'rnote', r.note, score);
  const edit = r.mine && !r.back && !r.team ? r.edit : undefined;
  const notes = edit && r.review && tuningNotes(r.review, edit);
  if (notes) overview.append(notes);
  if (r.comparison) body.append(trialView(r.comparison, edit));
  if (r.moments?.items.length) body.append(momentButtons(r.moments, r.mine ? undefined : r.names[0].split(' ＆ ')[0]));
  if (r.coach) body.append(coachBox(r.coach));
  if (r.review) {
    const toChip = edit && ((role: Role, n: number) => edit({ tab: 'chips', role, n }));
    body.append(reviewBox(r.review, r.reviewOpen || (outcome !== 'win' && !r.coach), toChip));
  }

  const btns = h('div', 'rbtns', '', card);
  const buttons = resultActions(r, onNext, onReplay, onAgain).map(({ key, icon, label, run }) => {
    const btn = h('button', 'r' + key, '', btns);
    btn.type = 'button';
    btn.append(mark(icon ?? key), h('span', 'rlabel', label));
    btn.onclick = run;
    return btn;
  });
  const main = buttons.at(-1)!;
  main.classList.add('primary');
  root.replaceChildren(card);
  return main;
}

/** 札に見える整数で長さと優勢を比べる。命中率は100％、ほかは両者の大きい方が棒いっぱい。 */
export function resultRows(stats: ResultInfo['stats']) {
  const rows: [string, (s: SideStats) => number, boolean?][] = [
    [t('resDealt'), (s) => Math.round(s.dealt)],
    [t('resAcc'), (s) => (s.shots ? Math.round((s.hits / s.shots) * 100) : 0), true],
    [t('resChain'), (s) => s.chain],
    [t('resReads'), (s) => s.reads],
  ];
  return rows.map(([label, get, accuracy]) => {
    const a = get(stats[0]),
      b = get(stats[1]);
    const max = Math.max(a, b, accuracy ? 100 : 1);
    const cell = (n: number, other: number) => ({
      text: String(n) + (accuracy ? '%' : ''),
      share: n / max,
      lead: n > other,
    });
    return { label, left: cell(a, b), right: cell(b, a) };
  });
}

function scoreTable(r: ResultInfo) {
  const table = h('table', 'rstats');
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

/** 案内の一言（見出し＋文）。直すボタンは下の大きなボタンになる */
function coachBox(c: CoachView): HTMLElement {
  const box = h('div', 'rcoach');
  box.append(h('b', '', t('coachTitle')), h('p', '', c.text));
  return box;
}

/**
 * 振り返りの欄（たたんでおける。負け・引き分けのときは開いて出す）:
 * 左に「何に削られたか」の棒、右に「作戦の働き」（チップごとの選ばれていた時間。0 のチップは「一度も選ばれず」）。
 * 左右の行は同じ高さ・同じ間隔で並べ、段をそろえる（hisato:「リザルトの内訳は左右で段を合わせてほしい」）。
 * そのため役割（移動・攻撃・防御）は見出しの行にせず、その役割の最初の行の頭に書く。
 * toChip があれば、チップの行は押せる（作戦タブのその札へ行く）
 */
function reviewBox(v: ReviewView, open: boolean, toChip?: (role: Role, n: number) => void): HTMLElement {
  const box = document.createElement('details');
  box.className = 'rview';
  box.open = open;
  const sum = h('summary', '', toChip ? t('rvDetail') : t('rvTitle'));
  const top = v.hurt[0];
  if (toChip) h('small', 'rvedit', t('rvChipEdit'), sum);
  else if (top) h('small', 'rvbrief', `${t('rvHurt')}　${top.name} ${percent(top.share)}`, sum);
  // 自分で開いたときは、振り返りを札の上へ寄せる（数字の表の下に隠れて、チップの行が 1〜2 行しか見えないため）
  sum.onclick = () => requestAnimationFrame(() => box.open && box.scrollIntoView({ block: 'start' }));
  box.append(sum);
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
  const chips = h('div', 'rvcol rvuse');
  chips.append(h('b', '', t('rvChips')));
  if (!v.chips.length) chips.append(h('p', 'rvnone', t('rvNoChips')));
  let role = '';
  for (const c of v.chips) {
    // 役割の名前は、その役割の最初の行の頭にだけ書く（2 行目からは空けておく）
    chips.append(h('span', 'rvrole', c.role !== role ? (role = c.role) : ''));
    const idle = c.share === 0;
    const go = toChip && (() => toChip(c.key, c.n));
    const row = bar(idle ? 'use idle' : 'use', c.text, c.share, idle ? t('rvIdle') : '', go);
    row.title += '\n' + t(idle ? 'chipIdleHint' : 'chipUseHint');
    chips.append(row);
  }
  cols.append(hurt, chips);
  box.append(cols);
  // 攻撃が止められた所（ADR-237）: 左右の段をずらさないよう、2 列の下に別の欄として 2 つずつ並べる。
  // 当たりは自分の色、外れ・減った傷・撃てなかった時間は灰の棒
  if (v.stop?.length) {
    const stop = h('div', 'rvstop');
    stop.append(h('b', '', t('rvStop')));
    for (const s of v.stop) stop.append(bar('stop s-' + s.kind, s.name, s.share));
    box.append(stop);
  }
  return box;
}
