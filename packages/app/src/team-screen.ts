/**
 * チーム戦（2 対 2、ADR-196）のチームを組む画面。
 * hisato:「2対2のモードも作ってほしい。」
 * 左に自分のチーム（あなた = 自分で動かせる 1 台、相棒 = 作戦どおりに動く 1 台）、右に相手の 2 台。
 * 自分の 2 台は、自分のマシン（ガレージで作ったマシン）から下の札で選ぶ（ADR-203）。顔ぶれの決め方は team-pick.ts。
 * 出せるマシンが 2 台そろうまでは遊べない（ガレージへの案内だけを出す）。
 * 試合そのものは今までの試合の画面（battle.ts）を使う。
 */
import type { Build, StageKey } from '@toybot/types';
import { GAME_DATA } from '@toybot/data';
import { lineup, pickFoes, pickOwn, sanitizePref, type Lineup, type OwnPick } from './team-pick';
import { loadTeamPref, saveTeamPref } from './store';
import { renderHead } from './nav';
import { portrait } from './menu-panels';
import { partIcon, partKind } from './part-icons';
import { npcName, partName, stageName, t } from './i18n';

/** チーム戦の 1 試合の顔ぶれ（me と mate は自分のマシン） */
export interface TeamMatch {
  me: Build;
  mate: Build;
  foes: [Build, Build];
  stage: StageKey;
}
export interface TeamHooks {
  /** 自分のマシンの一覧（試合に出せるかを添えて）と、今のマシンの番号 */
  own: () => OwnPick[];
  cur: () => number;
  /** 今いるリーグの番号（相手を決める） */
  league: () => number;
  fight: (m: TeamMatch) => void;
  /** 戻る先 */
  home: () => void;
  /** ガレージへ（マシンを足す） */
  garage: () => void;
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
  private pref = sanitizePref(loadTeamPref());
  /** 今出している相手とステージ（「相手を変える」か、試合の後で引き直す） */
  private foes: [Build, Build] | null = null;
  private stage: StageKey = 'open';

  constructor(private hk: TeamHooks) {}

  /** 今の顔ぶれの 2 台（入口の札の絵にも使う）。出せるマシンが 2 台そろっていなければ null */
  pair(): [Build, Build] | null {
    const own = this.hk.own(),
      l = lineup(own, this.hk.cur(), this.pref);
    return l ? [own[l.me].build, own[l.mate].build] : null;
  }

  /** 試合が終わった: 次に画面を出すときは、相手を引き直す */
  played(): void {
    this.foes = null;
  }

  private shuffle(): void {
    const stages = Object.keys(GAME_DATA.stages);
    this.foes = pickFoes(this.hk.league(), Math.random);
    this.stage = stages[Math.floor(Math.random() * stages.length)];
  }

  /** パッドで最初に焦点を当てる物（戦うボタン。遊べないときはガレージへのボタン） */
  first(): HTMLElement | null {
    return $('teamBody').querySelector<HTMLElement>('.primary');
  }

  /** マシン 1 台の札: 絵・役目（あなた／相棒）・名前・主武器。note = 3 行目に添える一言（自分のマシンの狙い方） */
  private card(b: Build, side: 0 | 1, role: string, name: string, note = ''): HTMLElement {
    const c = h('div', 'teamcard');
    const main = mainOf(b);
    c.append(
      portrait(b, side, 'teampic', 200),
      ...(role ? [h('span', 'teamrole', role)] : []),
      h('b', 'teamname', name),
      h('span', 'teamsub', partName(b.main, main?.name ?? b.main)),
      ...(note ? [h('span', 'teamtip', note)] : []),
    );
    return c;
  }

  /** 「あなた」か「相棒」を選ぶ段: 自分のマシンを札で並べる。選んでいる札は押し込んだ色、出せないマシンは押せない */
  private line(slot: 'me' | 'mate', own: OwnPick[], now: Lineup): HTMLElement {
    const row = h('div', `teamline ${slot}`);
    const chips = h('div', 'teamchips');
    own.forEach((o, i) => {
      const on = now[slot] === i;
      const c = h('button', 'teamchip' + (on ? ' on' : '')) as HTMLButtonElement;
      const main = mainOf(o.build);
      const ic = h('i');
      if (main) ic.innerHTML = partIcon(partKind('main', main), 18);
      c.append(ic, h('span', '', o.build.name));
      c.setAttribute('aria-pressed', String(on));
      c.disabled = !o.ok;
      if (!o.ok) c.title = t('teamCant');
      c.onclick = () => {
        saveTeamPref((this.pref = pickOwn(own, now, slot, i)));
        this.render();
        $('teamBody').querySelector<HTMLElement>(`.teamline.${slot} .teamchip.on`)?.focus({ preventScroll: true });
      };
      chips.append(c);
    });
    row.append(h('span', 'teamwho', t(slot === 'me' ? 'teamYou' : 'teamMate')), chips);
    return row;
  }

  /** 出せるマシンが 2 台そろっていないとき: 遊べない理由と、ガレージへのボタンだけを出す */
  private locked(): HTMLElement {
    const box = h('div', 'teamlock');
    const go = h('button', 'primary', t('teamToGarage')) as HTMLButtonElement;
    go.onclick = () => this.hk.garage();
    box.append(h('b', '', t('teamNeed')), h('p', '', t('teamNeedHow')), go);
    return box;
  }

  render(): void {
    renderHead($('teamLeft'), 'team', () => this.hk.home());
    const own = this.hk.own(),
      now = lineup(own, this.hk.cur(), this.pref);
    if (!now) return $('teamBody').replaceChildren(this.locked());
    const me = own[now.me].build,
      mate = own[now.mate].build;
    if (!this.foes) this.shuffle();
    const foes = this.foes!;
    // 自分のマシンの狙い方（狙いの札、ADR-201）: 札が無ければ近い敵。決めるのはガレージの作戦タブ
    const aim = (b: Build) =>
      b.aims?.length ? t('teamAimSet').replace('{0}', String(b.aims.length)) : t('teamAimNone');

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
        this.card(me, 0, t('teamYou'), me.name, aim(me)),
        this.card(mate, 0, t('teamMate'), mate.name, aim(mate)),
      ]),
      h('span', 'mmark', 'VS'),
      side(
        'foe',
        t('teamFoes'),
        foes.map((f) => this.card(f, 1, '', npcName(f.name))),
      ),
    );

    // 自分の 2 台を選ぶ札（主武器の絵と名前）
    const pick = h('div', 'teampick');
    const head = h('div', 'teamhead');
    head.append(h('b', '', t('teamPick')), h('span', '', t('teamPickNote')));
    pick.append(head, this.line('me', own, now), this.line('mate', own, now));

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
    go.onclick = () => this.hk.fight({ me, mate, foes, stage: this.stage });
    const st = this.stage;
    act.append(h('span', 'teamstage', `${t('vsStage')} ${stageName(st, GAME_DATA.stages[st]?.name ?? st)}`), again, go);
    const foot = h('div', 'teamfoot');
    foot.append(rules, act);
    const body = h('div', 'teambody');
    body.append(vs, pick, foot, h('p', 'teamnote', t('teamNote')));
    $('teamBody').replaceChildren(body);
  }
}
