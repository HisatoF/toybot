/**
 * 試合の結果カード: 勝ち負け・決まり方・2台の成績・賞金と進み、次の一手（ADR-102 の 5: 大きなボタン1つ）。
 * 成績は「読み合い」を振り返る材料（読み勝ち・最大連続HIT・命中率）を並べ、組み直しのきっかけにする。
 */
import type { Role, StopTally, Winner } from '@toybot/types';
import { t } from './i18n';
import type { ReviewView } from './review';
import type { CoachView } from './coach';
import { spotChip } from './tactics-memo';
import { h } from './dom';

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
  win: Winner;
  ko: boolean;
  /** 場外で決まった（机のはし） */
  out?: boolean;
  mine: boolean;
  /** チーム戦（2 対 2）。見出しを「チームの勝ち」にし、成績はチームの合計 */
  team?: boolean;
  /** 左右の名前（表示用に訳したもの。チーム戦は「自分 ＆ 相棒」） */
  names: [string, string];
  stats: [SideStats, SideStats];
  /** 賞金・昇格などの一言（なければ出さない） */
  note?: string;
  /** 昇格・制覇の見出し（札の上に大きく出して、紙吹雪を降らせる）。なければ出さない */
  promo?: string;
  /** 戻るボタンの文言（ランクマッチなど、戻り先がガレージでないとき） */
  back?: string;
  /** 自分の試合の振り返り（何に削られたか・作戦の働き）。なければ出さない */
  review?: ReviewView;
  /** 振り返りを最初から開く（初試合、ADR-210） */
  reviewOpen?: boolean;
  /** リーグ前半で負けたときの一言と直すボタン（ADR-178）。なければ出さない */
  coach?: CoachView;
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
  if (r.promo) {
    // 昇格・制覇: リボンの見出しと紙吹雪（ふつうの1勝と見分けが付く節目のごほうび）
    const bits = h('div', 'rconf');
    for (let k = 0; k < 18; k++) {
      const bit = h('i');
      bit.style.setProperty('--k', String(k));
      bits.append(bit);
    }
    card.append(bits, h('div', 'rpromo', r.promo));
    card.classList.add('promo');
  }
  card.append(h('div', 'rbig', big), h('div', 'rhow', r.out ? t('ringOut') : r.ko ? t('ko') : t('timeUp')));

  // 2台の成績を左右に並べる（左が A、右が B）。勝っている方の数字を明るくする
  const table = h('div', 'rstats');
  // チーム戦の名前（「自分 ＆ 相棒」）は 2 行に分ける（1 行では切れる）
  const head = h('div', 'rrow rhead' + (r.team ? ' duo' : ''));
  const nm = (k: 0 | 1) => (r.team ? r.names[k].replace(' ＆ ', '\n＆ ') : r.names[k]);
  head.append(h('span', 'ra', nm(0)), h('span', 'rk', ''), h('span', 'rb', nm(1)));
  table.append(head);
  const rows: [string, (s: SideStats) => number, (n: number) => string][] = [
    [t('resDealt'), (s) => s.dealt, (n) => String(Math.round(n))],
    [t('resAcc'), (s) => (s.shots ? s.hits / s.shots : 0), (n) => `${Math.round(n * 100)}%`],
    [t('resChain'), (s) => s.chain, (n) => String(n)],
    [t('resReads'), (s) => s.reads, (n) => String(n)],
  ];
  for (const [label, get, fmt] of rows) {
    const a = get(r.stats[0]),
      b = get(r.stats[1]);
    const row = h('div', 'rrow');
    row.append(
      h('span', 'ra' + (a > b ? ' lead' : ''), fmt(a)),
      h('span', 'rk', label),
      h('span', 'rb' + (b > a ? ' lead' : ''), fmt(b)),
    );
    table.append(row);
  }
  card.append(table);
  if (r.note) card.append(h('div', 'rnote', r.note));
  if (r.coach) card.append(coachBox(r.coach));
  // 「戻る」がガレージへ行く試合（ふつうの自分の試合）では、振り返りのチップを押すと作戦タブのその札へ行ける
  const toChip = r.mine && !r.back ? (role: Role, n: number) => (spotChip(role, n), onNext()) : undefined;
  if (r.review) card.append(reviewBox(r.review, r.reviewOpen || (outcome !== 'win' && !r.coach), toChip));

  const btns = h('div', 'rbtns');
  const replay = h('button', 'rreplay', t('replay')) as HTMLButtonElement;
  replay.onclick = onReplay;
  const next = h('button', 'rnext', r.back ?? (r.mine ? t('rebuild') : t('next'))) as HTMLButtonElement;
  next.onclick = onNext;
  btns.append(replay, next);
  let main = next;
  if (r.mine && onAgain) {
    const again = h('button', 'ragain', t('nextMatch')) as HTMLButtonElement;
    again.onclick = onAgain;
    btns.append(again);
    if (r.win === 0) main = again;
  }
  // 直すボタンがあれば、それを大きなボタンにする（負けたら直して再戦が次の一手）
  if (r.coach?.btn) {
    const fix = h('button', 'rfix', r.coach.btn.label) as HTMLButtonElement;
    fix.onclick = r.coach.btn.run;
    btns.append(fix);
    main = fix;
  }
  main.classList.add('primary');
  card.append(btns);
  root.replaceChildren(card);
  return main;
}

/** 案内の一言（見出し＋文）。直すボタンは下の大きなボタンになる */
function coachBox(c: CoachView): HTMLElement {
  const box = h('div', 'rcoach');
  box.append(h('b', '', t('coachTitle')), h('p', '', c.text));
  return box;
}

/**
 * 振り返りの欄（たたんでおける。負け・引き分けのときは開いて出す）:
 * 左に「何に削られたか」の棒、右に「作戦の働き」（チップごとの選ばれていた時間。0 のチップは「一度も当てはまらず」）。
 * 左右の行は同じ高さ・同じ間隔で並べ、段をそろえる（hisato:「リザルトの内訳は左右で段を合わせてほしい」）。
 * そのため役割（移動・攻撃・防御）は見出しの行にせず、その役割の最初の行の頭に書く。
 * toChip があれば、チップの行は押せる（作戦タブのその札へ行く）
 */
function reviewBox(v: ReviewView, open: boolean, toChip?: (role: Role, n: number) => void): HTMLElement {
  const box = document.createElement('details');
  box.className = 'rview';
  box.open = open;
  const sum = h('summary', '', t('rvTitle'));
  // 自分で開いたときは、振り返りを札の上へ寄せる（数字の表の下に隠れて、チップの行が 1〜2 行しか見えないため）
  sum.onclick = () => requestAnimationFrame(() => box.open && box.scrollIntoView({ block: 'start' }));
  box.append(sum);
  const pct = (x: number) => `${Math.round(x * 100)}%`;
  const bar = (cls: string, label: string, share: number, note = '', go?: () => void) => {
    const row = h(go ? 'button' : 'div', 'rvrow ' + cls + (go ? ' go' : ''));
    if (go) [row.onclick, row.title] = [go, t('rvFix')];
    const b = h('i', 'rvbar');
    b.style.setProperty('--w', String(Math.max(0.02, Math.min(1, share))));
    row.append(h('span', 'rvname', label), b, h('span', 'rvnum', note || pct(share)));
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
    const idle = c.share < 0.005;
    const go = toChip && (() => toChip(c.key, c.n));
    chips.append(bar(idle ? 'use idle' : 'use', c.text, c.share, idle ? t('rvIdle') : '', go));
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
