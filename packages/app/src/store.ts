/**
 * 手元の保存（自分のマシン・リーグの進み・お金と持ち物・言語）。保存できない環境（プライベートウィンドウなど）でも動くようにする。
 * サーバーへの保存は段階4（ADR-092・093）。
 */
import type { Build } from '@toybot/types';
import { DEFAULT_BUILD, LEAGUES, SHOP, validateBuild } from '@toybot/data';
import { sanitize, START, type Progress } from './league';
import { sanitizeWallet, startWallet, type Wallet } from './wallet';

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

const WALLET = 'toybot.wallet.v1';

/** using: 今の構成で使っている品物（前の版の保存から来た人も、今のマシンは持っている扱いにする） */
export function loadWallet(using: string[]): Wallet {
  try {
    const raw = localStorage.getItem(WALLET);
    return raw ? sanitizeWallet(JSON.parse(raw), SHOP, using) : startWallet(SHOP, using);
  } catch {
    return startWallet(SHOP, using);
  }
}
export function saveWallet(w: Wallet): void {
  try {
    localStorage.setItem(WALLET, JSON.stringify(w));
  } catch {
    /* 保存できなくても遊べる */
  }
}
