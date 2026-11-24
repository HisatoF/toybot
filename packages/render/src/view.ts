/**
 * 対戦の再生。記録（フレームと出来事）だけを見て描く。勝敗の計算はしない。
 * エンジンは 30 フレーム/秒で記録するので、描画は間を補って 60fps でなめらかに見せる。
 */
import * as THREE from 'three';
import type { BattleEvent, Build, FrameRecord, Stage, Winner } from '@toybot/types';
import { readMachine, type MachineSnapshot } from '@toybot/record';
import { ROOM, buildArena, buildLights } from './arena';
import { Effects, sparkColor } from './fx';
import { GLOW, SIDE, setupRenderer, yaw } from './look';
import { Props } from './props';
import { buildVehicle, lightUp, type VehicleRig } from './vehicle';

/** 再生に渡すもの */
export interface Match {
  builds: [Build, Build];
  /** 2台の体の半径（データの frames[大きさ].r） */
  radii: [number, number];
  stage: Stage;
  /** ステージの種類（見た目の切り替えに使う。open=プレイマット、blocks=庭） */
  stageKey?: string;
  frames: FrameRecord[];
  events: BattleEvent[];
  win: Winner;
}

export interface ViewOptions {
  /** 画面の細かさ。Deck では 1 を使う */
  pixelRatio?: number;
  shadows?: boolean;
}

/** 記録のフレームの速さ（エンジンの 1 フレーム = 1/30 秒） */
export const FPS = 30;

/** 描画が読む出来事の項目（エンジンの出来事の形） */
type Ev = BattleEvent & {
  fire?: boolean;
  hit?: boolean;
  beam?: boolean;
  boom?: boolean;
  sx: number;
  sy: number;
  ex: number;
  ey: number;
  tx: number;
  ty: number;
  rad: number;
  dmg?: number;
  g?: boolean;
  kind?: string;
  read?: boolean;
  launch?: boolean;
  finish?: boolean;
};

/** 位置の変化から向きをなめらかに出す（後退は向きを変えずにバック） */
function headings(F: FrameRecord[], key: 'a' | 'b', init: number): number[] {
  const out = new Array<number>(F.length);
  let h = init;
  for (let i = 0; i < F.length; i++) {
    const a = F[i][key] as number[],
      b = F[Math.max(0, i - 3)][key] as number[];
    const dx = a[0] - b[0],
      dy = a[1] - b[1];
    if (Math.hypot(dx, dy) > 1.5) {
      let d = Math.atan2(dy, dx) - h;
      while (d > Math.PI) d -= 2 * Math.PI;
      while (d < -Math.PI) d += 2 * Math.PI;
      if (Math.abs(d) <= 2.4) h += d * 0.25;
    }
    out[i] = h;
  }
  return out;
}
function rolls(F: FrameRecord[], key: 'a' | 'b'): number[] {
  const out = new Array<number>(F.length);
  let r = 0;
  for (let i = 0; i < F.length; i++) {
    if (i) {
      const a = F[i][key] as number[],
        b = F[i - 1][key] as number[];
      r += Math.hypot(a[0] - b[0], a[1] - b[1]);
    }
    out[i] = r;
  }
  return out;
}
const lerpAngle = (a: number, b: number, t: number) => {
  let d = b - a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return a + d * t;
};

export class BattleView {
  readonly renderer: THREE.WebGLRenderer;
  readonly scene = new THREE.Scene();
  readonly camera = new THREE.PerspectiveCamera(38, 16 / 9, 10, 3000);
  private world = new THREE.Group();
  private props = new Props();
  private fx = new Effects();
  /** 画面の揺れ（0〜1）。大きな命中・爆発・KO で揺らす */
  private shake = 0;
  private rigs: VehicleRig[] = [];
  private match: Match | null = null;
  private head: number[][] = [];
  private roll: number[][] = [];
  private evAt: Ev[][] = [];
  private tmp = new THREE.Vector3();
  /** 中継のカメラ: 2台の真ん中を見て、離れるほど引く。急に動かないようになめらかに追う */
  private camLook = new THREE.Vector3(0, 0, 40);
  private camDist = 1;
  private camSnap = true;
  private fit = 1;

