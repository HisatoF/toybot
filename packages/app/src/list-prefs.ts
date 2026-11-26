/**
 * パーツ一覧の、遊ぶ人ごとの好み（picker.ts）。手元に保存する（保存できなくても動く）。
 * - cats: 持ち物の「癖なし」「癖あり」を出すか
 * - favs: お気に入り（★）。行の id（'main.blaster'・'chassis.x'・'loot:12'）で持ち、どの並べ方でも上に出す
 * - sort: 並べ替えに使う見出し（押すたびに 良い順 → 逆順 → 並べ替えなし）
 * - seen: 店で一度見た品（NEW の印を消す）
 */
import type { Entry } from './part-detail';

const KEY = 'toybot.garage.list.v1';

export type Cats = { plain: boolean; quirk: boolean };
/** 並べ替えの見出し。'cost' は重量＋出力の合計（軽い順） */
export type SortKey = string;
export interface Prefs {
  cats: Cats;
  favs: string[];
  sort: { k: SortKey; rev: boolean } | null;
  /** 店で一度見た品（見ていない並んでいる品に NEW の印、ガレージの「店」に数） */
  seen: string[];
}

function load(): Prefs {
  const base: Prefs = { cats: { plain: true, quirk: true }, favs: [], sort: null, seen: [] };
  try {
    const x = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (!x || typeof x !== 'object') return base;
    if (typeof x.cats?.plain === 'boolean' && typeof x.cats?.quirk === 'boolean') base.cats = x.cats;
    if (Array.isArray(x.favs))
      base.favs = x.favs.filter((s: unknown): s is string => typeof s === 'string').slice(0, 200);
    if (Array.isArray(x.seen)) base.seen = x.seen.filter((s: unknown): s is string => typeof s === 'string');
    if (x.sort && typeof x.sort.k === 'string') base.sort = { k: x.sort.k, rev: !!x.sort.rev };
  } catch {
    /* 既定に戻す */
  }
  return base;
}

export const prefs: Prefs = load();

export function savePrefs(): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(prefs));
  } catch {
    /* 保存できなくても遊べる */
  }
}

export const isFav = (id: string): boolean => prefs.favs.includes(id);
export const isSeen = (id: string): boolean => prefs.seen.includes(id);

/** 店を閉じたとき、並んでいた品を見たことにする */
export function markSeen(ids: string[]): void {
  const add = ids.filter((x) => !isSeen(x));
  if (!add.length) return;
  prefs.seen = [...prefs.seen, ...add];
  savePrefs();
}

export function toggleFav(id: string): void {
  prefs.favs = isFav(id) ? prefs.favs.filter((x) => x !== id) : [...prefs.favs, id];
  savePrefs();
}

/** 見出しを押したとき: 良い順 → 逆順 → 並べ替えなし */
export function cycleSort(k: SortKey): void {
  const s = prefs.sort;
  prefs.sort = !s || s.k !== k ? { k, rev: false } : !s.rev ? { k, rev: true } : null;
  savePrefs();
}

/** 並べ替えに使う値（大きいほど良い向きにそろえる）。無ければ一番後ろ */
function score(e: Entry, k: SortKey): number {
  if (k === 'cost') {
    const sum = e.cost.reduce((n, x) => n + (x.v ?? Number(x.txt) ?? 0), 0);
    return e.cost.length ? -sum : -Infinity;
  }
  const x = e.nums.find((n) => n.k === k);
  if (x?.v === undefined) return -Infinity;
  return x.dir === -1 ? -x.v : x.v;
}

/** お気に入りを上に、そのあと見出しの並べ方（無ければ元の順） */
export function arrange(es: Entry[]): Entry[] {
  const s = prefs.sort;
  return es
    .map((e, i) => ({ e, i }))
    .sort((a, b) => {
      const f = Number(isFav(b.e.id)) - Number(isFav(a.e.id));
      if (f) return f;
      if (s) {
        const d = score(b.e, s.k) - score(a.e, s.k);
        if (d && Number.isFinite(d)) return s.rev ? -d : d;
        if (d) return d > 0 ? 1 : -1; // 値の無い物は向きに関わらず後ろ
      }
      return a.i - b.i;
    })
    .map((x) => x.e);
}
