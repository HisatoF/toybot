/** ランクマッチと世界大会の窓を作る（オンラインのときだけ、ADR-150・183）。試合を見たあとは back を開き直す */
import type { Build } from '@toybot/types';
import { CupPanel } from './cup';
import type { UiKey } from './i18n';
import type { Online } from './online/online';
import type { Replay } from './online/predict-api';
import { RankPanel } from './ranked';

export type PlayOnline = (
  r: Replay,
  note: string,
  mine: boolean,
  back: { open: () => Promise<void> },
  backKey: UiKey,
) => void;

export function onlinePanels(
  online: Online | null,
  build: () => Build,
  play: PlayOnline,
): { rank: RankPanel | null; cup: CupPanel | null } {
  if (!online) return { rank: null, cup: null };
  const rank: RankPanel = new RankPanel(online, { build, watch: (r, n) => play(r.replay, n, true, rank, 'rkBack') });
  const cup: CupPanel = new CupPanel(online, { build, watch: (r, n, m) => play(r, n, m, cup, 'cpBack') });
  return { rank, cup };
}
