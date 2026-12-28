/**
 * パーツの挙動のタグ（ADR-206）の英語の名前と手がかり（data の traits.json の鍵ごと）。
 * タグを足したら、ここに 1 行足す（足し忘れは i18n-names.test.ts が止める）
 */
import type { Trait } from '@toybot/types';
import { getLang } from './i18n';

export const TRAITS_EN: Record<string, [string, string]> = {
  wind: [
    'Wind-up',
    'Charges before firing. You move slowly while charging, and foes can read it with "Enemy is winding up".',
  ],
  melee: ['Melee', 'Only hits at close quarters. Needs "Approach" or a lunge chip.'],
  burst: ['Burst', 'Fires small shots in a row. Builds hit chains, but armor shrugs much of it off.'],
  spread: ['Spread', 'Shots fan out. More of them land up close, so it suits closing in.'],
  blast: [
    'Blast',
    'Hits an area. A dodge dash cannot avoid a shell blast (falling bombs and mortar shells can be dodged).',
  ],
  burn: [
    'Burn',
    'Leaves the impact spot burning. Works on slow foes and foes that guard in place. Armor and guarding do not reduce it.',
  ],
  homing: ['Homing', 'Chases the foe. Lands even on foes that circle.'],
  bank: ['Ricochet', 'Bounces off walls and cover. Can reach foes behind cover.'],
  over: ['Over cover', 'Reaches foes behind cover. Fires even when the enemy is hidden.'],
  slow: ['Slow', 'A hit slows the foe and blocks its dodge. Close in with "Enemy is slowed".'],
  pull: ['Pull', 'Drags the foe toward you, into melee or spread range.'],
  push: ['Knockback', 'Shoves the foe on hit. Strong near walls and on stages with a ring-out.'],
  launch: ['Launch', 'Lifts the foe. An airborne foe cannot move and is open to anti-air.'],
  aa: ['Anti-air', 'Strong against airborne foes. Pair with a launch, or use against jumpers.'],
  break: ['Pierce', 'Goes through a guard. Shields and reflectors do not stop it.'],
  thread: [
    'Slip-through',
    'Decoy dolls, magnet buoys and chaff do not stop it. It also passes through a foe it hits and reaches the one behind.',
  ],
  jam: ['Disrupt', "Breaks the foe's tactics or position. Works on foes with a fixed plan."],
  trap: ['Trap', 'Set it and let the foe step on it. Suits backing off and luring.'],
  sentry: ['Sentry', 'Keeps firing on its own once deployed, freeing you to move.'],
  cover: ['Shot cover', "Stops or diverts the foe's shots while you close in or charge."],
  dodge: ['Dodge', 'Unlocks the dodge dash for defense chips. Evades big charged attacks.'],
  blink: ['Blink', 'Instead of dodging, warps behind the foe. Hits from behind deal more damage.'],
  nimble: ['Nimble', 'Turns on a dime. Suits circling and keeping range.'],
  slide: ['Wide turns', 'Slow to speed up and to turn, and overshoots. Weak at fine spacing.'],
  firm: ['Unmovable', 'Cannot be knocked back. Strong against foes that push.'],
  float: ['Hover', 'Floats over mines, but is easier to push.'],
  guard: ['Guard', 'Unlocks guarding for defense chips. Time it against a big charged hit.'],
  reflect: ['Reflect', 'Returns part of the shots you guard. Works on foes that trade fire.'],
  armor: [
    'Armor',
    'Cuts the damage of every hit. Strong against bursts and spreads of small shots, but criticals ignore it.',
  ],
};

/** タグの名前と、作戦を組むときの手がかり */
export const traitText = (tr: Trait): [string, string] =>
  getLang() === 'en' ? (TRAITS_EN[tr.key] ?? [tr.key, '']) : [tr.name, tr.d];
