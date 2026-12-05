/**
 * AIチップ1枚ずつ（条件 × 行動）の効き目を測るジョブ（ADR-132）。
 * 標準の構成の、その役割の一番上に1枚だけ足し、足さないときとの勝率の差を出す。
 * 行動が要るパーツ（踏み込み＝ハンマー、締め＝しめのバズーカ、置く＝地雷、回避＝ブースター）と、
 * 条件が要るパーツ（足止め中＝とりもちネット、引き寄せた直後＝引き寄せワイヤー、空中＝ばね床）は構成をそれに替える。
 * 行動と条件で同じ枠を取り合うときは行動を優先する（その組は条件が成り立たず、発動 0% になる）。
 */
import { GAME_DATA } from '@toybot/data';
import { soloConds } from '@toybot/data/analysis';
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

/** 条件を成り立たせるために替えるパーツ */
const COND_NEEDS: Partial<Record<ConditionKey, Partial<Build>>> = {
  eslow: { sub: 'net' },
  epulled: { sub: 'wire' },
  eair: { device: 'spring' },
};

/** その行動（と条件）を試す構成（チップを足す前）と、替えたパーツの名前 */
export function chipHost(act: ActionKey, cond?: ConditionKey): { host: Build; needs: string } {
  const swap = { ...(cond ? COND_NEEDS[cond] : {}), ...(NEEDS[act] ?? {}) };
  // 置く行動がないと装置を置かないので、空中の条件にはばね床を置くチップを足す
  const extra = cond === 'eair' && swap.device === 'spring' && act !== 'place';
  const needs = Object.entries(swap)
    .map(([s, k]) => `${s}.${k}`)
    .join(' ');
  const host: Build = { ...(base as Build), ...swap };
  if (extra) host.chips = { ...host.chips, at: [...host.chips.at, { if: 'always', do: 'place' }] };
  return { host, needs };
}

/** チップを役割の一番上に足した構成 */
export function withChip(b: Build, c: Chip): Build {
  const role = GAME_DATA.actions[c.do].role as Role;
  return { ...b, chips: { ...b.chips, [role]: [c, ...b.chips[role]] } };
}

export const chipKey = (c: Chip) => `${c.if}>${c.do}`;

/** すべての条件 × 行動（チーム向けの条件は 1 対 1 では成り立たないので入れない。team-bal.ts で測る） */
export function allChips(): Chip[] {
  const out: Chip[] = [];
  for (const a of Object.keys(GAME_DATA.actions))
    for (const c of soloConds(GAME_DATA) as ConditionKey[]) out.push({ if: c, do: a });
  return out;
}

/** 行動ごとの基準（足す前）のジョブと、チップごとのジョブ */
export function chipJobs(seeds: number): { hosts: Record<string, Job>; chips: [Chip, Job, string][] } {
  const hosts: Record<string, Job> = {};
  const chips = allChips().map((c): [Chip, Job, string] => {
    const role = GAME_DATA.actions[c.do].role as Role;
    const { host } = chipHost(c.do, c.if);
    const hk = JSON.stringify(host);
    hosts[hk] ??= { build: host, seeds };
    return [c, { build: withChip(host, c), seeds, watch: { role, i: 0 } }, hk];
  });
  return { hosts, chips };
}
