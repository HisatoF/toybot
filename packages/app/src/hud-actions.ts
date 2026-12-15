/** 頭上には実行中の行動を1つだけ出す。通常移動は足元の印で見せる（render/intent.ts）。 */
import type { Build, FrameRecord } from '@toybot/types';
import { machineRow, readMachine, type MachineSnapshot } from '@toybot/record';
import { actionName, t } from './i18n';

const TAG_FRAMES = 18;
const TAG_FADE = 5;
type Action = 'dodge' | 'guard' | 'jump' | 'lunge' | 'place' | 'charge' | 'focus';

function current(s: MachineSnapshot): Action | undefined {
  if (s.hp <= 0 || (s.height > 0 && s.attackPose !== 'jump')) return;
  if (s.dodging || s.defensePose === 'dodge') return 'dodge';
  if (s.guard || s.defensePose === 'guard') return 'guard';
  const pose = s.attackPose;
  if (pose === 'jump' || pose === 'lunge' || pose === 'place') return pose;
  if (s.windingUp) return 'charge';
  if (pose === 'focus') return pose;
}

export function actionText(key: Action, build: Build, actions: Record<string, { name: string }>): string {
  if (key === 'dodge' && build.legs === 'blink') return t('hudBlink');
  if (key === 'jump') return t('hudJump');
  if (key === 'place') return t('hudPlace');
  if (key === 'charge') return t('hudWind');
  return actionName(key, actions[key]?.name ?? key);
}

interface Tag {
  k: number;
  key: Action;
  wind: boolean;
  opacity: number;
  age: number;
}

/** 回避と予備動作を先に。同じ優先度なら注目機、狙い先、新しい行動の順。 */
function priority({ key, wind }: Tag): number {
  if (key === 'dodge') return 4;
  if (wind) return 3;
  if (key === 'guard') return 1;
  if (key === 'focus') return 0;
  return 2;
}

/** 見えていた札の履歴は使わない。巻き戻しても、移動だけが変わっても同じ行動の残り時間を使う。 */
export function actionTags(
  frames: readonly FrameRecord[],
  i: number,
  snaps: readonly MachineSnapshot[],
  focus: number,
  aimed?: number,
): Tag[] {
  const tags: Tag[] = [];
  snaps.forEach((s, k) => {
    const key = current(s);
    if (!key) return;
    const wind = !!s.windingUp && key !== 'dodge' && key !== 'guard';
    let age = 0;
    while (age < TAG_FRAMES && age < i) {
      const prev = readMachine(machineRow(frames[i - age - 1], k));
      // 回避で一時的に隠れた集中射撃は、回避後も開始時刻を引き継ぐ。
      if (key === 'focus' ? prev.attackPose !== 'focus' : current(prev) !== key) break;
      age++;
    }
    if (!wind && age >= TAG_FRAMES) return;
    const opacity = wind ? 1 : Math.min(1, (TAG_FRAMES - age) / TAG_FADE);
    tags.push({ k, key, wind, opacity, age });
  });
  if (tags.length <= 2) return tags;
  const attention = (k: number) => (k === focus ? 2 : k === aimed ? 1 : 0);
  tags.sort((a, b) => priority(b) - priority(a) || attention(b.k) - attention(a.k) || a.age - b.age || a.k - b.k);
  return tags.slice(0, 2);
}
