// 戦績の記録（実戦のパーツ・AIチップの分析用、ADR-133）。サーバーが書き、tools が読んで集計する。
// 試合は決定的なので、残すのは「入力＋結果の要約」だけ。フレームと出来事は残さない（要れば入力から計算し直す）。
// 構成は名前・塗り・ひとことを外して形をそろえ、ハッシュで1回だけ保存する
import type { Build, Role, Slot, StageKey, Winner } from '@toybot/types';

/** 遊び方。ranked はまだない（できたら足す） */
export type PlayMode = 'league' | 'free' | 'bet' | 'ranked' | 'cup';

/** 片側の要約。集計に要る数字は、エンジンの版が上がると計算し直せないので記録するときに取る */
export interface SideSummary {
  dealt: number;
  taken: number;
  shots: number;
  hits: number;
  reads: number;
  chain: number;
  /** チップごとの発動回数（構成の chips と同じ並び） */
  fired: Record<Role, number[]>;
}

/** 1試合の記録 */
export interface BattleLog {
  /** 一人遊びは試合券の id、賭け試合は試合の id */
  id: string;
  /** サーバーが記録した時刻（ミリ秒） */
  at: number;
  /** 遊んでから送るまでの時間（手元の時計どうしの差、ミリ秒）。わからなければ null */
  lagMs: number | null;
  /** 確認待ち（オフライン）で遊んだ試合か（ADR-126） */
  offline: boolean;
  mode: PlayMode;
  engineVersion: string;
  stage: StageKey;
  seed: number;
  /** 両側の構成のハッシュ（buildHash） */
  builds: [string, string];
  /** 両側の持ち主。アカウントの内部 id、NPC は 'npc:名前' */
  owners: [string, string];
  /** 一人遊びのときのリーグ（試合の前の進み）。ほかは null */
  league: number | null;
  win: Winner;
  ko: boolean;
  t: number;
  sides: [SideSummary, SideSummary];
}

/** 送るまでにこれより長くかかった試合は、オフラインで遊んだものとして数える */
export const OFFLINE_LAG_MS = 2 * 60_000;

/** 遊んだ時刻と送った時刻（どちらも手元の時計）から、遅れとオフラインかを決める */
export function lagOf(playedAt: unknown, sentAt: unknown): { lagMs: number | null; offline: boolean } {
  if (typeof playedAt !== 'number' || typeof sentAt !== 'number') return { lagMs: null, offline: false };
  if (!Number.isFinite(playedAt) || !Number.isFinite(sentAt)) return { lagMs: null, offline: false };
  const lagMs = Math.max(0, Math.round(sentAt - playedAt));
  return { lagMs, offline: lagMs > OFFLINE_LAG_MS };
}

/** 対戦に効かない見た目の項目（名前・塗り・ひとこと） */
const LOOKS = new Set(['name', 'paint', 'tip']);

/** キーの順を並べ、undefined を外す */
function norm(x: unknown): unknown {
  if (Array.isArray(x)) return x.map(norm);
  if (x && typeof x === 'object')
    return Object.fromEntries(
      Object.entries(x as Record<string, unknown>)
        .filter(([, v]) => v !== undefined)
        .sort(([p], [q]) => (p < q ? -1 : 1))
        .map(([k, v]) => [k, norm(v)]),
    );
  return x;
}

/** 対戦に効く中身だけを、キーの順をそろえた形にする。同じ戦い方の構成は同じ文字列になる */
export function canonicalBuild(b: Build): string {
  const body = Object.fromEntries(Object.entries(b).filter(([k]) => !LOOKS.has(k)));
  return JSON.stringify(norm(body));
}

/** 文字列の 64 ビットのハッシュ（16桁の16進）。暗号用ではない */
function hash64(s: string): string {
  let h1 = 0xdeadbeef ^ s.length,
    h2 = 0x41c6ce57 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    const c = s.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 2654435761);
    h2 = Math.imul(h2 ^ c, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  const hex = (n: number) => (n >>> 0).toString(16).padStart(8, '0');
  return hex(h2) + hex(h1);
}

/** 構成のハッシュ。見た目だけ違う構成は同じになる */
export function buildHash(b: Build): string {
  return hash64(canonicalBuild(b));
}

/** 構成の索引の種類 */
export type BuildKeyKind = 'frame' | 'part' | 'quirk' | 'chip' | 'ench';
export interface BuildKey {
  kind: BuildKeyKind;
  key: string;
}

const SLOTS: Slot[] = ['main', 'sub', 'device', 'legs', 'defense'];
const ROLES: Role[] = ['mv', 'at', 'df'];

/**
 * 構成から、集計で引く名前を取り出す（重なりなし）。
 * 名前は自動対戦の分析（part-profiles・chip-evidence）にそろえる:
 * パーツ 'main.blaster'、大きさ 'frame.M'、チップ 'far>approach'、癖 'main:renda'、エンチャント 'main:stat.dmg'
 */
export function buildKeys(b: Build): BuildKey[] {
  const out = new Map<string, BuildKey>();
  const add = (kind: BuildKeyKind, key: string) => out.set(`${kind} ${key}`, { kind, key });
  add('frame', `frame.${b.frame}`);
  for (const s of SLOTS) {
    add('part', `${s}.${b[s]}`);
    for (const q of b.opts?.[s] ?? []) add('quirk', `${s}:${q}`);
    for (const e of b.ench?.[s] ?? []) add('ench', `${s}:${e.k === 'stat' ? `stat.${e.stat}` : `${e.k}.${e.q}`}`);
  }
  for (const r of ROLES) for (const c of b.chips[r] ?? []) add('chip', `${c.if}>${c.do}`);
  return [...out.values()];
}
