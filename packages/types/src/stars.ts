/**
 * 星のリーグ（ADR-217）の決まりの形。ラジコン以降と改リーグの League に stars として付く。
 * あれば相手を好きな順に選び、勝つと星をもらう。最後の相手は昇格戦で、星が need 個たまると挑める
 */
/** 星の課題の種類（ADR-217）。どれも画面で見える条件だけ（パーツの見立ては使わない） */
export type StarTask = 'hp50' | 'read' | 'quick' | 'ko' | 'loot' | 'newMain';

/** 星のリーグの決まり。tasks は相手ごとの課題 2 つ（1 つめの星は初めて勝つこと） */
export interface StarRule {
  need: number;
  tasks: Record<string, [StarTask, StarTask]>;
}

/** 星の節目の品（ADR-217・219、店の starBonus）: every 個ごとにかけら shards 個、リーグの星を全部そろえると固定シール fullLocks 枚 */
export interface StarBonus {
  every: number;
  shards: number;
  fullLocks: number;
}