  constructor(canvas: HTMLCanvasElement, opts: ViewOptions = {}) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(opts.pixelRatio ?? 1);
    this.renderer.shadowMap.enabled = opts.shadows ?? true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    setupRenderer(this.renderer, this.scene);
    this.scene.background = new THREE.Color(ROOM);
    this.scene.fog = new THREE.Fog(ROOM, 900, 2200);
    this.scene.add(buildLights());
    this.scene.add(this.world);
    this.resize(16, 9);
  }

  load(match: Match): void {
    this.match = match;
    this.world.clear();
    this.world.add(buildArena(match.stage, match.stageKey));
    this.props = new Props();
    this.world.add(this.props.group);
    this.fx = new Effects();
    this.world.add(this.fx.group);
    this.rigs = match.builds.map((b, k) => {
      const rig = buildVehicle(b, match.radii[k], SIDE[k]);
      this.world.add(rig.root);
      return rig;
    });
    const F = match.frames;
    const a0 = F[0].a as number[],
      b0 = F[0].b as number[];
    const toB = Math.atan2(b0[1] - a0[1], b0[0] - a0[0]);
    this.head = [headings(F, 'a', toB), headings(F, 'b', toB + Math.PI)];
    this.roll = [rolls(F, 'a'), rolls(F, 'b')];
    this.camSnap = true;
    this.evAt = F.map(() => []);
    for (const e of match.events as Ev[]) if (e.f >= 0 && e.f < F.length) this.evAt[e.f].push(e);
  }

  get frameCount(): number {
    return this.match?.frames.length ?? 0;
  }

  resize(width: number, height: number): void {
    this.renderer.setSize(width, height, false);
    this.camera.aspect = width / height;
    // 縦長の画面でも場が収まるように引く
    this.fit = Math.max(1, 1.45 / this.camera.aspect);
    this.camSnap = true;
    this.camera.updateProjectionMatrix();
  }

  /** 場の座標（x, y）と高さを、canvas の CSS ピクセルに移す（名前・数字の重ね表示に使う） */
  project(x: number, y: number, h = 0): { x: number; y: number } {
    const v = this.tmp.set(x - 300, h, y - 300).project(this.camera);
    const el = this.renderer.domElement;
    return { x: ((v.x + 1) / 2) * el.clientWidth, y: ((1 - v.y) / 2) * el.clientHeight };
  }

  /** i までの最近の出来事を、古さ（0〜1）つきで返す */
  private recent(i: number, span: number, fn: (e: Ev, age: number) => void): void {
    for (let f = Math.max(0, i - span + 1); f <= i; f++) for (const e of this.evAt[f] ?? []) fn(e, (i - f) / span);
  }

  /**
   * pos フレーム目を描く（小数可）。post は試合後の経過秒（勝ち負けの動き）。
   * intro は試合前の寄りの残り（1 で始まり 0 で通常の中継カメラ）。
   */
  draw(pos: number, post = 0, intro = 0): void {
    const m = this.match;
    if (!m) {
      this.renderer.render(this.scene, this.camera);
      return;
    }
    const F = m.frames;
    const last = F.length - 1;
    pos = Math.min(Math.max(0, pos), last);
    const i = Math.floor(pos),
      j = Math.min(last, i + 1),
      u = pos - i;
    const t = pos / FPS + post;
    const snaps: MachineSnapshot[] = [readMachine(F[i].a as unknown[]), readMachine(F[i].b as unknown[])];
    const nexts: MachineSnapshot[] = [readMachine(F[j].a as unknown[]), readMachine(F[j].b as unknown[])];

    for (let k = 0; k < 2; k++) {
      const rig = this.rigs[k],
        s = snaps[k],
        n = nexts[k],
        o = snaps[1 - k],
        R = rig.R;
      const x = s.x + (n.x - s.x) * u,
        y = s.y + (n.y - s.y) * u;
      const hgt = s.height + (n.height - s.height) * u;
      rig.root.position.set(x - 300, 0, y - 300);
      let head = lerpAngle(this.head[k][i], this.head[k][j], u);
      const speed = Math.hypot(n.x - s.x, n.y - s.y) * FPS;
      // 試合後: 勝った方は回って跳ね、負けた方は傾いて止まる
      const won = post > 0 && m.win === k,
        lost = post > 0 && m.win === 1 - k;
      let bounce = speed > 5 ? Math.abs(Math.sin(t * 28)) * 0.6 : Math.sin(t * 4) * 0.3 + 0.3;
      if (won) {
        head += Math.min(1, post / 1.2) * Math.PI * 2;
        bounce += Math.abs(Math.sin(post * 6)) * R * 0.5;
      }
      rig.body.position.y = hgt * R * 3 + bounce;
      rig.body.rotation.set(lost ? Math.min(0.35, post * 0.4) : 0, yaw(head), 0);
      // 突進は前に傾け、回避は横に傾ける
      if (s.lunging) rig.body.rotation.z = -0.18;
      else if (s.dodging) rig.body.rotation.x = 0.3 * Math.sin(t * 20);
      else rig.body.rotation.z = 0;
      const rollV = this.roll[k][i] + (this.roll[k][j] - this.roll[k][i]) * u;
      for (const w of rig.wheels) w.rotation.y = -rollV / (R * 0.3);
      // 砲塔は相手を向く（照準レーザー中は狙い先）
      const ax = s.aim ? s.aim[0] : o.x,
        ay = s.aim ? s.aim[1] : o.y;
      rig.turret.rotation.y = yaw(Math.atan2(ay - y, ax - x)) - yaw(head);
      // 撃った反動・被弾の光り
      let recoil = 0,
        flash = 0;
      this.recent(i, 6, (e, age) => {
        if (e.from === k && e.fire) recoil = Math.max(recoil, 1 - age);
        if (e.hit && e.from === 1 - k) flash = Math.max(flash, 1 - age);
      });
      rig.barrel.position.x = -recoil * R * 0.3;
      const wind = s.windingUp ? 0.55 + 0.45 * Math.sin(t * 30) : 0;
      lightUp(rig, flash, wind);
      if (rig.guardPart) {
        const g = s.guard ? 1 : 0;
        rig.guardPart.position.set(R * (0.1 + 1.1 * g), rig.guardPart.position.y, R * 0.85 * (1 - g));
        rig.guardPart.rotation.y = g ? 0 : Math.PI / 2;
        rig.guardPart.scale.setScalar(g ? 1 : 0.6);
      }
      (rig.ring.material as THREE.MeshBasicMaterial).opacity = s.dodging ? 0.35 : 0.9;
      rig.ring.position.y = 0.6;
    }

    // 小物
    const f = F[i];
    const P = this.props;
    P.beginFrame();
    for (const q of f.pr) P.shot(q as unknown[]);
    for (const q of f.m) P.mine(q as unknown[]);
    for (const q of f.tu) {
      const tu = q as number[];
      const tgt = tu[2] === 0 ? snaps[1] : snaps[0];
      P.turret(tu, Math.atan2(tgt.y - tu[1], tgt.x - tu[0]));
    }
    for (const q of f.bo) P.bomb(q as unknown[]);
    for (const q of f.cf) P.chaff(q as unknown[], i);
    for (const q of f.mg) P.magnet(q as unknown[], i);
    for (let k = 0; k < 2; k++) {
      const s = snaps[k],
        o = snaps[1 - k];
      if (s.aim) P.line(s.x, s.y, s.aim[0], s.aim[1], '#FF5A5A');
      if (s.pulled) P.line(o.x, o.y, s.x, s.y, '#F3F1EA');
    }
    this.recent(i, 8, (e, age) => {
      if (e.beam) P.beam(e.sx, e.sy, e.ex, e.ey, age);
      if (e.boom) P.boom(e.tx, e.ty, e.rad, age);
    });
    P.endFrame();

    this.drawFx(i, pos, snaps, post);
    this.aimCamera(snaps[0], snaps[1], post, intro, pos + post * FPS);
    this.renderer.render(this.scene, this.camera);
  }

  /** 手応えの演出（fx.ts）。記録と再生位置だけから描くので、巻き戻しても同じ絵になる */
  private drawFx(i: number, pos: number, snaps: MachineSnapshot[], post: number): void {
    const m = this.match!;
    const F = m.frames;
    const X = this.fx;
    X.begin();
    let shake = 0;
    const SPAN = 16;
    this.recent(i, SPAN, (e, age) => {
      const ago = age * SPAN + (pos - i);
      const seed = e.f * 13.7 + (e.from ?? 0) * 101 + (e.tx ?? 0) * 0.37;
      if (e.hit && !e.boom && e.dmg) {
        const n = Math.min(16, 4 + Math.floor(e.dmg / 3));
        const col = sparkColor(!!e.g, e.kind === 'reflected');
        const tR = this.rigs[e.from === 0 ? 1 : 0]?.R ?? 17;
        X.sparkBurst(e.tx, e.ty, tR * 1.3, e.tx - e.sx, e.ty - e.sy, ago / 11, seed, n, col);
        if (e.dmg >= 24) X.ring(e.tx, e.ty, 26 + e.dmg * 0.7, ago / 9, '#FFFFFF');
        shake = Math.max(shake, Math.min(1, e.dmg / 50) * Math.max(0, 1 - ago / 8) ** 2);
      } else if (e.boom) {
        const r = e.rad || 18;
        X.ring(e.tx, e.ty, r * 1.4, ago / 12, GLOW);
        X.sparkBurst(e.tx, e.ty, 6, 0, 0, ago / 13, seed, Math.min(14, 5 + r / 4), GLOW);
        for (let k = 0; k < 3; k++) X.puff(e.tx, e.ty, 4, r * 0.35, ago / 16, seed + k * 3.3, '#EDE3CF', 14);
        shake = Math.max(shake, Math.min(1, r / 45) * Math.max(0, 1 - ago / 9) ** 2);
      } else if (e.read) X.ring(e.tx, e.ty, 64, ago / 14, '#9B8CFF', 2);
      else if (e.launch) X.ring(e.tx, e.ty, 44, ago / 12, '#B8F0FF', 2);
      else if (e.finish) X.ring(e.tx, e.ty, 90, ago / 14, GLOW, 2);
    });
    // 発射の光: 砲口の先で一瞬ふくらむ
    this.recent(i, 4, (e, age) => {
      if (!e.fire || (e.from !== 0 && e.from !== 1)) return;
      const rig = this.rigs[e.from];
      rig.root.updateMatrixWorld(true);
      const p = rig.barrel.localToWorld(this.tmp.set(rig.R * 1.55, 0, 0));
      X.flash(p, rig.R * 0.32, (age * 4 + (pos - i)) / 4);
    });
    // 走った後の砂ぼこり: 3 フレームごとの位置に残す（記録から作るので状態を持たない）
    for (let k = 0; k < 2; k++) {
      const key = k === 0 ? 'a' : 'b';
      const R = this.rigs[k].R;
      for (let n = 0; n < 6; n++) {
        const j = i - (i % 3) - 3 * n;
        if (j < 1) break;
        const s = readMachine(F[j][key] as unknown[]),
          q = readMachine(F[j - 1][key] as unknown[]);
        if (s.height > 0.01 || Math.hypot(s.x - q.x, s.y - q.y) * FPS < 70) continue;
        const h = this.head[k][j];
        const side = n % 2 ? 1 : -1;
        const bx = s.x - Math.cos(h) * R * 0.9 - Math.sin(h) * R * 0.45 * side,
          by = s.y - Math.sin(h) * R * 0.9 + Math.cos(h) * R * 0.45 * side;
        X.puff(bx, by, 2, R * 0.26, (pos - j) / 18, j * 7.1 + k, '#EFE6D2', 10);
      }
    }
    // 決着: 負けた方は KO の爆発のあと、煙をくすぶらせる
    const loser = m.win === 0 ? 1 : m.win === 1 ? 0 : -1;
    if (post > 0 && loser >= 0 && snaps[loser].hp <= 0) {
      const s = snaps[loser],
        R = this.rigs[loser].R;
      X.sparkBurst(s.x, s.y, 12, 0, 0, post / 0.9, 977, 24, GLOW);
      X.ring(s.x, s.y, R * 5, post / 0.8, '#FFFFFF');
      X.ring(s.x, s.y, R * 3.4, post / 0.6, GLOW, 1.6);
      for (let n = 0; n < 8; n++) {
        const ph = post * 0.9 + n / 8;
        X.puff(s.x, s.y, R * 0.8, R * 0.42, ph % 1, n + Math.floor(ph) * 17, '#4A4E5C', 46);
      }
      shake = Math.max(shake, Math.max(0, 1 - post / 0.7) ** 2);
    }
    X.end();
    this.shake = shake;
  }

  private aimCamera(a: MachineSnapshot, b: MachineSnapshot, post: number, intro: number, pos: number): void {
    const sep = Math.hypot(a.x - b.x, a.y - b.y);
    // 場の全体（距離 1）から、近づいたときの寄り（0.42）まで。離れていても少し寄せて車体を大きく見せる
    const want = Math.min(0.95, Math.max(0.42, (sep + 200) / 720)) * (post > 0 ? 0.85 : 1);
    const w = Math.min(1, (1 - want) * 2.4);
    const lx = ((a.x + b.x) / 2 - 300) * w,
      lz = ((a.y + b.y) / 2 - 300) * w + 10;
    const k = this.camSnap ? 1 : 0.06;
    this.camSnap = false;
    this.camDist += (want - this.camDist) * k;
    this.camLook.x += (lx - this.camLook.x) * k;
    this.camLook.z += (lz - this.camLook.z) * k;
    const d = this.camDist * this.fit;
    // 試合前の寄り: 横から低く回り込んで、いつもの中継の位置に収まる
    const e = intro * intro * (3 - 2 * intro);
    const orbit = e * 0.95,
      lift = 1 - e * 0.45,
      far = 1 + e * 0.15;
    const ox = Math.sin(orbit) * 560 * d * far,
      oz = Math.cos(orbit) * 560 * d * far;
    this.camera.position.set(this.camLook.x + ox, 760 * d * lift, this.camLook.z - 40 + oz);
    this.camera.lookAt(this.camLook);
    // 揺れ: 再生位置から決まる揺れ方なので、止めると揺れも止まる
    if (this.shake > 0.01) {
      const amp = this.shake * 7 * d;
      this.camera.position.x += Math.sin(pos * 2.9) * amp;
      this.camera.position.y += Math.cos(pos * 3.7) * amp * 0.6;
      this.camera.position.z += Math.sin(pos * 2.3 + 1) * amp * 0.5;
    }
  }

  /** i フレームまでの、重ね表示に使う出来事（命中の数字・読み勝ちなど） */
  eventsAround(i: number, span: number): Array<{ e: BattleEvent; age: number }> {
    const out: Array<{ e: BattleEvent; age: number }> = [];
    this.recent(Math.floor(i), span, (e, age) => out.push({ e, age }));
    return out;
  }

  dispose(): void {
    this.renderer.dispose();
  }
}
