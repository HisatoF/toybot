/**
 * 「まとめて試す」の入口（ADR-303）。計算は Worker で回し、再生や操作を止めない。
 * Worker を起こせない所（ファイルから開いた版・テスト）では、1 試合ごとに画面へ順番を返しながら同じ計算をする。
 */
import type { Build, StageKey } from '@toybot/types';
import { tryOne, type TryJob } from './try-sim';

/** 1 回に試す試合の数 */
export const TRIES = 10;

let worker: Worker | null | undefined;
let last = 0;
const waiting = new Map<number, { job: TryJob; done: (wins: number) => void }>();

async function here(job: TryJob): Promise<number> {
  let wins = 0;
  for (let i = 0; i < job.n; i++) {
    if (tryOne(job, i)) wins++;
    await new Promise((next) => setTimeout(next));
  }
  return wins;
}

function start(): Worker | null {
  if (typeof Worker === 'undefined') return null;
  try {
    const w = new Worker(new URL('./try-worker.ts', import.meta.url), { type: 'module' });
    w.onmessage = ({ data }: MessageEvent<{ id: number; wins: number }>) => {
      waiting.get(data.id)?.done(data.wins);
      waiting.delete(data.id);
    };
    w.onerror = () => {
      // 起こせなかった・落ちた: 待っている分から、画面の側で計算する
      worker = null;
      w.terminate();
      for (const { job, done } of waiting.values()) void here(job).then(done);
      waiting.clear();
    };
    return w;
  } catch {
    return null;
  }
}

/** a が b に、n 回のうち何回勝つか */
export function winsOf(a: Build, b: Build, stage: StageKey, n = TRIES, from = 0): Promise<number> {
  const job = { a, b, stage, n, from };
  worker ??= worker === undefined ? start() : null;
  const w = worker;
  if (!w) return here(job);
  return new Promise((done) => {
    const id = ++last;
    waiting.set(id, { job, done });
    w.postMessage({ id, ...job });
  });
}
