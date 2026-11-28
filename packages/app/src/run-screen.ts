/**
 * 勝ち抜き戦（試作）の画面。中身（相手の並び・3 択の強化）は run.ts。
 * 場面は 4 つ: はじめる前 → つぎの相手（戦う前）→ 勝ったら 3 択の強化 → 終わり（負け／勝ち抜き）
 * 試合そのものは今までの試合の画面（battle.ts）を使う。自分で動かす設定が入なら、移動は自分で動かせる。
 */
import type { Build, Slot, Winner } from '@toybot/types';
import { DEFAULT_BUILD, GAME_DATA, NPCS, PRESETS } from '@toybot/data';
import { chassisOf } from '@toybot/economy';
import { afterBattle, newRun, pickOffer, runFoe, RUN_ROUNDS, sanitizeRun, type Offer, type RunState } from './run';
import { loadRun, loadRunBest, saveRun, saveRunBest } from './store';
import { renderHead } from './nav';
import { portrait } from './menu-panels';
import { specialDesc, specialName } from './special-text';
import {
  chassisName,
  comboName,
  descText,
  frameName,
  getLang,
  npcName,
  partName,
  presetText,
  quirkText,
  stageName,
  t,
  type UiKey,
} from './i18n';

export interface RunHooks {
  /** 自分のマシン（名前と塗りを借りる） */
  mine: () => Build;
  /** 今のランの、次の試合を始める */
  fight: (run: RunState) => void;
  home: () => void;
}

const TOTAL = RUN_ROUNDS.length;
const SLOT_LABEL: Partial<Record<Slot, UiKey>> = { main: 'slotMain', sub: 'slotSub', device: 'slotDevice' };
const ENCH_LABEL = { dmg: 'runEnchDmg', range: 'runEnchRange', cd: 'runEnchCd' } as const;
const $ = (id: string) => document.getElementById(id)!;
function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const button = (cls: string, text: string, on: () => void): HTMLButtonElement => {
  const b = h('button', cls, text) as HTMLButtonElement;
  b.onclick = on;
  return b;
};
const partOf = (slot: Slot, key: string) => partName(key, GAME_DATA.parts[slot][key]?.name ?? key);

/** 今の作戦の呼び名（見本と同じなら見本の名前） */
function tacticsName(b: Build): string {
  const now = JSON.stringify(b.chips);
  if (now === JSON.stringify(DEFAULT_BUILD.chips)) return t('runTacticsBase');
  const p = PRESETS.find((x) => JSON.stringify(NPCS.find((n) => n.name === x.from)?.chips) === now);
  return p ? presetText(p.name, p.d)[0] : t('tacticsSlot');
}

/** 強化の札に出す言葉: [種類, 名前, 説明, 今の物（付け替えのとき）] */
export function offerText(o: Offer, b: Build): [string, string, string, string] {
  const slot = o.slot ? t(SLOT_LABEL[o.slot] ?? 'slotMain') : '';
  if (o.kind === 'special')
    return [t('spTitle'), specialName(o.key), specialDesc(o.key), b.special ? specialName(b.special) : ''];
  if (o.kind === 'tactics') {
    const p = PRESETS.find((x) => x.name === o.key);
    const [name, d] = presetText(o.key, p?.d ?? '');
    return [t('runKindTactics'), name, d, tacticsName(b)];
  }
  if (o.kind === 'quirk') {
    const [name, d] = quirkText(o.key);
    return [`${t('runKindQuirk')} · ${slot}${t('runOnto')}`, name, d, ''];
  }
  if (o.kind === 'ench')
    return [`${t('runKindEnch')} · ${slot}`, t(ENCH_LABEL[o.stat!]), partOf(o.slot!, b[o.slot!]), ''];
  const cur = b[o.slot!];
  return [
    slot,
    partOf(o.slot!, o.key),
    descText(GAME_DATA.parts[o.slot!][o.key]?.d),
    cur === 'none' ? '' : partOf(o.slot!, cur),
  ];
}

export class RunScreen {
  private run: RunState | null = sanitizeRun(loadRun());

  constructor(private hk: RunHooks) {}

  private set(run: RunState | null): void {
    this.run = run;
    saveRun(run);
  }

  /** 新しいランを始める（最初の構成から） */
  private start(): void {
    const me = this.hk.mine();
    this.set(newRun(Math.floor(Math.random() * 1e9), { name: me.name, paint: me.paint }));
    this.render();
  }

  /** 試合の結果を受け取る。返すのは、結果の札の下に出す一言 */
  result(win: Winner): string {
    const run = this.run;
    if (!run) return '';
    const next = afterBattle(run, win);
    this.set(next);
    if (win === -1) return t('runDraw');
    if (next.over) {
      const b = loadRunBest();
      saveRunBest({
        best: Math.max(b.best, next.step),
        clears: b.clears + (next.over === 'clear' ? 1 : 0),
        runs: b.runs + 1,
      });
    }
    return `${t('navRun')} ${next.step} / ${TOTAL}${t('runWins')}`;
  }

  /** パッドで最初に焦点を当てる物・Start で押す物 */
  first(): HTMLElement | null {
    return $('runBody').querySelector<HTMLElement>('.runpick, .primary');
  }

  render(): void {
    renderHead($('runLeft'), 'run', () => this.hk.home());
    const run = this.run;
    const body = $('runBody');
    const scene = !run ? 'intro' : run.over ? 'over' : run.offers ? 'offer' : 'next';
    body.className = `sbody runbody run-${scene}`;
    body.replaceChildren(
      ...(!run ? this.intro() : run.over ? this.over(run) : run.offers ? this.offers(run) : this.next(run)),
    );
  }

