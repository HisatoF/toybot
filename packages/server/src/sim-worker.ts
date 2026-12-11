// 試合の計算だけをする別スレッド（ADR-233）。受け取った入力を順に計算して返す
import { parentPort } from 'node:worker_threads';
import { GAME_DATA } from '@toybot/data';
import { sim, type BattleResult } from '@toybot/engine';
import type { SimArgs } from './sim-runner';

type SimInput = SimArgs extends [unknown, ...infer R] ? R : never;

parentPort!.on('message', (m: { id: number; inputs: SimInput[] }) => {
  try {
    const out: BattleResult[] = m.inputs.map((x) => sim(GAME_DATA, ...x));
    parentPort!.postMessage({ id: m.id, out });
  } catch (e) {
    parentPort!.postMessage({ id: m.id, error: e instanceof Error ? e.message : String(e) });
  }
});
