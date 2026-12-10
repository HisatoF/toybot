/**
 * パーツ一覧の、遊ぶ人ごとの好み（picker.ts）。手元に保存する（保存できなくても動く）。
 * - cats: 持ち物の「癖なし」「癖あり」を出すか
 * - favs: お気に入り（★）。行の id（'main.blaster'・'chassis.x'・'loot:12'）で持ち、どの並べ方でも上に出す
 * - sort: 並べ替えの項目と向き（項目の札を押すたびに次の項目へ、向きの札で 良い順 ⇄ 逆順。null = まだ選んでいない）
 * - seen: 店で一度見た品（NEW の印を消す）
 */
import type { Entry } from './part-detail';

const KEY = 'toybot.garage.list.v1';

export type Cats = { plain: boolean; quirk: boolean };
/** 並べ替えの見出し（数値の鍵）。重量・出力の見出しは無くしたので、前の版の 'cost' の並べ替えは読み込みで外す */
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
    if (x.sort && typeof x.sort.k === 'string' && x.sort.k !== 'cost') base.sort = { k: x.sort.k, rev: !!x.sort.rev };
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

/**
 * その一覧で今効いている並べ替え。「元の順」は無く、いつもどれかの項目で並ぶ
 * （hisato:「『並べ替え A ▲』でタップをすると A→B→C や ▲→▼ と切り替わっていくような UX にしたい」
 * 「D-071 は残さない」= 元の順は残さない）。
 * まだ選んでいないとき・選んだ項目がこの一覧に無いとき（別のタブで選んだ項目）は、最初の項目の良い順
 */
export function sortOf(cols: readonly SortKey[]): { k: SortKey; rev: boolean } | null {
  const s = prefs.sort;
  if (s && cols.includes(s.k)) return s;
  return cols.length ? { k: cols[0], rev: false } : null;
}

/** 並べ替えの項目の札を押したとき: cols の順に 1 つずつ進み、最後の次は最初へ戻る。向きはそのまま持ち越す */
export function nextSort(cols: readonly SortKey[]): void {
  const cur = sortOf(cols);
  if (!cur) return;
  prefs.sort = { k: cols[(cols.indexOf(cur.k) + 1) % cols.length], rev: cur.rev };
  savePrefs();
}

/** 向きの札を押したとき: 良い順 ⇄ 逆順 */
export function flipSort(cols: readonly SortKey[]): void {
  const cur = sortOf(cols);
  if (!cur) return;
  prefs.sort = { k: cur.k, rev: !cur.rev };
  savePrefs();
}

/** 並べ替えに使う値（大きいほど良い向きにそろえる）。無ければ一番後ろ */
function score(e: Entry, k: SortKey): number {
  const x = e.nums.find((n) => n.k === k);
  if (x?.v === undefined) return -Infinity;
  return x.dir === -1 ? -x.v : x.v;
}

/**
 * お気に入りを上に、そのあと cols の一覧で効いている並べ替え（同じ値どうしは元の順）。
 * cols を渡さない一覧（並べ替えの札が無い、店の品）は、お気に入りを上にするだけで元の順のまま
 */
export function arrange(es: Entry[], cols?: readonly SortKey[]): Entry[] {
  const s = cols ? sortOf(cols) : null;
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
