/**
 * 負けた後のヒントを、その人の組みで先に試す（ADR-304）。用意した直し方で勝てなければ、手持ちの物で 1〜2 か所替えた
 * 組みを順に試し、いちばん勝てる物を返す。勝てない直し方を勧めないため。
 */
import { GAME_DATA, PRESETS, type CoachFix } from '@toybot/data';
import { actUsable, stats } from '@toybot/engine';
import type { Build, Chip, StageKey } from '@toybot/types';
import { applyFix } from './coach';
import { TRIES, winsOf } from './try-many';

/** 勧めてよい勝ち数（TRIES 回のうち）。探して選んだ物は、まぐれを除くために厳しくする */
const GOOD = TRIES * 0.6;
export const FOUND = TRIES * 0.7;
/** ふるい分けの試合数・残す候補の数・残した候補から 1 つに絞る試合数 */
const QUICK = 5;
const KEEP = 4;
const PICK = 10;

const CHIPS: CoachFix[] = [
  { add: [{ role: 'mv', if: 'always', do: 'strafe' }] },
  { add: [{ role: 'mv', if: 'always', do: 'approach' }] },
  { add: [{ role: 'mv', if: 'near', do: 'retreat' }] },
  { add: [{ role: 'df', if: 'ewind', do: 'guard' }] },
  { add: [{ role: 'df', if: 'ewind', do: 'dodge' }] },
  { add: [{ role: 'at', if: 'ewind', do: 'jump' }] },
];
const TACTICS: CoachFix[] = [...PRESETS.map((p) => ({ preset: p.name })), ...CHIPS];

export interface Found {
  build: Build;
  wins: number;
  /** 用意した直し方が、そのまま効いた */
  planned: boolean;
}

/** その組みの全部の札が、積んでいるパーツで動くか */
function works(b: Build): boolean {
  const { acts } = stats(GAME_DATA, b);
  return Object.values(b.chips).every((list) => list.every((c) => actUsable(GAME_DATA, c.do, acts)));
}

/** 車体を替える（足回りと盾も一組で替わる）。盾が外れて動かなくなる札は外す */
function withChassis(b: Build, key: string): Build {
  const { frame, legs, defense } = GAME_DATA.chassis[key];
  const out = { ...b, frame, legs, defense };
  const { acts } = stats(GAME_DATA, out);
  const usable = (list: Chip[]) => list.filter((c) => actUsable(GAME_DATA, c.do, acts));
  return { ...out, chips: { mv: usable(b.chips.mv), at: usable(b.chips.at), df: usable(b.chips.df) } };
}

/** can = 手持ちの物だけで組めて、重さも守れるか */
export async function findFix(
  me: Build,
  rival: Build,
  stage: StageKey,
  fix: CoachFix | undefined,
  can: (b: Build) => boolean,
  wins: typeof winsOf = winsOf,
): Promise<Found | null> {
  const seen = new Set([JSON.stringify(me)]);
  const fresh = (list: Build[]) =>
    list.filter((b) => {
      const key = JSON.stringify(b);
      if (seen.has(key) || !works(b) || !can(b)) return false;
      seen.add(key);
      return true;
    });
  const rank = async (list: Build[], n: number, from = 0) => {
    const scored = await Promise.all(
      list.map(async (build) => ({ build, wins: await wins(build, rival, stage, n, from) })),
    );
    return scored.sort((a, b) => b.wins - a.wins);
  };
  if (fix) {
    const [plan] = await rank(fresh([applyFix(me, fix)]), TRIES);
    if (plan && plan.wins >= GOOD) return { ...plan, planned: true };
  }
  // 1 か所だけ替える: 作戦・主武器・サブ・車体
  const { main, sub } = GAME_DATA.parts;
  const mains = Object.keys(main).map((k) => applyFix(me, { parts: { main: k } }));
  const subs = Object.keys(sub).map((k) => applyFix(me, { parts: { sub: k } }));
  const bodies = Object.keys(GAME_DATA.chassis).map((k) => withChassis(me, k));
  const one = await rank(fresh([...TACTICS.map((x) => applyFix(me, x)), ...mains, ...subs, ...bodies]), QUICK);
  // 選ぶのに使った試合とは別の試合で確かめる
  const best = async (list: { build: Build }[]) => {
    const kept = list.slice(0, KEEP).map((x) => x.build);
    const [top] = await rank(kept, PICK, TRIES);
    return top && (await rank([top.build], TRIES, TRIES + PICK))[0];
  };
  const first = await best(one);
  if (first && first.wins >= FOUND) return { ...first, planned: false };
  // 主武器か車体を、作戦と一緒に替える
  const two = await rank(
    fresh(
      [...mains.filter((b) => b.main !== me.main), ...bodies]
        .filter(can)
        .flatMap((b) => TACTICS.map((x) => applyFix(b, x))),
    ),
    QUICK,
  );
  const second = await best(two);
  return second && second.wins >= FOUND ? { ...second, planned: false } : null;
}
