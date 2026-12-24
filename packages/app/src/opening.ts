/**
 * 始まりの画面（ADR-306）。初めて遊ぶ 1 回だけ、題名の次に出す。
 * 机の上 → パーツを付ける → ぜんまいを巻く → 作戦を 1 つ渡す → そのまま初戦、まで。進み方は opening-flow.ts、絵は render の OpeningView。
 *
 * 試合の画面（#battleScr）に重ねて出し、同じ canvas のまま初戦の再生へ入る（画面が切り替わらない）。
 * 操作は「押す」だけ: マウス・タッチはどこでも、キーは Space / Enter、パッドは A。
 * パーツだけは、つかんで車体へ運べる（ガレージと同じ手つき）。押すだけでも付く。Esc・パッドの B・右上で飛ばす。
 */
import { GAME_DATA } from '@toybot/data';
import { OPENING_MOOD, OPENING_NOTCHES, OpeningView, type BattleView, type OpeningPiece } from '@toybot/render';
import type { Build, StageKey } from '@toybot/types';
import { ambienceFor } from './audio/ambience';
import { sound } from './audio/player';
import type { MusicKey } from './audio/sounds';
import { $, h } from './dom';
import { partName, presetText, t } from './i18n';
import { planArt, windRing } from './opening-art';
import { OpeningFlow, PLAN_PRESET, type OpeningCue, type Plan } from './opening-flow';

export interface OpeningHooks {
  view: BattleView;
  /** 自分のマシン・初戦の相手・ステージ・曲 */
  scene: () => { me: Build; foe: Build; stage: StageKey; music: MusicKey };
  /** 作戦を渡し、相手も場に着いた。初戦を始める（始めた試合の画面が handOver を呼んで、机とカメラを引き継ぐ） */
  fight: (plan: Plan, handOver: () => void) => void;
  /** 飛ばした */
  skip: () => void;
}

/** 札が出てから選べるまで（ぜんまいを連打した手が、そのまま札を押さないように） */
const GUARD_MS = 500;
/** パーツに触れたことにする広さ（px）と、つかんだまま動かしたことにする距離 */
const REACH = 84;
const DRAG = 8;
/** 続けて押しても音が重ならないようにした、きっかけごとの音 [鍵, 左右, 大きさ, 速さ] */
const CUE_SOUND: Partial<Record<OpeningCue, Parameters<typeof sound.play>[]>> = {
  lamp: [['swap', -0.3, 0.8, 1.5]],
  shake: [['wheels', -0.1, 1.2, 0.8]],
  lid: [['boing', 0, 0.8, 0.85]],
  walls: [['land', 0, 0.6, 1.25]],
  fit: [['tap', 0, 1, 1.2]],
  snap: [['swap', 0, 1.1, 1.15]],
  wake: [['charge', 0, 1.3, 1.25]],
  hop: [['boing', 0, 0.7, 1.35]],
  land: [['land', 0, 0.5, 1.5]],
  given: [['swap', 0, 1, 1]],
  drive: [['charge', -0.2, 1, 0.9]],
  jump: [['boing', -0.4, 0.7, 1.1]],
  arrive: [['land', -0.3, 0.6, 1.3]],
  foeRun: [['charge', 0.6, 1, 0.8]],
  foeJump: [['boing', 0.5, 0.8, 0.9]],
  foeLand: [
    ['land', 0.2, 1, 1],
    ['cheer', 0, 1, 1],
  ],
};

/** 初戦の結果に添える一言: 選んだ作戦が勝ち負けにつながったと返す */
export const firstNote = (plan: Plan, won: boolean): string =>
  t(won ? 'opWon' : 'opLost').replace('{0}', presetText(PLAN_PRESET[plan], '')[0]);

export class OpeningScreen {
  private flow = new OpeningFlow(0);
  private view3d: OpeningView | null = null;
  private readonly root = $('opening');
  private readonly line = h('p', 'opline');
  private readonly ring = h('div', 'opring');
  private readonly tags = h('div', 'optags');
  private readonly plans = h('div', 'opplans');
  private readonly skipBtn = h('button', 'opskip ghost');
  private shownLine = -1;
  private planAt = 0;
  /** つかんでいるパーツ。from は押した所、moved は運び始めたか */
  private held: { i: number; key: OpeningPiece; from: [number, number]; moved: boolean } | null = null;
  /** 題名で A を押したまま入ってくるので、一度離すまでは押したことにしない */
  private padHeld = true;

