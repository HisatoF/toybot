/** ランクマッチと世界大会の窓を作る（オンラインのときだけ、ADR-183）。試合を見たあとは play の back を開き直す */
import type { Build } from '@toybot/types';
import { CupPanel } from './cup';
import type { Online } from './online/online';
import type { Replay } from './online/predict-api';
import { RankPanel } from './ranked';

export type PlayOnline = (r: Replay, note: string, mine: boolean, back: { open: () => Promise<void> }) => void;

export function onlinePanels(
  online: Online | null,
  build: () => Build,
  play: PlayOnline,
): { rank: RankPanel | null; cup: CupPanel | null } {
  if (!online) return { rank: null, cup: null };
  const rank: RankPanel = new RankPanel(online, { build, watch: (r, n, m) => play(r, n, m, rank) });
  const cup: CupPanel = new CupPanel(online, { build, watch: (r, n, m) => play(r, n, m, cup) });
  return { rank, cup };
}
