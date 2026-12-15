/** ガレージの直前の相手と、比較の基準を選ぶ操作。 */
import { GAME_DATA } from '@toybot/data';
import type { Build } from '@toybot/types';
import type { Wallet } from '@toybot/economy';
import { h } from './dom';
import { npcName, stageName, t } from './i18n';
import type { Rival } from './solo-match';
import type { Trial, TrialSession } from './trial';
import { restoreTrial, trialChanges } from './trial-changes';

export function practiceLabel(last: Rival, button: HTMLButtonElement, valid: boolean, pinned?: boolean): HTMLElement {
  const name = npcName(last.b.name);
  const stage = stageName(last.stage, GAME_DATA.stages[last.stage]?.name ?? last.stage);
  const label = h('span', 'glast-info');
  label.append(h('small', '', t(pinned ? 'trialPinned' : 'rvLast')), h('b', '', name), h('span', '', stage));
  button.textContent = t('rvPractice');
  button.title = t('rvPreview');
  button.setAttribute('aria-label', `${t('rvPractice')} · ${name} · ${stage}`);
  button.disabled = !valid;
  return label;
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
