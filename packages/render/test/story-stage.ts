/**
 * 物語の場面のテストで使う、試合の始まりの机と、画面から外れた所を集める部品（story.test.ts・badge-win.test.ts）。
 * 絵の部品（tex.ts）の差し替えは、使うテストの側で書く。
 */
import * as THREE from 'three';
import { DEFAULT_BUILD, GAME_DATA, NPCS } from '@toybot/data';
import type { FrameSize } from '@toybot/types';
import type { Guest } from '../src/actor';
import type { Arena } from '../src/arena';
import { buildCase } from '../src/badge-case';
import { Crowd } from '../src/crowd';
import { FAN_TALL } from '../src/fans';
import type { AfterView } from '../src/first-win';
import { caseOnDesk, cupOnDesk } from '../src/room';
import { StorySet, type StoryState } from '../src/story-set';
import { buildVehicle } from '../src/vehicle';

export const guest = (name: string): Guest => {
  const build = NPCS.find((n) => n.name === name)!;
  return { build, r: GAME_DATA.frames[build.frame].r };
};
/** 場面の間は、上下に黒い帯が入る。見えるのはこの内側（league-win.test.ts と同じ） */
export const BAND = 0.835;
export const flare = new THREE.PointLight();

/** 試合の始まりの机。map = ステージ（desk は場外のある机） */
export function stage(
  view: AfterView,
  state: StoryState,
  { me = 'M' as FrameSize, foe = 'ドッカン', aspect = 16 / 9, map = 'open' } = {},
) {
  const ground = GAME_DATA.stages[map],
    raised = !!ground.fall;
  const camera = new THREE.PerspectiveCamera(38, aspect, 10, 3000);
  const other = guest(foe);
  const rigs = [
    buildVehicle({ ...DEFAULT_BUILD, frame: me }, GAME_DATA.frames[me].r, '#FFFFFF'),
    buildVehicle(other.build, other.r, '#FFFFFF'),
  ];
  const box = buildCase();
  caseOnDesk(box, raised);
  const cup = new THREE.Group();
  cup.position.copy(cupOnDesk(raised));
  const story = new StorySet(state, { case: box, cup } as unknown as Arena, rigs, ground);
  const crowd = new Crowd(raised ? -44 : 0, { share: state.crowd, back: state.back, taken: !story.books });
  view.enter?.({ cup, crowd, story });
  const at = (t: number) => {
    // 試合の描画（view.ts）が、毎フレーム試合の始まりの姿に置き直す
    rigs.forEach((r, i) => {
      r.root.position.set(i ? 190 : -190, 0, 0);
      r.body.position.y = 0;
      r.body.rotation.set(0, i ? -Math.PI : 0, 0);
    });
    story.update(0, rigs[0].root.position);
    camera.position.set(0, 480, 380);
    camera.lookAt(0, 0, 0);
    view.t = t;
    view.frame(camera, rigs, flare);
    camera.updateMatrixWorld();
    for (const r of rigs) r.root.updateMatrixWorld(true);
    story.group.updateMatrixWorld(true);
  };
  const see = (p: THREE.Vector3) => p.clone().project(camera);
  /** 車体の箱が、画面で占める四角 */
  const rect = (o: THREE.Object3D) => {
    const b = new THREE.Box3().setFromObject(o, true);
    const q: THREE.Vector3[] = [];
    for (const x of [b.min.x, b.max.x])
      for (const y of [b.min.y, b.max.y]) for (const z of [b.min.z, b.max.z]) q.push(see(new THREE.Vector3(x, y, z)));
    const xs = q.map((p) => p.x),
      ys = q.map((p) => p.y);
    return { x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys) };
  };
  /** その四角の、まん中からいちばん遠い端 */
  const edge = (o: THREE.Object3D) => {
    const b = rect(o);
    return { x: Math.max(-b.x0, b.x1), y: Math.max(-b.y0, b.y1) };
  };
  return { rigs, story, crowd, cup, camera, at, see, rect, edge };
}
/** せりふの札（1280×740 の画面で、いちばん長い文の大きさ）が、車体 o に重なる割合 */
export function hidden(s: ReturnType<typeof stage>, v: AfterView, o: THREE.Object3D): number {
  const half = { x: 0.41, y: 0.07 };
  const head = s.see(v.head);
  const cx = THREE.MathUtils.clamp(head.x + (v.lean ?? 0) * (half.x - 0.075), half.x - 1, 1 - half.x),
    cy = head.y + half.y;
  const b = s.rect(o);
  const w = Math.min(b.x1, cx + half.x) - Math.max(b.x0, cx - half.x),
    h = Math.min(b.y1, cy + half.y) - Math.max(b.y0, cy - half.y);
  return w > 0 && h > 0 ? (w * h) / ((b.x1 - b.x0) * (b.y1 - b.y0)) : 0;
}
export const face = (v: AfterView) => v.head.clone().setY(v.head.y - FAN_TALL * 0.4 - 5);
export const FRAMES: FrameSize[] = ['S', 'M', 'L'];
/** 画面（帯の内側）から外れた所を、すべて集めて並べる。1 つずつ直すと、ほかを崩しても気づけない */
export class Outside {
  readonly list: string[] = [];
  check(name: string, q: THREE.Vector3, x = 0.95, y = BAND): void {
    if (Math.abs(q.x) >= x || Math.abs(q.y) >= y || q.z > 1)
      this.list.push(`${name}: ${q.x.toFixed(2)}, ${q.y.toFixed(2)}`);
  }
  /** せりふの札が車体を隠す割合。ふちが少しかかるのは許す */
  cover(name: string, u: number): void {
    if (u > 0.2) this.list.push(`${name}: ${u.toFixed(2)}, 0.00`);
  }
}

export const TIN: StoryState = { badges: [], badge: 'tin', crowd: 1, back: 0.3 };
