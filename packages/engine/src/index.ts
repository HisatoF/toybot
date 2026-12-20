/**
 * @toybot/engine — 対戦計算。使ってよい先: types, data（データは引数で受け取る）。
 * 画面も Node も知らず、同じ入力なら同じ結果を返す（ADR-086・087）。
 */
export { rngF } from './rng';
export { clamp, segBlocked } from './geometry';
export { actUsable, stats, sized } from './stats';
export type { MachineStats, ResolvedPart } from './stats';
export { battleResult, createBattle, handAt, MAX_T as MATCH_SEC, sim, stepBattle } from './sim';
export { simWithChipReview, type ChipReason, type UnusedChip } from './chip-review';
export type { Battle, Hand, Mates } from './sim';
export type { Contribution } from './contribution';
export type { BattleResult, Bomb, Chaff, Decoy, Machine, Magnet, Mine, Shot, Turret } from './state';
export { ENGINE_VERSION } from './version';
// チーム向けの条件（道具が、成り立つ割合を測るのに使う。ADR-201）
export { teamCond } from './team';
export { comboOf, LATE_SEC, quirkList, specialSubOf } from './quirks';