  constructor(private readonly hooks: OpeningHooks) {
    this.line.setAttribute('aria-live', 'polite');
    this.ring.innerHTML = windRing();
    this.ring.append(h('span', 'oplabel'));
    this.skipBtn.type = 'button';
    this.skipBtn.onclick = () => this.skip();
    const foot = h('div', 'opfoot');
    foot.append(this.line, this.plans);
    this.root.append(this.tags, this.ring, foot, this.skipBtn);
    this.root.addEventListener('pointerdown', (e) => {
      if ((e.target as Element).closest('button')) return;
      e.preventDefault();
      if (this.flow.phase === 'build') this.grab(...this.local(e));
      else this.press(true);
    });
    this.root.addEventListener('pointermove', (e) => this.move(...this.local(e)));
    window.addEventListener('pointerup', (e) => (this.release(...this.local(e)), this.press(false)));
    for (const end of ['pointercancel', 'blur'] as const)
      window.addEventListener(end, () => (this.letGo(), this.press(false)));
    window.addEventListener('keyup', (e) => {
      if (e.code === 'Space' || e.code === 'Enter') this.press(false);
    });
  }

  /** 場面を出している間 true（試合の画面の操作と描画は、その間こちらが受ける） */
  get on(): boolean {
    return !!this.view3d;
  }

  /** 試合の画面を出した後に呼ぶ（canvas の大きさが決まっている） */
  start(): void {
    const { me, foe, stage } = this.hooks.scene();
    const r = (b: Build) => GAME_DATA.frames[b.frame].r;
    this.view3d = new OpeningView(this.hooks.view, me, foe, [r(me), r(foe)], GAME_DATA.stages[stage], stage);
    this.flow = new OpeningFlow(this.view3d.pieces.length);
    this.held = null;
    this.padHeld = true;
    this.shownLine = -1;
    this.root.hidden = false;
    this.root.className = '';
    $('battleScr').classList.add('opening');
    this.labels();
    sound.music(null);
    sound.ambience(ambienceFor(stage, OPENING_MOOD));
  }

  labels(): void {
    this.skipBtn.textContent = t('opSkip');
    this.ring.querySelector('.oplabel')!.textContent = t('opWind');
    this.plans.replaceChildren(...(['near', 'far'] as const).map((p) => this.card(p)));
    this.tags.replaceChildren(...this.nameTags());
    this.shownLine = -1;
  }

  /** パーツの名札（ガレージの差し込み口と同じ呼び名）と、最初の 1 つに添える「車体へ」の点線 */
  private nameTags(): Element[] {
    const { me } = this.hooks.scene();
    const text: Record<OpeningPiece, [string, string]> = {
      main: [t('slotMain'), partName(me.main, GAME_DATA.parts.main[me.main]?.name ?? me.main)],
      sub: [t('slotSub'), partName(me.sub, GAME_DATA.parts.sub[me.sub]?.name ?? me.sub)],
      tail: ['', t('opWing')],
      key: ['', t('opKey')],
    };
    const tags = (this.view3d?.pieces ?? []).map((k) => {
      const tag = h('div', 'optag');
      if (text[k][0]) h('small', '', text[k][0], tag);
      h('b', '', text[k][1], tag);
      return tag;
    });
    const guide = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    guide.setAttribute('class', 'opguide');
    guide.setAttribute('aria-hidden', 'true');
    guide.innerHTML = '<path class="dots"/><path class="tip" d="M-17-14 0 0-17 14"/>';
    return [guide, h('div', 'optag ophint', t('opFit')), ...tags];
  }

