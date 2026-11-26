/**
 * AIチップ1枚ずつ（条件 × 行動）の効き目を測るジョブ（ADR-132）。
 * 標準の構成の、その役割の一番上に1枚だけ足し、足さないときとの勝率の差を出す。
 * 行動が要るパーツ（踏み込み＝ハンマー、締め＝しめのバズーカ、置く＝地雷、回避＝ブースター）は構成をそれに替える。
 */
import { GAME_DATA } from '@toybot/data';
import type { ActionKey, Build, Chip, ConditionKey, Role } from '@toybot/types';
import base from '../../data/json/default-build.json' with { type: 'json' };
import type { Job } from './strength';

/** 行動を動かすために替えるパーツ */
const NEEDS: Partial<Record<ActionKey, Partial<Build>>> = {
  lunge: { main: 'hammer' },
  finish: { sub: 'shime' },
  place: { device: 'mine' },
  dodge: { legs: 'booster' },
};

/** その行動を試す構成（チップを足す前）と、替えたパーツの名前 */
export function chipHost(act: ActionKey): { host: Build; needs: string } {
  const swap = NEEDS[act] ?? {};
  const needs = Object.entries(swap)
    .map(([s, k]) => `${s}.${k}`)
    .join(' ');
  return { host: { ...(base as Build), ...swap }, needs };
}

/** チップを役割の一番上に足した構成 */
export function withChip(b: Build, c: Chip): Build {
  const role = GAME_DATA.actions[c.do].role as Role;
  return { ...b, chips: { ...b.chips, [role]: [c, ...b.chips[role]] } };
}

export const chipKey = (c: Chip) => `${c.if}>${c.do}`;

/** すべての条件 × 行動 */
export function allChips(): Chip[] {
  const out: Chip[] = [];
  for (const a of Object.keys(GAME_DATA.actions))
    for (const c of Object.keys(GAME_DATA.conditions) as ConditionKey[]) out.push({ if: c, do: a });
  return out;
}

/** 行動ごとの基準（足す前）のジョブと、チップごとのジョブ */
export function chipJobs(seeds: number): { hosts: Record<string, Job>; chips: [Chip, Job][] } {
  const hosts: Record<string, Job> = {};
  for (const a of Object.keys(GAME_DATA.actions)) hosts[a] = { build: chipHost(a).host, seeds };
  const chips = allChips().map((c): [Chip, Job] => {
    const role = GAME_DATA.actions[c.do].role as Role;
    return [c, { build: withChip(chipHost(c.do).host, c), seeds, watch: { role, i: 0 } }];
  });
  return { hosts, chips };
}
