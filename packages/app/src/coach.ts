/**
 * リーグ前半の案内（チュートリアル、ADR-178）: リーグ戦で負けたら、結果の札にその相手の一言を出す。
 * ブリキリーグの相手は直し方（coach.json の fix）があり、ボタン1つで付けて再戦できる。パーツが要るときは持っていれば持ち替え、なければ店へ。
 * 対戦の計算はしない。狙いと答えの正しさは tools の npm run lessons と data のテストで確かめる（ADR-177）。
 */
import { COACH, GAME_DATA, LEAGUES, PRESETS, presetChips, validateBuild, type CoachFix } from '@toybot/data';
import type { Build, Chip, Role } from '@toybot/types';
import { stats, actUsable } from '@toybot/engine';
import { equipPlain } from '@toybot/economy';
import { trialChanges, type TrialChange } from './trial-changes';
import { COACH_HINTS, COACH_NEAR } from './i18n-coach';
import { getLang, t } from './i18n';

/** 結果の札に出す物。btn があれば大きなボタンの隣に出す */
export interface CoachView {
  text: string;
  preferRetry?: boolean;
  changes?: TrialChange[];
  retry?: { won: boolean; before: number; now: number; restore?: () => void };
  btn?: { label: string; run: () => void };
  /** 今の組みで直し方を試している（coach-try.ts）。終わると、出し直す案内を返す */
  find?: () => Promise<CoachView>;
  /** まだ伏せてある答え（直し方）。open で開く（ADR-307） */
  answer?: CoachView;
  open?: () => void;
}

/** ヒントを出すまでの、同じ相手への連敗の数（ADR-296）。ここにないリーグは 1 回目から */
export const COACH_RUN: Record<string, number> = { rc: 2, champ: 4 };
/** 同じ相手にこれだけ続けて負けたら、答え（直し方）を伏せずに出す（ADR-307） */
export const ANSWER_RUN = 3;
/** これより短い射程の主武器を「近い射程」と見る */
const NEAR_REACH = 130;
export const runNeeded = (npc: string) => COACH_RUN[LEAGUES.find((l) => l.npcs.includes(npc))?.key ?? ''] ?? 1;

/** 直し方を構成に当てる（見本は作戦ごと替える。足すチップは役割の一番上、下にある同じ札は重ねずに先頭へ移す） */
export function applyFix(b: Build, fix: CoachFix): Build {
  let out: Build = { ...b };
  for (const slot of ['main', 'sub', 'device'] as const) {
    const item = fix.parts?.[slot];
    if (item && item !== out[slot]) out = { ...out, ...equipPlain(out, slot, item) };
  }
  const p = fix.preset ? PRESETS.find((x) => x.name === fix.preset) : undefined;
  const c = p && presetChips(p);
  if (c) out = { ...out, chips: { mv: [...c.mv], at: [...c.at], df: [...c.df] } };
  for (const a of fix.add ?? []) {
    const role: Role = a.role;
    const list = out.chips[role].slice();
    const pos = list.findIndex((x) => x.if === a.if && x.do === a.do);
    if (pos === 0) continue;
    const first: Chip = pos > 0 ? list.splice(pos, 1)[0] : { if: a.if, do: a.do };
    const chips = { ...out.chips, [role]: [first, ...list] };
    // 枚数の上限を超えたら、いちばん多い役割の一番下を外す
    const total = () => chips.mv.length + chips.at.length + chips.df.length;
    while (total() > GAME_DATA.rules.maxChips) {
      const big = (['mv', 'at', 'df'] as Role[])
        .filter((r) => r !== role || chips[r].length > 1)
        .sort((x, y) => chips[y].length - chips[x].length)[0];
      chips[big] = chips[big].slice(0, -1);
    }
    out = { ...out, chips };
  }
  return out;
}

/** 手がかり: 一言の最初の文（なぜ負けたか）だけ。続きの「どう直すか」は答えなので伏せる（ADR-307） */
export function clueOf(npc: string, me: Build): string {
  const lang = getLang();
  const text = hintFor(npc, me)?.[lang] ?? '';
  return COACH[npc]?.fix ? text.replace(lang === 'ja' ? /(?<=。).*$/su : /(?<=\.)\s.*$/su, '') : text;
}

const hintFor = (npc: string, me: Build) =>
  ((stats(GAME_DATA, me).p.main.range ?? Infinity) < NEAR_REACH && COACH_NEAR[npc]) || COACH_HINTS[npc];

/** 直し方で要る品のうち、持っていない物（店の鍵。なければ undefined） */
export function missingFor(fix: CoachFix, owned: readonly string[]): string | undefined {
  for (const [slot, key] of Object.entries(fix.parts ?? {}))
    if (!owned.includes(`${slot}.${key}`)) return `${slot}.${key}`;
  return undefined;
}

/**
 * 負けた相手の案内。勝ったとき・案内のない相手・連敗がまだ足りないときは undefined。lostRun = その相手に続けて負けた数。
 * retry: 直した構成で同じ相手ともう一度、shop: 持っていない品を店で見る
 */
export function coachView(
  npc: string,
  win: boolean,
  me: Build,
  owned: readonly string[],
  go: { retry: (b: Build) => void; shop: (item: string) => void },
  lostRun = 1,
): CoachView | undefined {
  const hint = hintFor(npc, me);
  if (win || !hint || lostRun < runNeeded(npc)) return undefined;
  const text = hint[getLang()];
  const fix = COACH[npc]?.fix;
  if (!fix) return { text, preferRetry: npc === 'バラバラ' };
  const next = applyFix(me, fix);
  const spec = stats(GAME_DATA, next);
  const usable = (c: Chip) => actUsable(GAME_DATA, c.do, spec.acts);
  if (fix.add?.some((c) => !usable(c))) return { text: t('coachShield') };
  if (fix.preset && Object.values(next.chips).some((list) => !list.every(usable)))
    return { text: t('coachPresetParts') };
  const changes = trialChanges(me, next);
  if (!changes.length) return { text: t('coachAlready') };
  const item = missingFor(fix, owned);
  if (item) return { text, btn: { label: t('coachShop'), run: () => go.shop(item) } };
  if (!spec.valid || validateBuild(next).length) return { text: t('coachWeight') };
  const label = fix.preset ? 'coachPreset' : fix.parts ? 'coachOwnedFix' : 'coachFix';
  return { text: fix.parts ? t('coachRifle') : text, changes, btn: { label: t(label), run: () => go.retry(next) } };
}
