/**
 * NPC の組み方（作戦チップ）の手直し候補を探す。パーツは替えない（NPC の持ち味＝パーツの組み合わせはそのまま）。
 * 使い方: npm run npc:tune -- <NPC 名> [NPC 名 ...]
 * NPC ごとに「チップを1枚外す」「条件×行動のチップを1枚、役割の一番上に足す」をすべて試し、
 * ほかの NPC 全員との総当たり（左右入れ替え・全ステージ）の勝率が上がる順に 8 件出す。
 * 弱すぎる NPC を組み方で引き上げるための道具（尖った NPC を数字で削らない、ADR-168）。SWING_RULES は swing と同じ。
 */
import { fork } from 'node:child_process';
import { availableParallelism } from 'node:os';
import { fileURLToPath } from 'node:url';
import { GAME_DATA, NPCS } from '@toybot/data';
import { sim, stats } from '@toybot/engine';
import type { ActionKey, Build, Chip, GameData, Role } from '@toybot/types';

const SELF = fileURLToPath(import.meta.url);
const D: GameData = {
  ...GAME_DATA,
  rules: { ...GAME_DATA.rules, ...(process.env.SWING_RULES ? JSON.parse(process.env.SWING_RULES) : {}) },
};
const CONDS = ['always', 'near', 'far', 'hp50', 'ehp50', 'ewind', 'ejustatk', 'ejustdodge', 'ejustguard', 'nolos', 'eguard'];
const ACTS: Record<Role, ActionKey[]> = {
  mv: ['approach', 'keep', 'strafe', 'retreat', 'hide'],
  at: ['focus', 'lunge', 'jump', 'sub', 'place', 'finish'],
  df: ['dodge', 'guard'],
};

/** その構成で使える行動か（パーツが要る行動は、持っているときだけ試す） */
function can(b: Build, act: ActionKey): boolean {
  const p = stats(D, b).p;
  if (act === 'lunge') return !!p.main.melee;
  if (act === 'place') return !!p.device.act;
  if (act === 'dodge') return !!p.legs.dodgeCd;
  if (act === 'guard') return !!p.defense.guard;
  if (act === 'sub') return !!p.sub.range && !p.sub.noAuto;
  if (act === 'finish') return !!p.sub.perChain;
  return true;
}

interface Variant {
  label: string;
  b: Build;
}
function variants(b: Build): Variant[] {
  const out: Variant[] = [{ label: '今のまま', b }];
  for (const role of ['mv', 'at', 'df'] as Role[]) {
    b.chips[role].forEach((c, k) => {
      const list = b.chips[role].filter((_, x) => x !== k);
      out.push({ label: `外す ${role}:${c.if}→${c.do}`, b: { ...b, chips: { ...b.chips, [role]: list } } });
    });
    if (b.chips[role].length >= 6) continue;
    for (const act of ACTS[role])
      if (can(b, act))
        for (const c of CONDS) {
          const chip: Chip = { if: c, do: act };
          out.push({ label: `足す ${role}:${c}→${act}`, b: { ...b, chips: { ...b.chips, [role]: [chip, ...b.chips[role]] } } });
        }
  }
  return out;
}

/** i 番の NPC を b に替えて、ほかの全員と総当たりした勝率 */
function rate(i: number, b: Build): number {
  let w = 0,
    n = 0;
  for (let j = 0; j < NPCS.length; j++)
    if (j !== i)
      for (const st of Object.keys(D.stages)) {
        const a = sim(D, b, NPCS[j], st, 7919 + i * 31 + j, false);
        const c = sim(D, NPCS[j], b, st, 7919 + j * 31 + i, false);
        w += (a.win === 0 ? 1 : a.win === -1 ? 0.5 : 0) + (c.win === 1 ? 1 : c.win === -1 ? 0.5 : 0);
        n += 2;
      }
  return w / n;
}

if (process.env.TUNE_WORKER) process.on('message', (m: { i: number; b: Build; k: number }) => process.send!({ k: m.k, r: rate(m.i, m.b) }));
else main();

async function main() {
  const names = process.argv.slice(2);
  if (!names.length) throw new Error('NPC 名を渡してください（例: npm run npc:tune -- ツリアゲ）');
  for (const name of names) {
    const i = NPCS.findIndex((x) => x.name === name);
    if (i < 0) throw new Error(`NPC が見つかりません: ${name}`);
    const vs = variants(NPCS[i]);
    const rs = await runAll(i, vs);
    const base = rs[0];
    const top = vs
      .map((v, k) => ({ v, r: rs[k] }))
      .slice(1)
      .sort((a, b) => b.r - a.r)
      .slice(0, 8);
    console.log(`\n${name}（今 ${(base * 100).toFixed(1)}%、${vs.length - 1} 案）`);
    for (const t of top) console.log(`  ${((t.r - base) * 100).toFixed(1).padStart(5)} 点  ${(t.r * 100).toFixed(1)}%  ${t.v.label}`);
  }
}

function runAll(i: number, vs: Variant[]): Promise<number[]> {
  const W = Math.min(Number(process.env.WORKERS ?? availableParallelism()), 16, vs.length);
  const out: number[] = new Array(vs.length);
  let next = 0,
    done = 0;
  return new Promise((res, rej) => {
    for (let x = 0; x < W; x++) {
      const w = fork(SELF, [], { env: { ...process.env, TUNE_WORKER: '1' }, execArgv: process.execArgv });
      const feed = () => (next < vs.length ? w.send({ i, b: vs[next].b, k: next++ }) : w.kill());
      w.on('message', (m: { k: number; r: number }) => {
        out[m.k] = m.r;
        if (++done === vs.length) res(out);
        feed();
      });
      w.on('error', rej);
      feed();
    }
  });
}
