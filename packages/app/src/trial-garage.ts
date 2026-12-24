/** ガレージの直前の相手と、比較の基準を選ぶ操作。 */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import { h } from './dom';
import { npcName, stageName, t } from './i18n';
import type { Rival } from './solo-match';
import type { Trial, TrialSession } from './trial';
import { TRIES, winsOf } from './try-many';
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

/** 「試す」の札と中身: 相手と場所、まとめて試す、練習。比較の操作（trialControls）は後ろに足す */
export function tryBody(last: Rival, button: HTMLButtonElement, valid: boolean, build: Build, base?: Trial) {
  const name = npcName(last.b.name);
  const stage = stageName(last.stage, GAME_DATA.stages[last.stage]?.name ?? last.stage);
  const label = h('div', 'glast-info');
  label.append(h('small', '', t(base?.pinned ? 'trialPinned' : 'rvLast')), h('b', '', name), h('span', '', stage));
  button.textContent = t('rvPractice');
  button.title = t('rvPreview');
  button.setAttribute('aria-label', `${t('rvPractice')} · ${name} · ${stage}`);
  button.disabled = !valid;
  const panel = h('div', 'gtry');
  panel.append(label, tryRow(build, last, valid, base?.a), button);
  return [h('summary', '', t('tryOpen').replace('{0}', name)), panel] as const;
}

/** まとめて試した勝ち数。同じ組みは何度試しても同じなので、ガレージにいる間は覚えておく */
const tried = new Map<string, number>();
const fighter = ({ name: _, paint: __, ...b }: Build) => b;

/** 見ずに 10 回戦わせて、勝った数を出す。前の試合の組みがあれば、並べて比べる */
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
        for (let i = 0; i < TRIES; i++) h('span', i < wins ? 'won' : '', '', bar);
        row.append(
          h('span', '', name),
          bar,
          h('b', '', t('tryWins').replace('{0}', String(wins)).replace('{1}', String(TRIES))),
        );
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
  run.title = hint + '\n' + (summary || t('trialNoChanges'));
  run.setAttribute('aria-label', `${t('trialRun')} · ${run.title}`);
  if (changes.length) h('small', '', t('trialChanges').replace('{0}', String(changes.length)), run);
  run.onclick = actions.run;
  const pin = h('button', 'gtrial-pin', t(baseline.pinned ? 'trialUnpin' : 'trialPin'));
  pin.setAttribute('aria-pressed', String(!!baseline.pinned));
  pin.title = t(baseline.pinned ? 'trialUnpinHint' : 'trialPinHint');
  pin.onclick = actions.toggle;

  // 試運転直後は比較前へ、さらに編集したら今回の基準へ戻せる。
  const source = changes.length ? baseline : !baseline.pinned && previous;
  if (!source || (!changes.length && !trialChanges(source.a, build).length)) return [run, pin];
  const undo = h('button', 'gtrial-undo', t(changes.length ? 'trialReset' : 'trialRestore'));
  undo.disabled = !restoreTrial(source.a, build, wallet);
  if (undo.disabled) {
    undo.title = t('trialUnavailable');
    undo.setAttribute('aria-label', undo.title);
  }
  undo.onclick = () => actions.restore(source);
  return [run, pin, undo];
}
