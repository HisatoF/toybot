/**
 * 星のリーグ（ADR-217）の決まりの形。ラジコン以降と改リーグの League に stars として付く。
 * あれば相手を好きな順に選び、勝つと星をもらう。最後の相手は昇格戦で、星が need 個たまると挑める
 */
/** 星の課題の種類（ADR-217）。どれも画面で見える条件だけ（パーツの見立ては使わない） */
export type StarTask = 'hp50' | 'read' | 'quick' | 'ko' | 'loot' | 'newMain';

/** 星のリーグの決まり。tasks は相手ごとの課題 2 つ（1 つめの星は初めて勝つこと） */
export interface StarRule {
  need: number;
  /** 相手の組（ADR-295）。並びの前から n 人ずつで、星が at 個たまると開く。なければ全員が最初から開いている */
  groups?: { at: number; n: number }[];
  /** 星の数ごとにもらえる品（少ない順、ADR-295）。昇格戦（need）の品は店の reward */
  goals?: StarGoal[];
  tasks: Record<string, [StarTask, StarTask]>;
}

/** 星の節目（ADR-295）: 星が at 個になるともらえる。item は店の品の鍵（reward の付いた品） */
export interface StarGoal {
  at: number;
  shards?: number;
  locks?: number;
  item?: string;
}
