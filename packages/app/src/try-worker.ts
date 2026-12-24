/** まとめて試す計算を、画面と別の流れで回す（try-many.ts が起こす）。 */
import { tryOne, type TryJob } from './try-sim';

self.onmessage = ({ data }: MessageEvent<TryJob & { id: number }>) => {
  let wins = 0;
  for (let i = 0; i < data.n; i++) if (tryOne(data, i)) wins++;
  self.postMessage({ id: data.id, wins });
};
