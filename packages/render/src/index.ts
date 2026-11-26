/**
 * @toybot/render — 対戦記録を Three.js で立体に再生する（ADR-086・090）。
 * 使ってよい先: types, record, three。エンジンは使わない（記録だけを見て描く）。
 */
export { BattleView, FPS } from './view';
export type { Match, ViewOptions } from './view';
export { ShowroomView } from './showroom';
export { PortraitMaker } from './portrait';
export { buildVehicle } from './vehicle';
export type { VehicleRig } from './vehicle';
export { SIDE } from './look';
export { EMBLEMS, PATTERNS, drawEmblem, drawPattern } from './livery';
