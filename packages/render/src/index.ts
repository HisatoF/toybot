/**
 * @toybot/render — 対戦記録を Three.js で立体に再生する（ADR-086・090）。
 * 使ってよい先: types, record, three。エンジンは使わない（記録だけを見て描く）。
 */
export { BattleView, BIG_HIT, FPS } from './view';
export { cheerOf, impactOf, sameHit, type Impact } from './impact';
export { AIM_GUIDE_COLORS, type AimGuideSpec } from './aim-guide';
export type { Match } from './match';
export type { ViewOptions } from './view';
export { ShowroomView, type Mount, type PartShot } from './showroom';
export { OPENING_MOOD, OPENING_NOTCHES, OPENING_TIME, OpeningView } from './opening';
export type { OpeningPose, OpeningShot } from './opening';
export { FIT_TIME, type OpeningPiece } from './opening-build';
export { KNOCKS, RAID } from './opening-raid';
export { FIRST_WIN, FirstWinView, type AfterView } from './first-win';
export { FIT, LEAGUE_WIN, fitAt, LeagueWinView, type LeagueShow } from './league-win';
export type { Guest } from './actor';
export { ARRIVE, ArriveView } from './arrive';
export { HEIST, TAKEN } from './heist';
export { BossInView } from './boss-in';
export { BOSS_IN, THROWS, drives, landings, type Way } from './entrance';
export { BADGE_KEYS, drawBadge, isBadge, isGold, placeOf, type BadgeKey, type Place } from './badge';
export type { StoryState } from './story-set';
export { PortraitMaker } from './portrait';
export { buildVehicle } from './vehicle';
export { armTrack } from './melee-track';
export { meleeMove } from './melee-move';
export type { VehicleRig } from './vehicle';
export { SIDE } from './look';
export { METAL_PAINTS, isMetalPaint } from './metal-paint';
export { debugView, FALL_LAND } from './fall';
export { KO_PARTS_AT, CONFETTI_AT } from './fx-machines';
export { fxMotion } from './motion';
export { specialsAt } from './special-spans';
export { FX_COLOR, ICON_CREDITS, SPECIAL_LOOKS, specialFxOf, specialIconSvg } from './special-looks';
export type { SpecialFx, SpecialLook } from './special-looks';
export type { SpecialNow } from './special-spans';
export { drawEmblem, drawPattern } from './livery';
export { BODY, DEFENSE_LOOKS, EMBLEMS, LEG_LOOKS, LOOK_KEYS, MAIN_LOOKS, PACK_LOOKS, PATTERNS } from './looks';
