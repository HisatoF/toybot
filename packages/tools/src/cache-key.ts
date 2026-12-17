/**
 * 保存した試合の結果を使い回すときの鍵の部品（match-cache.ts・bal-cache.ts）。
 * 試合の結果を変えうる物のうち、構成によらない物＝エンジンのコードとパーツ以外のデータから作る。
 * パーツのデータは、それを積んだ構成の鍵に入れる（partsOf）。そうすると、パーツの数値だけ変えたときは、そのパーツを積んだ側の試合だけ測り直す。
 */
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync } from 'node:fs';
import { GAME_DATA } from '@toybot/data';
import type { Build, Slot } from '@toybot/types';

export const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 24);

/** エンジンのコード・extra（集計のコードなど）・パーツ以外のデータの鍵 */
export function baseKey(extra: string): string {
  const eng = 'packages/engine/src';
  const code = readdirSync(eng)
    .filter((f) => f.endsWith('.ts'))
    .sort()
    .map((f) => readFileSync(`${eng}/${f}`, 'utf8'))
    .join('\n');
  const { parts: _parts, ...rest } = GAME_DATA;
  return sha(code + extra + JSON.stringify(rest));
}

/** 構成が積んだパーツのデータ */
export const partsOf = (b: Build) =>
  (Object.keys(GAME_DATA.parts) as Slot[]).map((slot) => GAME_DATA.parts[slot][b[slot]]);

/** 構成の鍵の部品（構成そのものと、積んだパーツのデータ） */
export const buildKey = (b: Build) => JSON.stringify([b, partsOf(b)]);
