/**
 * 対戦ジョブを子プロセスで並列に回す（分析は数十万試合になるため）。
 * 子は同じファイルを ANALYSIS_WORKER=1 で起動し、ジョブを受け取って Tally を返す。
 * 試合は決定的なので、並列でも結果は1本で回したときと同じ。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { type Job, type Tally, tally } from './strength';

const SELF = fileURLToPath(import.meta.url);

if (process.env.ANALYSIS_WORKER) {
  process.on('message', (m: { id: number; job: Job }) => process.send!({ id: m.id, t: tally(m.job) }));
}

/** ジョブを全部回して、同じ順で結果を返す。onDone は進み具合の表示用 */
export function runJobs(jobs: Job[], onDone?: (done: number, all: number) => void): Promise<Tally[]> {
  const n = Math.max(1, Math.min(Number(process.env.WORKERS ?? availableParallelism()), jobs.length));
  const out: Tally[] = new Array(jobs.length);
  let next = 0,
    done = 0;
  return new Promise((resolve, reject) => {
    if (!jobs.length) return resolve(out);
    for (let k = 0; k < n; k++) {
      const w = fork(SELF, [], { env: { ...process.env, ANALYSIS_WORKER: '1' }, execArgv: process.execArgv });
      const feed = () => {
        if (next < jobs.length) {
          const id = next++;
          w.send({ id, job: jobs[id] });
        } else w.kill();
      };
      w.on('message', (m: { id: number; t: Tally }) => {
        out[m.id] = m.t;
        onDone?.(++done, jobs.length);
        if (done === jobs.length) resolve(out);
        feed();
      });
      w.on('error', reject);
      w.on('exit', (code) => {
        if (code && done < jobs.length) reject(new Error(`分析の子プロセスが止まった（${code}）`));
      });
      feed();
    }
  });
}
