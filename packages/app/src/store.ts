/**
 * 手元の保存（自分のマシン・リーグの進み・言語）。保存できない環境（プライベートウィンドウなど）でも動くようにする。
 * サーバーへの保存は段階4（ADR-092・093）。
 */
import type { Build } from '@toybot/types';
import { DEFAULT_BUILD, LEAGUES, validateBuild } from '@toybot/data';
import { sanitize, START, type Progress } from './league';

const KEY = 'toybot.build.v1';

export function loadBuild(): Build {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      const b = JSON.parse(raw) as Build;
      // データが変わって使えなくなった構成は捨てて初期の構成に戻す
      if (validateBuild(b).length === 0 && b.paint) return b;
    }
  } catch {
    /* 読めなければ初期の構成 */
  }
  return structuredClone(DEFAULT_BUILD);
}

export function saveBuild(b: Build): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(b));
  } catch {
    /* 保存できなくても遊べる */
  }
}

export function loadLang(): string | null {
  try {
    return localStorage.getItem('toybot.lang');
  } catch {
    return null;
  }
}
export function saveLang(l: string): void {
  try {
    localStorage.setItem('toybot.lang', l);
  } catch {
    /* 保存できなくても動く */
  }
}

const PROGRESS = 'toybot.progress.v1';

export function loadProgress(): Progress {
  try {
    const raw = localStorage.getItem(PROGRESS);
    return raw ? sanitize(JSON.parse(raw), LEAGUES) : START;
  } catch {
    return START;
  }
}
export function saveProgress(p: Progress): void {
  try {
    localStorage.setItem(PROGRESS, JSON.stringify(p));
  } catch {
    /* 保存できなくても遊べる */
  }
}
