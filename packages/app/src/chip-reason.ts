/** 自動運転で記録できた未選択の主な理由。番号は対戦中の並びを指す。 */
import type { UnusedChip } from '@toybot/engine';
import { getLang, t, type Lang } from './i18n';

const why: Record<UnusedChip['reason'], Record<Lang, [string, string]>> = {
  condition: {
    ja: ['条件不成立', '判断したときに条件が一度も合いませんでした。'],
    en: ['Condition', 'The condition never matched at a decision point.'],
  },
  priority: {
    ja: ['{0}を優先', '条件が合ったときに、{0}が優先されました。'],
    en: ['{0} first', 'The condition matched, but {0} took priority.'],
  },
  defense: {
    ja: ['防御を優先', '防御を優先し、攻撃を休んでいました。'],
    en: ['Defending', 'Defense took priority over attacking.'],
  },
  busy: {
    ja: ['動作中', 'ほかの動作中で、行動を選び直せませんでした。'],
    en: ['Busy', 'Another action was still in progress.'],
  },
  held: {
    ja: ['移動を継続', '直前の移動を続けていました。'],
    en: ['Moving', 'The previous movement was still being used.'],
  },
  hack: { ja: ['妨害中', '相手の妨害で作戦を使えませんでした。'], en: ['Jammed', 'The rival jammed this tactic.'] },
  wait: {
    ja: ['再使用待ち', '次に使えるまでの待ち時間でした。'],
    en: ['Cooldown', 'The action was still on cooldown.'],
  },
  range: {
    ja: ['距離が合わず', '行動に必要な距離にいませんでした。'],
    en: ['Distance', 'The distance was outside the action’s range.'],
  },
  sight: {
    ja: ['視界外', '相手との間に遮るものがありました。'],
    en: ['Blocked', 'The path to the rival was blocked.'],
  },
  limit: { ja: ['設置上限', 'すでに上限まで設置していました。'], en: ['At limit', 'No more devices could be placed.'] },
  terrain: {
    ja: ['隠れ場所なし', '使える隠れ場所がありませんでした。'],
    en: ['No cover', 'There was no usable cover.'],
  },
  path: {
    ja: ['前がふさがり', '前がふさがっていて、噴射できませんでした。'],
    en: ['No room', 'The way ahead was blocked, so it could not jet.'],
  },
  stall: {
    ja: ['膠着を回避', '膠着を抜ける行動が優先されました。'],
    en: ['Stalemate', 'Breaking the stalemate took priority.'],
  },
  equipment: {
    ja: ['パーツ不足', 'この行動に必要なパーツを装備していませんでした。'],
    en: ['Missing part', 'The build lacked the required part.'],
  },
  slow: {
    ja: ['足止め中', '足止めを受けていて使えませんでした。'],
    en: ['Slowed', 'The machine was slowed and could not act.'],
  },
  timing: {
    ja: ['防御待ち', '溜め攻撃が届く直前まで防御を待っていました。'],
    en: ['Waiting', 'The machine waited until just before impact to guard or dodge.'],
  },
};

export function chipReason(u: UnusedChip) {
  const [short, detail] = why[u.reason][getLang()];
  const role = t(({ mv: 'roleMv', at: 'roleAt', df: 'roleDf' } as const)[u.role]);
  const label =
    u.by === undefined ? role : getLang() === 'ja' ? role + 'の' + (u.by + 1) + '枚目' : role + ' ' + (u.by + 1);
  const part = u.count > 0 && u.count < u.matched ? (getLang() === 'ja' ? '主な理由　' : 'Main reason · ') : '';
  return { short: short.replace('{0}', label), detail: part + detail.replace('{0}', label) };
}
