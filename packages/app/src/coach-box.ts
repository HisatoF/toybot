import type { CoachView } from './coach';
import { h } from './dom';
import { t } from './i18n';
import { changeRows } from './change-rows';

/** ヒントは短く。直し方は、先に自分で考えられるように、押してから出す。実際に替わる全項目も押してから確認できる。 */
export function coachBox(c: CoachView): HTMLElement {
  const box = h('section', 'rcoach');
  const head = h('div', 'coach-lead', '', box);
  const attempt = c.retry;
  const title = attempt ? (attempt.won ? 'coachWin' : 'coachAgain') : 'coachTitle';
  h('b', '', t(title), head);
  if (attempt) {
    h('span', 'coach-stat', t('resDealt') + '　' + attempt.before + ' → ' + attempt.now, head);
    box.classList.toggle('won', attempt.won);
  }
  h('p', '', c.text, head);
  if (c.find) h('small', 'coach-find', t('coachFinding'), head);
  if (c.answer) {
    const open = h('button', 'coach-open', t('coachOpen'), head);
    open.type = 'button';
    open.onclick = c.open ?? null;
  }
  if (!c.changes?.length) return box;
  const tools = h('div', 'coach-tools', '', box);
  const details = h('details', '', '', tools);
  const summary = h('summary', '', t(attempt ? 'coachApplied' : 'coachPreview') + ' · ' + c.changes.length, details);
  summary.onclick = () => requestAnimationFrame(() => details.open && box.scrollIntoView({ block: 'start' }));
  details.append(changeRows(c.changes));
  if (attempt?.restore) {
    const undo = h('button', 'rtrial-undo', t('coachUndo'), tools);
    undo.type = 'button';
    undo.onclick = attempt.restore;
  } else if (!attempt) h('small', '', t('coachSaved'), tools);
  return box;
}
