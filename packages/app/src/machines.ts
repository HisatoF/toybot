/**
 * 自分のマシンの控え（プリセット、ADR-198）。マシンは名前で見分けるので、同じ名前は 2 台持てない。
 * hisato:「ガレージに関しては、マシンごとのプリセット管理をできるようにしたい。プリセット＝マシン名としてしまえばよさそう。」
 * ガレージで組み替えるのは、いつも「今のマシン」だけ。今のマシンは前からの保存（toybot.build.v1）にも写す。
 * パーツと拾い物は、どのマシンでも同じ持ち物から使う（同じパーツを何台に付けてもよい。試合に出るのは 1 台）。
 */
import type { Build } from '@toybot/types';
import { GAME_DATA, SHOP, validateBuild } from '@toybot/data';
import { stats } from '@toybot/engine';
import { keepOwnedOpts, LOOT_SLOTS, missingItem, sameEnch, type Loot, type Wallet } from '@toybot/economy';
import { loadBuild, saveBuild } from './store';

/** 持てるマシンの数 */
export const MAX_MACHINES = 6;
/** 名前の長さ（塗りの名前の欄と同じ） */
export const NAME_MAX = 12;

/** 控えの一覧と、今のマシンの番号 */
export interface Machines {
  cur: number;
  list: Build[];
}

/** ほかのマシンとかぶらない名前にする（かぶるときは後ろに「 2」「 3」… を付ける。長さは NAME_MAX まで） */
export function freeName(taken: readonly string[], want: string): string {
  const base = want.trim().slice(0, NAME_MAX);
  if (!taken.includes(base)) return base;
  // 前に付けた番号は外してから、空いている番号を付ける（「はやぶさ 2」を写したら「はやぶさ 3」）
  const stem = base.replace(/ \d+$/, '') || base;
  for (let n = 2; ; n++) {
    const tail = ` ${n}`;
    const name = stem.slice(0, NAME_MAX - tail.length).trimEnd() + tail;
    if (!taken.includes(name)) return name;
  }
}

/** 保存から読んだ構成が、今のデータで使えるか */
function usable(b: unknown): b is Build {
  try {
    const x = b as Build;
    return !!x && typeof x.name === 'string' && !!x.name && !!x.paint && validateBuild(x).length === 0;
  } catch {
    return false;
  }
}

/**
 * 保存から読んだ控えを確かめる: 使えない構成は捨て、同じ名前は付け直し、数は MAX_MACHINES まで。
 * 今のマシンは current（前からの保存）を正にする（控えの保存が無い・壊れているときは、current の 1 台だけ）
 */
export function sanitizeMachines(x: unknown, current: Build): Machines {
  const raw = x as Partial<Machines> | null;
  const src: unknown[] = Array.isArray(raw?.list) ? raw.list : [];
  const at = typeof raw?.cur === 'number' && raw.cur >= 0 && raw.cur < src.length ? Math.floor(raw.cur) : -1;
  const list: Build[] = [];
  let cur = -1;
  src.forEach((b, i) => {
    if (i === at) cur = list.push(current) - 1;
    else if (usable(b)) list.push(b);
  });
  if (cur < 0) {
    list.unshift(current);
    cur = 0;
  }
  // 多すぎるぶんは後ろから外す（今のマシンは残す）
  while (list.length > MAX_MACHINES) {
    const k = list.length - 1 === cur ? list.length - 2 : list.length - 1;
    list.splice(k, 1);
    if (k < cur) cur--;
  }
  // 名前で見分けるので、同じ名前は付け直す（今のマシンの名前を先に取る）
  const taken = [current.name];
  list.forEach((b, i) => {
    if (i === cur) return;
    const name = freeName(taken, b.name);
    if (name !== b.name) list[i] = { ...b, name };
    taken.push(name);
  });
  return { cur, list };
}

const sameOpts = (a: readonly string[] | undefined, b: readonly string[]) =>
  !!a && a.length === b.length && a.every((q, i) => q === b[i]);

/**
 * 控えのマシンを、今の持ち物に合わせ直す（替える時に使う）。
 * 癖つきのパーツのエンチャントは、いま持っている物の値にする（ほかのマシンを使っている間に付け直したかもしれない）。
 * 持っていない癖は外す
 */
