/**
 * 手元の保存（自分のマシン・リーグの進み・お金と持ち物・言語・勝ち抜き戦の途中と成績）。保存できない環境（プライベートウィンドウなど）でも動くようにする。
 * サーバーへの保存は段階4（ADR-092・093）。
 */
import type { Build } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA, SHOP, validateBuild } from '@toybot/data';
import { sanitizeLoot } from '@toybot/economy';
import { sanitizeProgress, START, type Progress } from '@toybot/economy';
import { sanitizeWallet, startWallet, type Wallet } from '@toybot/economy';
import { PLAY_LEAGUES } from './demo';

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
    return raw ? sanitizeProgress(JSON.parse(raw), PLAY_LEAGUES) : START;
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
    if (!raw) return startWallet(SHOP, using);
    const x = JSON.parse(raw);
    const loot = sanitizeLoot(x?.loot, GAME_DATA, SHOP);
    return { ...sanitizeWallet(x, SHOP, using), ...(loot.length ? { loot } : {}) };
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

// 勝ち抜き戦（試作。run.ts）: 途中のランと、成績（いちばん多く勝った数・勝ち抜いた回数・挑んだ回数）
const RUN = 'toybot.run.v1';
const RUN_BEST = 'toybot.runBest.v1';
export interface RunBest {
  best: number;
  clears: number;
  runs: number;
}

/** 途中のラン（形の確かめは run.ts の sanitizeRun） */
export function loadRun(): unknown {
  try {
    return JSON.parse(localStorage.getItem(RUN) ?? 'null');
  } catch {
    return null;
  }
}
export function saveRun(r: object | null): void {
  try {
    if (r) localStorage.setItem(RUN, JSON.stringify(r));
    else localStorage.removeItem(RUN);
  } catch {
    /* 保存できなくても遊べる */
  }
}
export function loadRunBest(): RunBest {
  try {
    const x = JSON.parse(localStorage.getItem(RUN_BEST) ?? 'null') as Partial<RunBest> | null;
    const n = (v: unknown) => (typeof v === 'number' && v >= 0 ? Math.floor(v) : 0);
    return { best: n(x?.best), clears: n(x?.clears), runs: n(x?.runs) };
  } catch {
    return { best: 0, clears: 0, runs: 0 };
  }
}
export function saveRunBest(b: RunBest): void {
  try {
    localStorage.setItem(RUN_BEST, JSON.stringify(b));
  } catch {
    /* 保存できなくても遊べる */
  }
}

// チーム戦（2 対 2、team-screen.ts）: 選んだ顔ぶれ（自分の 2 台の名前。確かめるのは team-pick.ts の sanitizePref）
const TEAM_PREF = 'toybot.team.v1';
export function loadTeamPref(): unknown {
  try {
    return JSON.parse(localStorage.getItem(TEAM_PREF) ?? 'null');
  } catch {
    return null;
  }
}
export function saveTeamPref(p: object): void {
  try {
    localStorage.setItem(TEAM_PREF, JSON.stringify(p));
  } catch {
    /* 保存できなくても遊べる */
  }
}
