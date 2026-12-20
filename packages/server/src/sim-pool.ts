// 試合の計算を受付と別のスレッドで回す（ADR-233）。1試合 約20ms でも、まとめて来ると受付が止まるため。
// スレッドの数は CPU の数（受付のスレッドは計算を待つ間ほとんど働かない）
import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import type { BattleResult } from '@toybot/engine';
import type { SimBatch } from './sim-runner';

interface Pending {
  resolve: (out: BattleResult[]) => void;
  reject: (e: Error) => void;
}

export interface SimPool {
  batch: SimBatch;
  close: () => Promise<void>;
}

export function startSimPool(size = availableParallelism()): SimPool {
  let seq = 0;
  const workers = Array.from({ length: Math.max(1, size) }, () => {
    const pending = new Map<number, Pending>();
    const entry = import.meta.url.endsWith('.ts') ? './sim-worker-dev.mjs' : './sim-worker.js';
    const w = new Worker(new URL(entry, import.meta.url));
    w.on('message', (m: { id: number; out?: BattleResult[]; error?: string }) => {
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      if (!pending.size) w.unref();
      if (m.out) p.resolve(m.out);
      else p.reject(new Error(m.error ?? '計算に失敗した'));
    });
    w.on('error', (e) => {
      for (const p of pending.values()) p.reject(e);
      pending.clear();
    });
    w.unref();
    return { w, pending };
  });
  let next = 0;
  const run = (inputs: Parameters<SimBatch>[0]) =>
    new Promise<BattleResult[]>((resolve, reject) => {
      const id = ++seq;
      const { w, pending } = workers[next++ % workers.length]!;
      // 計算中だけプロセスを生かす。受付を持たない一括計算でも最後の返事まで待てる。
      w.postMessage({ id, inputs });
      pending.set(id, { resolve, reject });
      w.ref();
    });
  return {
    async batch(inputs) {
      // スレッドの数に分けて同時に計算し、元の順に並べ直す
      if (!inputs.length) return [];
      const n = Math.min(workers.length, inputs.length);
      if (n === 1) return run(inputs);
      const parts = Array.from({ length: n }, (): typeof inputs => []);
      // スレッドごとに全試合を探し直さず、一度の走査で順番に振り分ける。
      for (let i = 0; i < inputs.length; i++) parts[i % n]!.push(inputs[i]!);
      const done = await Promise.all(parts.map(run));
      return inputs.map((_, i) => done[i % n]![Math.floor(i / n)]!);
    },
    async close() {
      await Promise.all(workers.map(({ w }) => w.terminate()));
    },
  };
}