  /** ポインターの場所を canvas の px に直す（画面全体の縮小 fit-zoom の分を戻す） */
  private local(e: PointerEvent): [number, number] {
    const c = this.hooks.view.renderer.domElement,
      r = c.getBoundingClientRect();
    return [((e.clientX - r.left) * c.clientWidth) / r.width, ((e.clientY - r.top) * c.clientHeight) / r.height];
  }

  /** (x, y) の近くにある、まだ付けていないパーツ */
  private near(x: number, y: number): number | null {
    let best: number | null = null,
      far = REACH;
    for (const i of this.flow.loose) {
      const p = this.view3d!.pieceSpot(this.view3d!.pieces[i]);
      const d = Math.hypot(p.x - x, p.y - y);
      if (d < far) [best, far] = [i, d];
    }
    return best;
  }

  private grab(x: number, y: number): void {
    const i = this.near(x, y);
    if (i === null) return;
    this.held = { i, key: this.view3d!.pieces[i], from: [x, y], moved: false };
    sound.play('tap');
  }

  private move(x: number, y: number): void {
    if (!this.on || this.flow.phase !== 'build') return;
    const g = this.held;
    this.root.classList.toggle('reach', !g && this.near(x, y) !== null);
    this.root.classList.toggle('holding', !!g);
    if (!g) return;
    g.moved ||= Math.hypot(x - g.from[0], y - g.from[1]) > DRAG;
    if (g.moved) this.view3d!.carry(g.key, x, y);
  }

  /** 離した: 車体の上か、動かさずに押しただけなら付ける。ほかの所なら台紙へ戻る */
  private release(x: number, y: number): void {
    const g = this.held;
    if (!g || !this.on) return;
    const body = this.view3d!.bodySpot();
    if (!g.moved || Math.hypot(body.x - x, body.y - y) < body.r) this.flow.fit(g.i);
    this.letGo();
  }

  private letGo(): void {
    this.held = null;
    this.root.classList.remove('holding', 'reach');
    this.view3d?.carry(null);
  }

  /** 作戦の札。触れている間は、奥の自分のマシンが前のめり・引き気味になる */
  private card(plan: Plan): HTMLElement {
    const b = h('button', `opplan ${plan}`);
    b.type = 'button';
    b.innerHTML = planArt(plan);
    h('b', '', t(plan === 'near' ? 'opNear' : 'opFar'), b);
    h('small', '', t('opPlan').replace('{0}', presetText(PLAN_PRESET[plan], '')[0]), b);
    const look = () => this.flow.consider(plan),
      away = () => this.flow.consider(null);
    b.addEventListener('pointerenter', look);
    b.addEventListener('focus', look);
    b.addEventListener('pointerleave', away);
    b.addEventListener('blur', away);
    b.onclick = () => {
      if (this.flow.phase !== 'plan' || performance.now() - this.planAt < GUARD_MS) return;
      b.classList.add('given');
      this.flow.choose(plan);
    };
    return b;
  }

  /** パッドで最初に焦点を当てる札（選ぶ所でなければ null） */
  first(): HTMLElement | null {
    return this.flow.phase === 'plan' ? this.plans.querySelector('button') : null;
  }

  private press(down: boolean): void {
    if (this.on) this.flow.press(down);
  }

  key(e: KeyboardEvent): void {
    if (e.code === 'Escape') return this.skip();
    const go = e.code === 'Space' || e.code === 'Enter';
    const cards = [...this.plans.querySelectorAll<HTMLElement>('button')];
    if (this.flow.phase !== 'plan') {
      if (go) {
        e.preventDefault();
        this.press(true);
      }
    } else if (e.code === 'ArrowLeft' || e.code === 'ArrowRight') cards[e.code === 'ArrowLeft' ? 0 : 1].focus();
    else if (go && !this.root.contains(document.activeElement)) {
      e.preventDefault();
      cards[0].focus();
    }
  }

  private skip(): void {
    if (!this.on) return;
    this.close();
    this.root.hidden = true;
    this.hooks.skip();
  }

  /** 場面を片付ける。文字の重ねは、飛ばしたときはすぐ、初戦へ入るときは溶けるように消す */
  private close(): void {
    this.view3d?.dispose();
    this.view3d = null;
    $('battleScr').classList.remove('opening');
  }

