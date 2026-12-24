/**
 * 体験版（ADR-307）の範囲。体験版は同じ中身を `vite build --mode demo`（.env.demo の VITE_DEMO=1）で作るだけで、
 * 遊べるリーグ・店に並ぶ品・メニューの行き先をここで絞る。範囲を変えるときは economy の DEMO_LEAGUES だけを直す
 * （サーバーが体験版のセーブを受け取る範囲も一緒に変わる）。
 * - リーグは最初の DEMO_LEAGUES 個。最後まで勝つと「続きは製品版で」の画面（demo-end.ts）になり、フリー対戦は続けられる
 * - サーバーにはつながない（ADR-275）。勝敗予想・ランクマッチ・世界大会・チーム戦は出さない（ADR-081: NPC 戦だけ）
 */
import type { Build, League } from '@toybot/types';
import { LEAGUES, NPCS, SHOP } from '@toybot/data';
import { DEMO_LEAGUES, inDemo } from '@toybot/economy';

export { DEMO_LEAGUES };

const env = import.meta.env;

/** 体験版か（組み立てるときに決まる。遊ぶ人は切り替えられない） */
export const DEMO = env?.VITE_DEMO === '1';

/** この版で遊べるリーグ */
export const PLAY_LEAGUES: readonly League[] = DEMO ? LEAGUES.slice(0, DEMO_LEAGUES) : LEAGUES;
/** この版で相手に出る NPC（観戦・制覇後の相手） */
export const PLAY_NPCS: readonly Build[] = DEMO
  ? NPCS.filter((n) => PLAY_LEAGUES.some((l) => l.npcs.includes(n.name)))
  : NPCS;

/** 店の品ぞろえ・賞金・拾い物に使うリーグの番号。体験版では、制覇した後も最後のリーグのまま（製品版の品を出さない） */
export const reach = (league: number): number => (DEMO ? Math.min(league, DEMO_LEAGUES - 1) : league);

/** この版では手に入らない品か（店の品・見た目の品の鍵）。「入手先: 製品版」と出す */
export const fullOnly = (key: string): boolean => DEMO && !inDemo(SHOP, key);

/** ストアページの Steam の番号（製品版の App ID）。まだ取っていない間は 0 で、ウィッシュリストのボタンを出さない */
export const STORE_APP = Number(env?.VITE_STORE_APPID) || 0;

/** 製品版のストアページを開く（デスクトップ版は外側に頼む） */
export function openStore(): void {
  const host = (globalThis as { toybotHost?: { openStore?: (id: number) => void } }).toybotHost;
  if (host?.openStore) host.openStore(STORE_APP);
  else window.open(`https://store.steampowered.com/app/${STORE_APP}/`, '_blank', 'noopener');
}
