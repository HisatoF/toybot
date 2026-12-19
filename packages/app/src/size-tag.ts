/**
 * マシンの大きさの札（「小型」「中型」「大型」、ADR-280）。
 * 絵だけでは大きさを見分けにくいので、マシンの名前の横に小さな札で添える。
 * 色は大きさごとに変えず、文字で読ませる（色の役割はデザインシステムの決まりのまま）。
 */
import type { FrameSize } from '@toybot/types';
import { sizeName } from './i18n';
import { h } from './dom';

export function sizeTag(frame: FrameSize | string): HTMLElement {
  return h('span', `sztag sz-${frame}`, sizeName(frame));
}
