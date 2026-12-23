/**
 * 観戦の ?a= などに書く NPC。名前の後ろに「~枠.パーツ」を並べると、その枠だけ差し替えた構成になる
 * （足したパーツを試合で見るための、開発用の書き方。例: ?a=カタメ~main.mortar~sub.firebomb）
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import { PLAY_NPCS } from './demo';
import type { Build, StageKey } from '@toybot/types';

export function npc(spec: string | null): Build | undefined {
  const [name, ...swaps] = (spec ?? '').split('~');
  const base = NPCS.find((n) => n.name === name);
  if (!base || !swaps.length) return base;
  const b: Build = structuredClone(base);
  for (const s of swaps) {
    const [slot, key] = s.split('.') as ['main' | 'sub' | 'device' | 'legs' | 'defense', string];
    if (GAME_DATA.parts[slot]?.[key]) b[slot] = key;
  }
  return b;
}

export const pick = <T>(xs: readonly T[]): T => xs[Math.floor(Math.random() * xs.length)];
export const randomStage = (): StageKey => pick(Object.keys(GAME_DATA.stages));
export const randomSeed = () => Math.floor(Math.random() * 1e9);

/** URL 指定は初戦だけ使い、次は別の組み合わせで観戦する。 */
export function watchSetup(q: URLSearchParams, first: boolean, league: number) {
  const a = (first && npc(q.get('a'))) || pick(PLAY_NPCS);
  let b = (first && npc(q.get('b'))) || pick(PLAY_NPCS);
  while (b.name === a.name && !(first && q.get('b'))) b = pick(PLAY_NPCS);
  const stage = (first && q.get('stage')) || randomStage();
  const seed = (first && Number(q.get('seed'))) || randomSeed();
  // ?a2= と ?b2= を付けると、NPC どうしのチーム戦（2 対 2）の観戦
  const a2 = first && npc(q.get('a2')),
    b2 = first && npc(q.get('b2'));
  const mates: [Build, Build] | undefined = a2 && b2 ? [a2, b2] : undefined;
  return { a, b, mates, stage, seed, mood: Number(q.get('mood')) || league };
}
