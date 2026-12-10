/**
 * @toybot/record — 対戦記録の形と版番号。サーバーから本体へ渡すもの、保存するもの。
 * 使ってよい先: types だけ。
 *
 * 記録の中心は「入力」（2台の構成・ステージ・シード・エンジンの版）。エンジンは同じ入力なら
 * 同じ結果を返すので、入力があれば手元で再計算して再生できる。フレームと出来事は任意で、
 * 版の違う手元で再生したいときなどに添える。
 */
import type { BattleEvent, Build, FrameRecord, StageKey, Winner } from '@toybot/types';

export const RECORD_FORMAT = 'toybot-battle';
/** 記録の形の版。形を変えたら上げ、古い版の読み方を decodeRecord に残す */
export const RECORD_VERSION = 1;

/** 再計算に必要な入力のすべて */
export interface BattleInput {
  /** 計算したエンジンとデータの版。手元の版と違えば再計算の結果は一致しない */
  engineVersion: string;
  a: Build;
  b: Build;
  stage: StageKey;
  seed: number;
  /**
   * 手で動かした試合だけ: A のマシンを動かした向きの並び（フレームごとに x, y の順、1/100 刻みの整数。-100〜100）。
   * これも入力の一部で、同じ並びを渡せば同じ試合を計算し直せる（エンジンの sim の hand）。
   * hisato:「設定の有無で、バトル中自機を動かせるようにして。」
   */
  hand?: number[];
  /**
   * チーム戦（2 対 2、ADR-196）だけ: 相棒の構成（[A の相棒, B の相棒]）。あれば 4 台で戦う（エンジンの sim の mates）。
   * hisato:「2対2のモードも作ってほしい。」
   */
  mates?: [Build, Build];
}
/** 手で動かした向きの並びの長さの上限（60 秒 × 30 フレーム × x, y） */
export const HAND_MAX = 60 * 30 * 2;

/** 試合の結果の要約。再計算した結果と照らして、記録が正しいかを確かめるのにも使う */
export interface BattleSummary {
  win: Winner;
  t: number;
  ko: boolean;
}

export interface BattleRecord {
  format: typeof RECORD_FORMAT;
  version: typeof RECORD_VERSION;
  input: BattleInput;
  result: BattleSummary;
  frames?: FrameRecord[];
  events?: BattleEvent[];
}

export class RecordFormatError extends Error {
  override name = 'RecordFormatError';
}

export function createRecord(
  input: BattleInput,
  result: BattleSummary,
  detail?: { frames: FrameRecord[]; events: BattleEvent[] },
): BattleRecord {
  const rec: BattleRecord = {
    format: RECORD_FORMAT,
    version: RECORD_VERSION,
    input,
    result: { win: result.win, t: result.t, ko: result.ko },
  };
  if (detail) {
    rec.frames = detail.frames;
    rec.events = detail.events;
  }
  return rec;
}

export function encodeRecord(rec: BattleRecord): string {
  return JSON.stringify(rec);
}

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** 文字列から記録を読む。形が違う・版が新しすぎるときは RecordFormatError */
export function decodeRecord(text: string): BattleRecord {
  let v: unknown;
  try {
    v = JSON.parse(text);
  } catch {
    throw new RecordFormatError('記録が JSON ではない');
  }
  if (!isObj(v) || v.format !== RECORD_FORMAT) throw new RecordFormatError('対戦記録ではない');
  if (typeof v.version !== 'number') throw new RecordFormatError('版番号がない');
  if (v.version > RECORD_VERSION) throw new RecordFormatError(`記録の版 ${v.version} はこの本体より新しい`);
  const input = v.input,
    result = v.result;
  if (!isObj(input) || typeof input.engineVersion !== 'string' || typeof input.stage !== 'string')
    throw new RecordFormatError('入力が壊れている');
  if (typeof input.seed !== 'number' || !Number.isInteger(input.seed))
    throw new RecordFormatError('シードが壊れている');
  if (!isObj(input.a) || !isObj(input.b)) throw new RecordFormatError('構成が壊れている');
  const hand = input.hand;
  if (
    hand !== undefined &&
    (!Array.isArray(hand) ||
      hand.length > HAND_MAX ||
      hand.length % 2 !== 0 ||
      hand.some((n) => !Number.isInteger(n) || n < -100 || n > 100))
  )
    throw new RecordFormatError('手で動かした向きの並びが壊れている');
  const mates = input.mates;
  if (mates !== undefined && (!Array.isArray(mates) || mates.length !== 2 || !mates.every(isObj)))
    throw new RecordFormatError('相棒の構成が壊れている');
  if (!isObj(result) || ![0, 1, -1].includes(result.win as number) || typeof result.t !== 'number')
    throw new RecordFormatError('結果が壊れている');
  if (v.frames !== undefined && !Array.isArray(v.frames)) throw new RecordFormatError('フレームが壊れている');
  if (v.events !== undefined && !Array.isArray(v.events)) throw new RecordFormatError('出来事が壊れている');
  return v as unknown as BattleRecord;
}

