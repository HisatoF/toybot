/** ガレージの直前の相手と、比較の基準を選ぶ操作。 */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import { h } from './dom';
import { npcName, stageName, t, type UiKey } from './i18n';
import type { NextMatch } from './menu-panels';
import type { Rival } from './solo-match';
import type { Trial, TrialSession } from './trial';
import { rateText, tenths, TRIES, winsOf } from './try-many';
import { restoreTrial, trialChanges } from './trial-changes';

/** 見出しに置くのは「試す」1 つだけ。操作が増えても減っても、ほかのボタンの場所が動かない（ADR-303） */
export function tryPanel(): HTMLDetailsElement {
  const box = document.createElement('details');
  box.className = 'glast';
  const close = (back: boolean) => {
    if (!box.open) return;
    box.open = false;
    if (back) box.querySelector('summary')?.focus();
  };
  document.addEventListener('pointerdown', (e) => !box.contains(e.target as Node) && close(false));
  // 開いている間の Esc は、焦点がどこにあっても「試す」を閉じるだけにする（ガレージを出ない）
  window.addEventListener(
    'keydown',
    (e) => {
      if (e.key !== 'Escape' || !box.open || !box.isConnected || box.hidden) return;
      e.stopImmediatePropagation();
      e.preventDefault();
      close(true);
    },
    true,
  );
  // 試合へ移るボタンを押したら、戻ってきたときに開いたままにしない
  box.addEventListener('click', (e) => (e.target as Element).closest('.grehearse, .gtrial') && close(false));
  return box;
}

const placeOf = (r: Rival) => stageName(r.stage, GAME_DATA.stages[r.stage]?.name ?? r.stage);
/** 見出し 1 行: どの試合の話か・相手・場所 */
function rivalLine(r: Rival, what: UiKey): HTMLElement {
  const label = h('div', 'glast-info');
  label.append(h('small', '', t(what)), h('b', '', npcName(r.b.name)), h('span', '', placeOf(r)));
  return label;
}

/**
 * まとめて試す相手。負けた相手だけ（ADR-316）: 挑む前に結果が分かると、本番を見なくなる。
 * リーグのこれからの相手に前に負けていればその相手、そうでなければ直前に負けた相手
 */
export function tryRival(last: Rival, { league, opp, retry }: NextMatch): Rival | undefined {
  if (league && retry) return { b: opp, stage: league.stage };
  return last.lost ? last : undefined;
}

/** 「試す」の札と中身: 相手と場所、まとめて試す（負けた相手だけ）、練習。比較の操作（trialControls）は後ろに足す */
export function tryBody(
  last: Rival,
  button: HTMLButtonElement,
  valid: boolean,
  build: Build,
  next: NextMatch,
  base?: Trial,
) {
  const rival = tryRival(last, next);
  const name = npcName(last.b.name);
  const stage = placeOf(last);
  const label = rivalLine(last, base?.pinned ? 'trialPinned' : 'rvLast');
  button.textContent = t('rvPractice');
  button.title = t('rvPreview');
  button.setAttribute('aria-label', `${t('rvPractice')} · ${name} · ${stage}`);
  button.disabled = !valid;
  const panel = h('div', 'gtry');
  const ten = rival && tryRow(build, rival, valid, base?.a);
  if (ten && rival.b.name !== last.b.name) panel.append(rivalLine(rival, 'nextOpp'), ten, h('hr'), label, button);
  else panel.append(label, ...(ten ? [ten] : []), button);
  const title = t(rival ? 'tryOpen' : 'tryWith').replace('{0}', npcName((rival ?? last).b.name));
  return [h('summary', '', title), panel] as const;
}

/** まとめて試した勝ち数。同じ組みは何度試しても同じなので、ガレージにいる間は覚えておく */
const tried = new Map<string, number>();
const fighter = ({ name: _, paint: __, ...b }: Build) => b;

/** 見ずに何回も戦わせて、どのくらい勝てるかを割合で出す。前の試合の組みがあれば、並べて比べる */
function tryRow(build: Build, last: Rival, valid: boolean, before?: Build): HTMLElement {
  const box = h('div', 'gten');
  const go = h('button', 'gten-go', t('tryTen').replace('{0}', String(TRIES)), box);
  const out = h('div', 'gten-out', '', box);
  out.setAttribute('aria-live', 'polite');
  const key = (b: Build) => JSON.stringify([fighter(b), last.b.name, last.stage]);
  const rows: [string, Build][] = [[t('tryNow'), build]];
  if (before && key(before) !== key(build)) rows.push([t('tryBefore'), before]);
  const show = () => {
    out.replaceChildren(
      ...rows.map(([name, b]) => {
        const wins = tried.get(key(b)) ?? 0;
        const row = h('p', '', '');
        const bar = h('i', 'gten-bar');
        for (let i = 0; i < 10; i++) h('span', i < tenths(wins) ? 'won' : '', '', bar);
        row.append(h('span', '', name), bar, h('b', '', rateText(wins)));
        return row;
      }),
    );
  };
  go.disabled = !valid;
  if (rows.every(([, b]) => tried.has(key(b)))) show();
  else out.append(h('small', '', t('tryHint')));
  go.onclick = async () => {
    go.disabled = true;
    out.replaceChildren(h('small', '', t('tryBusy')));
    await Promise.all(
      rows.map(async ([, b]) => {
        if (!tried.has(key(b))) tried.set(key(b), await winsOf(b, last.b, last.stage));
      }),
    );
    go.disabled = false;
    if (document.activeElement === document.body) go.focus({ preventScroll: true });
    show();
  };
  return box;
}

/** ボタンの下の、何が起きるかの 1 行 */
const note = (text: string) => h('small', 'gtrial-note', text);

interface TrialActions {
  run: () => void;
  toggle: () => void;
  restore: (source: Trial) => void;
}

export function trialControls(
  session: TrialSession,
  build: Build,
  valid: boolean,
  wallet: Wallet,
  actions: TrialActions,
) {
  const { baseline, previous } = session;
  const changes = trialChanges(baseline.a, build);
  const run = h('button', 'gtrial', t('trialRun'));
  const hint = t(baseline.pinned ? 'trialPinnedHint' : 'trialHint');
  const summary = changes.map((c) => `${c.label} · ${c.before} → ${c.after}`).join('\n');
  run.disabled = !valid;
  run.title = summary || t('trialNoChanges');
  run.setAttribute('aria-label', `${t('trialRun')} · ${hint} ${run.title}`);
  if (changes.length) h('small', '', t('trialChanges').replace('{0}', String(changes.length)), run);
  run.onclick = actions.run;
  const pin = h('button', 'gtrial-pin', t(baseline.pinned ? 'trialUnpin' : 'trialPin'));
  pin.setAttribute('aria-pressed', String(!!baseline.pinned));
  pin.onclick = actions.toggle;

  // 試運転直後は比較前へ、さらに編集したら今回の基準へ戻せる。
  const source = changes.length ? baseline : !baseline.pinned && previous;
  const notes = [run, note(hint), pin, note(t(baseline.pinned ? 'trialUnpinHint' : 'trialPinHint'))];
  if (!source || (!changes.length && !trialChanges(source.a, build).length)) return notes;
  const undo = h('button', 'gtrial-undo', t(changes.length ? 'trialReset' : 'trialRestore'));
  undo.disabled = !restoreTrial(source.a, build, wallet);
  if (undo.disabled) {
    undo.title = t('trialUnavailable');
    undo.setAttribute('aria-label', undo.title);
  }
  undo.onclick = () => actions.restore(source);
  return [...notes, undo];
}
