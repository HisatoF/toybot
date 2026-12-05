/**
 * チーム戦（2 対 2、ADR-196）のチームを組む画面。
 * hisato:「2対2のモードも作ってほしい。」
 * 左に自分のチーム（自分のマシンと相棒）、右に相手の 2 台。相棒は下の札から選ぶ。顔ぶれの決め方は team-pick.ts。
 * 試合そのものは今までの試合の画面（battle.ts）を使う。自分で動かす設定が入なら、自分のマシンの移動は動かせる。
 */
import type { Build, StageKey } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { mateCandidates, mateOf, pickFoes } from './team-pick';
import { loadTeamMate, saveTeamMate } from './store';
import { renderHead } from './nav';
import { portrait } from './menu-panels';
import { partIcon, partKind } from './part-icons';
import { frameName, getLang, npcName, partName, stageName, t } from './i18n';

/** チーム戦の 1 試合の顔ぶれ */
export interface TeamMatch {
  mate: Build;
  foes: [Build, Build];
  stage: StageKey;
}
export interface TeamHooks {
  mine: () => Build;
  /** 今いるリーグの番号（相棒の候補と相手を決める） */
  league: () => number;
  fight: (m: TeamMatch) => void;
  home: () => void;
}

const $ = (id: string) => document.getElementById(id)!;
function h(tag: string, cls = '', text = ''): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  return e;
}
const mainOf = (b: Build) => GAME_DATA.parts.main[b.main];

export class TeamScreen {
  private mateName = loadTeamMate();
  /** 今出している相手とステージ（「相手を変える」か、試合の後で引き直す） */
  private foes: [Build, Build] | null = null;
  private stage: StageKey = 'open';

  constructor(private hk: TeamHooks) {}

  /** 今の相棒（ホームの札の絵にも使う） */
  mate(): Build {
    return mateOf(this.hk.league(), this.mateName);
  }

  /** 試合が終わった: 次に画面を出すときは、相手を引き直す */
  played(): void {
    this.foes = null;
  }

  private shuffle(): void {
    const stages = Object.keys(GAME_DATA.stages);
    this.foes = pickFoes(this.hk.league(), this.mate().name, Math.random);
    this.stage = stages[Math.floor(Math.random() * stages.length)];
  }

  /** パッドで最初に焦点を当てる物（戦うボタン） */
  first(): HTMLElement | null {
    return $('teamBody').querySelector<HTMLElement>('.primary');
  }

  /** マシン 1 台の札: 絵・役目（あなた／相棒）・名前・大きさと主武器。note = 3 行目に添える一言（自分の狙い方） */
  private card(b: Build, side: 0 | 1, role: string, name: string, note = ''): HTMLElement {
    const c = h('div', 'teamcard');
    const main = mainOf(b);
    // 相手は、型の一言（どう戦ってくるか。日本語のデータだけ）
    const tip = note || (side === 1 && b.tip && getLang() !== 'en' ? b.tip : '');
    c.append(
      portrait(b, side, 'teampic', 200),
      ...(role ? [h('span', 'teamrole', role)] : []),
      h('b', 'teamname', name),
      h(
        'span',
        'teamsub',
        `${frameName(b.frame, GAME_DATA.frames[b.frame].name)} · ${partName(b.main, main?.name ?? b.main)}`,
      ),
      ...(tip ? [h('span', 'teamtip', tip)] : []),
    );
    return c;
  }

  render(): void {
    renderHead($('teamLeft'), 'team', () => this.hk.home());
    const me = this.hk.mine(),
      mate = this.mate();
    // 相棒を相手と同じマシンに替えたら、相手を引き直す
    if (!this.foes || this.foes.some((f) => f.name === mate.name)) this.shuffle();
    const foes = this.foes!;

    const side = (cls: string, label: string, cards: HTMLElement[]) => {
      const s = h('div', `teamside ${cls}`);
      const row = h('div', 'teamrow');
      row.append(...cards);
      s.append(h('span', 'teamlabel', label), row);
      return s;
    };
    const vs = h('div', 'teamvs');
    vs.append(
      side('mine', t('teamMine'), [
        // 自分の狙い方（狙いの札、ADR-201）: 札が無ければ近い敵。決めるのはガレージの作戦タブ
        this.card(
          me,
          0,
          t('teamYou'),
          me.name,
          me.aims?.length ? t('teamAimSet').replace('{0}', String(me.aims.length)) : t('teamAimNone'),
        ),
        this.card(mate, 0, t('teamMate'), npcName(mate.name)),
      ]),
      h('span', 'mmark', 'VS'),
      side(
        'foe',
        t('teamFoes'),
        foes.map((f) => this.card(f, 1, '', npcName(f.name))),
      ),
    );

    // 相棒を選ぶ札（主武器の絵と名前）。選んでいる札は押し込んだ色
    const pick = h('div', 'teampick');
    const chips = h('div', 'teamchips');
    for (const b of mateCandidates(this.hk.league())) {
      const on = b.name === mate.name;
      const c = h('button', 'teamchip' + (on ? ' on' : '')) as HTMLButtonElement;
      const main = mainOf(b);
      const ic = h('i');
      if (main) ic.innerHTML = partIcon(partKind('main', main), 18);
      c.append(ic, h('span', '', npcName(b.name)), h('small', '', b.frame));
      c.setAttribute('aria-pressed', String(on));
      c.onclick = () => {
        saveTeamMate((this.mateName = b.name));
        this.render();
        $('teamBody').querySelector<HTMLElement>('.teamchip.on')?.focus({ preventScroll: true });
      };
      chips.append(c);
    }
    const head = h('div', 'teamhead');
    head.append(h('b', '', t('teamPick')), h('span', '', t('teamPickNote')));
    pick.append(head, chips);

    const rules = h('ul', 'teamrules');
    for (const k of ['teamRule1', 'teamRule2', 'teamRule3', 'teamRule4', 'teamRule5'] as const)
      rules.append(h('li', '', t(k)));
    const act = h('div', 'teamact');
    const again = h('button', 'secondary', t('teamShuffle')) as HTMLButtonElement;
    again.onclick = () => {
      this.shuffle();
      this.render();
    };
    const go = h('button', 'primary', t('teamFight')) as HTMLButtonElement;
    go.onclick = () => this.hk.fight({ mate, foes, stage: this.stage });
    const st = this.stage;
    act.append(h('span', 'teamstage', `${t('vsStage')} ${stageName(st, GAME_DATA.stages[st]?.name ?? st)}`), again, go);
    const foot = h('div', 'teamfoot');
    foot.append(rules, act);
    const body = h('div', 'teambody');
    body.append(vs, pick, foot, h('p', 'teamnote', t('teamNote')));
    $('teamBody').replaceChildren(body);
  }
}
