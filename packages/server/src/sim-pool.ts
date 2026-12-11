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
  const pending = new Map<number, Pending>();
  let seq = 0;
  const workers = Array.from({ length: Math.max(1, size) }, () => {
    // 手元（tsx・vitest）では .ts のまま読むので、スレッドにも tsx を読ませる
    const ts = import.meta.url.endsWith('.ts');
    const w = new Worker(new URL(`./sim-worker.${ts ? 'ts' : 'js'}`, import.meta.url), {
      execArgv: ts ? ['--import', 'tsx'] : undefined,
    });
    w.on('message', (m: { id: number; out?: BattleResult[]; error?: string }) => {
      const p = pending.get(m.id);
      if (!p) return;
      pending.delete(m.id);
      if (m.out) p.resolve(m.out);
      else p.reject(new Error(m.error ?? '計算に失敗した'));
    });
    w.on('error', (e) => {
      for (const p of pending.values()) p.reject(e);
      pending.clear();
    });
    w.unref();
    return w;
  });
  let next = 0;
  const run = (inputs: Parameters<SimBatch>[0]) =>
    new Promise<BattleResult[]>((resolve, reject) => {
      const id = ++seq;
      pending.set(id, { resolve, reject });
      workers[next++ % workers.length]!.postMessage({ id, inputs });
    });
  return {
    async batch(inputs) {
      // スレッドの数に分けて同時に計算し、元の順に並べ直す
      const n = Math.min(workers.length, inputs.length);
      const parts = Array.from({ length: n }, (_, k) => inputs.filter((_, i) => i % n === k));
      const done = await Promise.all(parts.map(run));
      return inputs.map((_, i) => done[i % n]![Math.floor(i / n)]!);
    },
    async close() {
      await Promise.all(workers.map((w) => w.terminate()));
    },
  };
}