export function refit(b: Build, loot: readonly Loot[]): Build {
  const ench = { ...(b.ench ?? {}) };
  for (const s of LOOT_SLOTS) {
    const o = b.opts?.[s];
    if (!o?.length) continue;
    const same = loot.filter((l) => l.slot === s && l.part === b[s] && sameOpts(o, l.opts));
    if (!same.length || same.some((l) => sameEnch(l.ench, ench[s]))) continue;
    if (same[0].ench?.length) ench[s] = [...same[0].ench];
    else delete ench[s];
  }
  return keepOwnedOpts({ ...b, ench }, loot);
}

/**
 * 自分のマシンの一覧に、試合に出せるかを添える（チーム戦で 2 台を選ぶ、ADR-203）。
 * 今のマシンは current（いまガレージにある構成）。控えは、今の持ち物に合わせ直してから見る。
 * 出せる = 今の持ち物で組めて、重量と出力が足りている
 */
export function fieldable(m: Machines, current: Build, w: Wallet): { build: Build; ok: boolean }[] {
  return m.list.map((b, i) => {
    const build = i === m.cur ? current : refit(b, w.loot ?? []);
    const owned = i === m.cur || missingItem(w, SHOP, GAME_DATA, build) === null;
    return { build, ok: owned && stats(GAME_DATA, build).valid };
  });
}

/**
 * その拾い物を分解すると、控えのマシンが組めなくなるか:
 * 今のマシンのほかに付けているマシンがあり、同じ物（同じパーツ・同じ癖）をほかに持っていない
 */
export function heldByOthers(m: Machines, l: Loot, loot: readonly Loot[]): boolean {
  if (loot.filter((x) => x.slot === l.slot && x.part === l.part && sameOpts(x.opts, l.opts)).length > 1) return false;
  return m.list.some((b, i) => i !== m.cur && b[l.slot] === l.part && sameOpts(b.opts?.[l.slot], l.opts));
}

// ---------- 手元の保存（保存できない環境でも動く） ----------
const KEY = 'toybot.machines.v1';
let state: Machines | null = null;

/** 控えの一覧（最初に呼んだ時に保存から読む） */
export function machines(): Machines {
  if (state) return state;
  let raw: unknown = null;
  try {
    raw = JSON.parse(localStorage.getItem(KEY) ?? 'null');
  } catch {
    /* 読めなければ今のマシンの 1 台だけ */
  }
  return (state = sanitizeMachines(raw, loadBuild()));
}

function write(m: Machines): void {
  saveBuild(m.list[m.cur]);
  try {
    localStorage.setItem(KEY, JSON.stringify(m));
  } catch {
    /* 保存できなくても遊べる */
  }
}

/** 今のマシンを書き換える（ガレージで組み替えるたびに呼ぶ） */
export function keepMachine(b: Build): void {
  const m = machines();
  m.list[m.cur] = b;
  write(m);
}

/** i 番のマシンに付けられる名前（ほかのマシンとかぶるなら番号を付ける。空なら今の名前のまま） */
export function nameFor(want: string, i = machines().cur): string {
  const m = machines();
  return freeName(
    m.list.filter((_, k) => k !== i).map((b) => b.name),
    want.trim() || m.list[i].name,
  );
}

/** 今のマシンを写して 1 台足し、足したマシンの番号を返す（いっぱいなら -1）。今のマシンは替えない */
export function addMachine(): number {
  const m = machines();
  if (m.list.length >= MAX_MACHINES) return -1;
  const from = m.list[m.cur];
  m.list.push({
    ...structuredClone(from),
    name: freeName(
      m.list.map((b) => b.name),
      from.name,
    ),
  });
  write(m);
  return m.list.length - 1;
}

/** i 番のマシンを今のマシンにして、その構成を返す */
export function useMachine(i: number): Build {
  const m = machines();
  m.cur = Math.max(0, Math.min(m.list.length - 1, i));
  write(m);
  return m.list[m.cur];
}

/** i 番のマシンの名前を変える（今のマシンは、ガレージの側で変える） */
export function renameMachine(i: number, want: string): void {
  const m = machines();
  m.list[i] = { ...m.list[i], name: nameFor(want, i) };
  write(m);
}

/** i 番のマシンを消す（今のマシンと、最後の 1 台は消せない）。消せたら true */
export function dropMachine(i: number): boolean {
  const m = machines();
  if (i === m.cur || m.list.length < 2 || !m.list[i]) return false;
  m.list.splice(i, 1);
  if (i < m.cur) m.cur--;
  write(m);
  return true;
}

/** テスト用: 読み直す */
export function resetMachines(): void {
  state = null;
}
