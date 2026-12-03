/**
 * 行動と条件の英語名（data の actions.json・conditions.json の鍵ごと）。i18n.ts から分けた（行数が上限に近いため）。
 * 行動や条件を足したら、ここに 1 行足す
 */
export const ACTIONS_EN: Record<string, string> = {
  hold: 'Hold',
  approach: 'Approach',
  retreat: 'Back off',
  strafe: 'Circle',
  keep: 'Keep range',
  hide: 'Take cover',
  focus: 'Focus fire',
  sub: 'Fire sub weapon',
  lunge: 'Lunge',
  jump: 'Jump',
  finish: 'Finisher',
  place: 'Deploy',
  guard: 'Guard',
  dodge: 'Dodge',
};

export const CONDS_EN: Record<string, string> = {
  always: 'Always',
  hp50: 'My HP ≤ 50%',
  hp30: 'My HP ≤ 30%',
  ehp50: 'Enemy HP ≤ 50%',
  eguard: 'Enemy is guarding',
  emelee: 'Enemy has melee weapon',
  far: 'Enemy out of range',
  near: 'Enemy is near (≤120)',
  wall: 'I am at a wall',
  ewall: 'Enemy at a wall / the edge',
  nolos: 'Enemy hidden behind cover',
  ewind: 'Enemy is winding up',
  ejustdodge: 'Enemy just dodged',
  ejustatk: 'Enemy just attacked (opening)',
  ejustguard: 'Enemy guard just ended',
  jread: 'I just won a read (counter)',
  eslow: 'Enemy is slowed (net)',
  epulled: 'Just pulled the enemy',
  eair: 'Enemy is airborne',
  chain3: 'My combo ≥ 3 hits',
  chain5: 'My combo ≥ 5 hits',
  shrink: 'Arena shrinking (shrinking stages only)',
};