  /** 何戦目まで来たか（勝った・今・この後）の点 */
  private ladder(run: RunState): HTMLElement {
    const el = h('div', 'runladder');
    RUN_ROUNDS.forEach((_, i) => {
      const lost = run.over === 'lost' && i === run.step;
      el.append(
        h('i', i < run.step ? 'done' : lost ? 'lost' : i === run.step && !run.over ? 'now' : '', String(i + 1)),
      );
    });
    return el;
  }

  /** 今のマシンの中身（車体・武装・作戦・特殊チップ。癖と強化は札で添える） */
  private buildList(b: Build): HTMLElement {
    const ul = h('ul', 'runlist');
    const row = (label: string, value: string, tags: string[] = []) => {
      const li = h('li');
      li.append(h('span', 'runk', label), h('b', '', value));
      for (const x of tags) li.append(h('span', 'runtag', x));
      ul.append(li);
    };
    const ck = chassisOf(GAME_DATA, b);
    row(
      t('tabChassis'),
      ck ? chassisName(ck, GAME_DATA.chassis[ck].name) : frameName(b.frame, GAME_DATA.frames[b.frame].name),
    );
    for (const s of ['main', 'sub', 'device'] as const) {
      const tags = [
        ...(b.opts?.[s] ?? []).map((q) => quirkText(q)[0]),
        ...(b.ench?.[s] ?? []).flatMap((e) => (e.k === 'stat' ? [t(ENCH_LABEL[e.stat])] : [])),
      ];
      row(t(SLOT_LABEL[s]!), b[s] === 'none' ? t('runNone') : partOf(s, b[s]), tags);
    }
    row(t('tacticsSlot'), tacticsName(b));
    row(t('spTitle'), b.special ? specialName(b.special) : t('runNone'));
    return ul;
  }

  private intro(): HTMLElement[] {
    const card = h('div', 'runcard on-paper');
    const title = h('h2', 'runtitle', t('navRun'));
    title.append(h('span', 'runbadge', t('runBadge')));
    const rules = h('ul', 'runrules');
    for (const k of ['runRule1', 'runRule2', 'runRule3'] as const) rules.append(h('li', '', t(k)));
    card.append(portrait(this.hk.mine(), 0, 'runpic', 240), title, rules);
    const b = loadRunBest();
    if (b.runs) card.append(h('p', 'runbest', `${t('runBest')} ${b.best} / ${TOTAL}${t('runWins')}`));
    card.append(button('primary', t('runStart'), () => this.start()));
    return [card];
  }

  private next(run: RunState): HTMLElement[] {
    const foe = runFoe(run)!;
    const me = h('div', 'runside on-paper');
    me.append(
      h('span', 'runlabel', t('runMe')),
      portrait(run.build, 0, 'runpic', 240),
      h('b', 'runname', run.build.name),
    );
    me.append(this.buildList(run.build));
    const you = h('div', 'runside foe on-paper');
    const st = run.stages[run.step];
    const tip = foe.tip && getLang() !== 'en' ? ` · ${foe.tip}` : '';
    you.append(
      h('span', 'runlabel', `${t('runRoundPre')}${run.step + 1}${t('runRoundPost')} · ${t('runFoe')}`),
      portrait(foe, 1, 'runpic', 240),
      h('b', 'runname', npcName(foe.name)),
      h('span', 'runsub', frameName(foe.frame, GAME_DATA.frames[foe.frame].name) + tip),
      h('span', 'runsub', `${t('vsStage')} ${stageName(st, GAME_DATA.stages[st]?.name ?? st)}`),
    );
    const vs = h('div', 'runvs');
    vs.append(me, h('span', 'mmark', 'VS'), you);
    const bar = h('div', 'runbar');
    bar.append(
      button('ghost', t('runQuit'), () => {
        this.set(null);
        this.render();
      }),
      button('primary', t('runFight'), () => this.hk.fight(run)),
    );
    return [this.ladder(run), vs, bar];
  }

  private offers(run: RunState): HTMLElement[] {
    const q = h('h2', 'runq');
    q.append(h('span', 'runwon', t('runWon')), t('runPick'));
    const row = h('div', 'runpicks');
    run.offers!.forEach((o, i) => {
      const [kind, name, d, from] = offerText(o, run.build);
      const b = button('runpick on-paper', '', () => {
        this.set(pickOffer(run, i));
        this.render();
      });
      b.append(h('span', 'runkind k-' + o.kind, kind));
      if (from) b.append(h('span', 'runfrom', `${from} →`));
      b.append(h('b', '', name), h('span', 'rundesc', d));
      if (o.combo) b.append(h('span', 'runcombo', `${t('runCombo')}: ${comboName(o.combo)}`));
      row.append(b);
    });
    const me = h('div', 'runmine on-paper');
    me.append(h('span', 'runlabel', t('runMe')), this.buildList(run.build));
    return [this.ladder(run), q, row, me];
  }

  private over(run: RunState): HTMLElement[] {
    const card = h('div', `runcard on-paper ${run.over}`);
    card.append(
      h('div', 'runbig', t(run.over === 'clear' ? 'runClear' : 'runLost')),
      h('p', 'runbest', `${run.step} / ${TOTAL}${t('runWins')} · ${t('runBest')} ${loadRunBest().best}`),
      this.ladder(run),
    );
    const picks = h('div', 'runtaken');
    picks.append(h('span', 'runlabel', t('runPicks')));
    if (!run.picks.length) picks.append(h('span', 'runsub', t('runNoPicks')));
    for (const o of run.picks) picks.append(h('span', 'runtag', offerText(o, run.build)[1]));
    const btns = h('div', 'runbar');
    btns.append(
      button('ghost', t('navHome'), () => this.hk.home()),
      button('primary', t('runAgain'), () => this.start()),
    );
    card.append(picks, btns);
    return [card];
  }
}
