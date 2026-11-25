/** 演出（fx-director・fx-quirks）が読む出来事の項目。記録の BattleEvent のうち、絵に使う物だけ */
export type FxEvent = {
  f: number;
  from?: number;
  fire?: boolean;
  hit?: boolean;
  beam?: boolean;
  boom?: boolean;
  read?: boolean;
  launch?: boolean;
  /** 癖パーツ（fx-quirks.ts） */
  blink?: boolean;
  swap?: boolean;
  hack?: boolean;
  finish?: boolean;
  dmg?: number;
  g?: boolean;
  kind?: string;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  tx: number;
  ty: number;
  rad: number;
};