/** フレーム記録の中のマシン1台の状態を、名前付きで読んだもの（描画が使う） */
export interface MachineSnapshot {
  x: number;
  y: number;
  hp: number;
  /** 今の移動の行動 */
  move: string | null;
  /** 見た目に出す攻撃の動き（jump・lunge・place・focus） */
  attackPose: string | null;
  /** 見た目に出す防御の動き（dodge・guard） */
  defensePose: string | null;
  /** 役割ごとに今効いているチップの番号（-1 は既定の行動） */
  rule: { mv: number; at: number; df: number };
  guard: boolean;
  dodging: boolean;
  /** 溜め中（予備動作。黄色の光で見せる、ADR-055） */
  windingUp: boolean;
  focusRecovering: boolean;
  lunging: boolean;
  slowed: boolean;
  /** 高さ（0〜1）。ジャンプ・打ち上げ中の放物線 */
  height: number;
  pulled: boolean;
  /** 連続ヒット数（2以上のときだけ） */
  chain: number;
  /** 照準レーザーの予測線の先（0.54.0 からは砲の向きに沿う） */
  aim: [number, number] | null;
  /** 照準レーザーの狙いが止まった（もうすぐ撃つ）。0.54.0 からの記録だけ。古い記録は false */
  aimLocked: boolean;
  /** 砲の向き（ラジアン、atan2(dy, dx)）。向きの規則（ADR-169）がある記録だけ。なければ null（砲は相手を向く） */
  face: number | null;
  /** 車体の向き（ラジアン、atan2(dy, dx)）。車体の向きの規則（ADR-205）がある記録だけ。なければ null（描画が位置の変化から作る） */
  head: number | null;
  /** 背負い物（サブ武器）の回転台の向き（ADR-229）。回転台のある記録だけ。なければ null（背負い物は車体に固定） */
  sface: number | null;
  /** チーム戦だけ: いま狙っている相手の番号（readMachines が入れる。1 対 1 にはない） */
  target?: number;
}

/** フレーム記録のマシンの配列（エンジンの出力の形）を名前付きの形にする */
export function readMachine(t: readonly unknown[]): MachineSnapshot {
  return {
    x: t[0] as number,
    y: t[1] as number,
    hp: t[2] as number,
    move: (t[3] as string | null) ?? null,
    attackPose: (t[4] as string | null) ?? null,
    defensePose: (t[5] as string | null) ?? null,
    rule: { mv: t[6] as number, at: t[7] as number, df: t[8] as number },
    guard: t[9] as boolean,
    dodging: t[10] as boolean,
    windingUp: t[11] as boolean,
    focusRecovering: t[12] as boolean,
    lunging: t[13] as boolean,
    slowed: t[14] as boolean,
    height: t[15] as number,
    pulled: t[16] === 1,
    chain: t[17] as number,
    aim: t[18] ? [(t[18] as number[])[0], (t[18] as number[])[1]] : null,
    aimLocked: !!t[18] && (t[18] as number[])[2] === 1,
    face: typeof t[19] === 'number' ? (t[19] as number) : null,
    head: typeof t[20] === 'number' ? (t[20] as number) : null,
    sface: typeof t[21] === 'number' ? (t[21] as number) : null,
  };
}

/** k 番のマシンの、記録の 1 行（フレームの a・b・x）。番号は 0 = A、1 = B、チーム戦は 2 = A の相棒、3 = B の相棒 */
export const machineRow = (fr: FrameRecord, k: number): unknown[] => (k === 0 ? fr.a : k === 1 ? fr.b : fr.x![k - 2]);

/**
 * 1 フレームの全マシンを、番号の順（0 = A、1 = B、チーム戦は 2 = A の相棒、3 = B の相棒）に名前付きで読む。
 * 番号の偶数が A チーム、奇数が B チーム（ADR-196）
 */
export function readMachines(fr: FrameRecord): MachineSnapshot[] {
  const out = [readMachine(fr.a), readMachine(fr.b)];
  if (fr.x) for (const t of fr.x) out.push(readMachine(t));
  if (fr.tg) for (let k = 0; k < out.length; k++) out[k].target = fr.tg[k];
  return out;
}

export {
  buildHash,
  buildKeys,
  canonicalBuild,
  lagOf,
  OFFLINE_LAG_MS,
  type BattleLog,
  type BuildKey,
  type BuildKeyKind,
  type PlayMode,
  type SideSummary,
} from './battle-log';
