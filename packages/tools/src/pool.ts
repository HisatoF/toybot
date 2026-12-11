/**
 * 対戦ジョブを子プロセスで並列に回す（分析は数万〜数十万試合になるため）。
 * 子は今走っている道具（process.argv[1]）を同じ引数・同じ起動のしかたで起動し直し、
 * POOL_WORKER に名前の合う pool だけがジョブを受け取る。道具は子のとき main を走らせない（isWorker を見る）。
 * 試合は決定的で、結果はジョブの順に並べて返すので、並列でも 1 本で回したときと同じ。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { type Job, type MatchRes, type Tally, tally } from './strength';

/** この子プロセスが受け持つ pool の名前（親なら undefined） */
const ROLE = process.env.POOL_WORKER;
/** 子プロセスとして起動されたか。道具は true のとき main を走らせない */
export const isWorker = ROLE !== undefined;

export type Pool<J, R> = {
  /** ジョブを全部回して、同じ順で結果を返す。onDone は進み具合の表示用 */
  run(
    jobs: readonly J[],
    onDone?: (done: number, all: number) => void,
    onResult?: (id: number, r: R) => void,
  ): Promise<R[]>;
};

/**
 * 並列の口を作る。子では name が合えば work でジョブを受ける。
 * 子の数は WORKERS（既定は CPU の数、16 まで）
 */
export function pool<J, R>(name: string, work: (job: J) => R): Pool<J, R> {
  if (ROLE === name) process.on('message', (m: { id: number; job: J }) => process.send!({ id: m.id, r: work(m.job) }));
  return {
    run(jobs, onDone, onResult) {
      const n = Math.max(1, Math.min(Number(process.env.WORKERS ?? availableParallelism()), 16, jobs.length));
      const out: R[] = new Array(jobs.length);
      let next = 0,
        done = 0;
      return new Promise((resolve, reject) => {
        if (!jobs.length) return resolve(out);
        for (let k = 0; k < n; k++) {
          const w = fork(process.argv[1], process.argv.slice(2), {
            env: { ...process.env, POOL_WORKER: name },
            execArgv: process.execArgv,
          });
          let busy = false;
          const feed = () => {
            if (next < jobs.length) {
              const id = next++;
              busy = true;
              w.send({ id, job: jobs[id] });
            } else w.kill();
          };
          w.on('message', (m: { id: number; r: R }) => {
            out[m.id] = m.r;
            onResult?.(m.id, m.r);
            busy = false;
            done++;
            onDone?.(done, jobs.length);
            if (done === jobs.length) resolve(out);
            feed();
          });
          w.on('error', reject);
          // ジョブを持ったまま止まった子（落ちた・殺された）は、結果が欠けるので止める
          w.on('exit', (code, signal) => {
            if (busy) reject(new Error(`並列の子プロセスが止まった（${name}・${code ?? signal}）`));
          });
          feed();
        }
      });
    },
  };
}

const analysis = pool<Job, Tally & { fresh: (MatchRes[] | null)[] }>('analysis', tally);
/** 強さの分析のジョブ（strength.ts の tally）を並列で回す */
export const runJobs = analysis.run;

/** NPC の総当たりの 1 試合（自分どうしは除く） */
export type PairJob = { i: number; j: number; st: string; seed: number };
/** NPC の総当たり × 全ステージ × シード n 本のジョブ（シードは s×7919 + i×31 + j） */
export function pairJobs(npcCount: number, stages: readonly string[], n: number): PairJob[] {
  const jobs: PairJob[] = [];
  for (let i = 0; i < npcCount; i++)
    for (let j = 0; j < npcCount; j++)
      if (i !== j)
        for (const st of stages) for (let s = 1; s <= n; s++) jobs.push({ i, j, st, seed: s * 7919 + i * 31 + j });
  return jobs;
}
