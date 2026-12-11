// 送られてきた対戦記録を、サーバーのエンジンで計算し直して確かめる（ADR-011・091）
import { GAME_DATA, validateBuild } from '@toybot/data';
import { ENGINE_VERSION, type BattleResult } from '@toybot/engine';
import { runSim } from './sim-runner';
import type { BattleRecord } from '@toybot/record';

export type VerifyResult = { ok: true } | { ok: false; reason: string };

export function verifyRecord(rec: BattleRecord): VerifyResult {
  const v = verifyRun(rec);
  return v.ok ? { ok: true } : v;
}

/** 確かめて、計算し直した結果も返す（戦績の記録に使う、ADR-133） */
export function verifyRun(rec: BattleRecord): { ok: true; run: BattleResult } | { ok: false; reason: string } {
  const { input, result } = rec;
  if (input.engineVersion !== ENGINE_VERSION)
    return { ok: false, reason: `エンジンの版が違う（記録 ${input.engineVersion}、サーバー ${ENGINE_VERSION}）` };
  for (const b of [input.a, input.b, ...(input.mates ?? [])]) {
    const errs = validateBuild(b);
    if (errs.length) return { ok: false, reason: `構成が正しくない: ${errs[0]}` };
  }
  if (!GAME_DATA.stages[input.stage]) return { ok: false, reason: `ステージ ${input.stage} がない` };
  // 手で動かした試合は、動かした向きの並びも入力として同じように計算し直す。チーム戦（2 対 2）は相棒も入力（ADR-196）
  const x = runSim(GAME_DATA, input.a, input.b, input.stage, input.seed, false, input.hand, input.mates);
  if (x.win !== result.win || x.ko !== result.ko || Math.abs(x.t - result.t) > 1e-6)
    return { ok: false, reason: '計算し直した結果と合わない' };
  return { ok: true, run: x };
}