  /** 相手が場に着いた。試合を始めて、机とカメラを渡す */
  private handOver(): void {
    const scene = this.view3d!;
    this.hooks.fight(this.flow.plan!, () => scene.handOver());
    this.close();
    // 同じ画面のまま続けるので、画面の切り替わりの動きは付けない
    $('battleScr').classList.remove('enter');
    this.root.className = 'leave';
    this.root.addEventListener('animationend', () => (this.root.hidden = !this.on), { once: true });
  }

  tick(dt: number, padA: boolean): void {
    if (padA !== this.padHeld) this.press((this.padHeld = padA));
    for (const cue of this.flow.step(dt)) {
      if (cue === 'done') return this.handOver();
      if (cue === 'plan') this.planAt = performance.now();
      if (cue === 'foeRun') sound.music(this.hooks.scene().music);
      if (cue === 'notch') {
        // 巻くほど高く、固くなる
        const k = this.flow.notches / OPENING_NOTCHES;
        sound.play('wheels', 0, 1.5 + k * 0.6, 0.85 + k * 0.55);
      }
      for (const s of CUE_SOUND[cue] ?? []) sound.play(...s);
    }
    this.view3d!.draw(this.flow.pose(), dt);
    this.overlay();
  }

  /** 名札をパーツの下に置き、まだ 1 つも付けていない間は、次のパーツから車体への点線を引く */
  private placeTags(): void {
    const view = this.view3d!,
      { loose } = this.flow;
    const [guide, hint, ...tags] = [...this.tags.children] as [SVGElement, ...HTMLElement[]];
    tags.forEach((tag, i) => {
      tag.classList.toggle('on', loose.includes(i) && this.held?.i !== i);
      const { x, y, r } = view.pieceSpot(view.pieces[i]);
      tag.style.translate = `calc(${x.toFixed(1)}px - 50%) ${(y + r).toFixed(1)}px`;
    });
    const show = loose.length === tags.length && !this.held?.moved;
    guide.classList.toggle('on', show);
    hint.classList.toggle('on', show);
    if (!show) return;
    const a = view.pieceSpot(view.pieces[0]),
      b = view.bodySpot();
    // 主武器から車体のまん中へ、左へふくらむ弧。頭は車体の上に乗せる
    const [ax, ay] = [a.x - a.r * 0.9, a.y - a.r * 0.5],
      [ex, ey] = [b.x - b.r * 0.12, b.y - b.r * 0.1],
      [cx, cy] = [Math.min(ax, ex) - b.r * 0.42, (ay + ey) / 2];
    const turn = (Math.atan2(ey - cy, ex - cx) * 180) / Math.PI;
    guide.querySelector('.dots')!.setAttribute('d', `M${ax} ${ay}Q${cx} ${cy} ${ex} ${ey}`);
    guide.querySelector('.tip')!.setAttribute('transform', `translate(${ex} ${ey}) rotate(${turn})`);
    hint.style.translate = `calc(${(Math.min(ax, cx) - 6).toFixed(1)}px - 100%) calc(${cy.toFixed(1)}px - 50%)`;
  }

  /** 重ねの文字・輪・札を、今の進みに合わせる */
  private overlay(): void {
    const { phase, line, notches } = this.flow;
    if (line !== this.shownLine) {
      this.shownLine = line;
      this.line.classList.toggle('on', line > 0);
      if (line) this.line.textContent = t((['opLine1', 'opLine2', 'opLine3', 'opLine4', 'opLine5'] as const)[line - 1]);
    }
    if (this.root.dataset.phase !== phase) this.root.dataset.phase = phase;
    this.plans.inert = phase !== 'plan';
    if (phase === 'build') this.placeTags();
    if (phase !== 'wind') return;
    const { x, y, r } = this.view3d!.keySpot();
    const size = Math.max(130, r * 2.7);
    this.ring.style.cssText = `width:${size}px;height:${size}px;translate:${x - size / 2}px ${y - size / 2}px`;
    this.ring.querySelectorAll('.opn').forEach((n, i) => n.classList.toggle('on', i < notches));
  }
}
