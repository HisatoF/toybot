// ゴースト（自分のマシンを相手として登録したもの）の登録と、賭け試合で見せてよい情報（ADR-049）
import { validateBuild } from '@toybot/data';
import { ENGINE_VERSION } from '@toybot/engine';
import { ROLES, type Build, type Role } from '@toybot/types';
import { ServerError } from './accounts';
import type { Ghost, Store } from './store';

export function registerGhost(store: Store, owner: string, build: Build): Ghost {
  const errs = validateBuild(build);
  if (errs.length) throw new ServerError(400, `構成が正しくない: ${errs[0]}`);
  const prev = store.ghost(owner);
  const g: Ghost = { owner, build, wins: prev?.wins ?? 0, losses: prev?.losses ?? 0, engineVersion: ENGINE_VERSION };
  store.putGhost(g);
  return g;
}

/** 予想する人に見せる情報。パーツ・戦績・役割ごとのチップ枚数まで。チップの中身は見せない（ADR-049） */
export interface GhostCard {
  owner: string;
  name: string;
  frame: Build['frame'];
  parts: Pick<Build, 'main' | 'sub' | 'device' | 'legs' | 'defense'>;
  opts: NonNullable<Build['opts']>;
  /** 塗り（札にマシンの姿を描くため、ADR-128） */
  paint?: Build['paint'];
  wins: number;
  losses: number;
  chips: Record<Role, number>;
}

export function ghostCard(g: Ghost): GhostCard {
  const b = g.build;
  const chips = Object.fromEntries(ROLES.map((r) => [r, b.chips[r]?.length ?? 0])) as Record<Role, number>;
  return {
    owner: g.owner,
    name: b.name,
    frame: b.frame,
    parts: { main: b.main, sub: b.sub, device: b.device, legs: b.legs, defense: b.defense },
    opts: b.opts ?? {},
    ...(b.paint ? { paint: b.paint } : {}),
    wins: g.wins,
    losses: g.losses,
    chips,
  };
}
