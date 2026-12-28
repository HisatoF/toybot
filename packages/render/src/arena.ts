/**
 * 対戦場（床・壁・障害物）と光。子ども部屋の木の机に広げたプレイマットの上で遊んでいる見た目にする。
 * 机・マット・柵・固定の障害物・机の上の小物はまとめて焼き込む（描画回数を抑える、ADR-095）。
 *
 * 見た目の作り:
 * - 机は木目の絵（tex.ts）、マットはステージごとの柄の印刷（mat-print.ts）。どちらも起動時に描く
 * - マットのまわりに机の上の小物（room.ts）。場のまわりは薄い陰で少し暗くして、目を場へ集める
 *
 * 軽くする工夫（見た目は変えない）:
 * - 作った対戦場はステージと対戦形式ごとにひな形として覚え、形・材質・絵を使い回す（直近 2 つ）
 * - 帯、開始の印、障害物とその影の状態は写しごとに持つ
 * - 同じ頂点を共有し、影を受けない平らな材質は法線も省く（look.ts の bake の lean）
 */
import * as THREE from 'three';
import type { Stage } from '@toybot/types';
import { copyArena, type ArenaParts } from './arena-template';
import { animateBelts, buildBelt } from './belt';
import { ARENA, bake, mat, rbox } from './look';
import { buildEdge } from './arena-edge';
import { openingMarks } from './opening-marks';
import { obstacleShadows, placeShadows } from './obstacle-shadow';
import { PRINT_SIZE, THEMES, matTex } from './mat-print';
import { obstacle } from './stationery';
import { DESK_Y, buildRoom, caseOnDesk, cupOnDesk } from './room';
import { buildCup } from './room-cup';
import { buildCase } from './badge-case';
import { FALL_DROP, debugView } from './fall';
import { shadeTex, woodTex } from './tex';

/** 部屋の空気の色（背景と霧）。机の端は霧に溶かして見せない */
export const ROOM = '#E8DCC6';

/**
 * 対戦場。tick は再生の時刻（秒）で動く物（動く床の帯）を進める。
 * a・b・u = 衝撃で動く障害物の位置（今と次のフレームの記録 ob と、その間の割合）。動く物を、記録の位置へ置き直す
 * hp = 壊れる障害物の残りの耐久の割合（記録の hp）。削れると上の段から消え、0 で全部消える（ADR-181）
 */
export interface Arena {
  group: THREE.Group;
  tick: (t: number, a?: readonly number[], b?: readonly number[], u?: number, hp?: readonly number[]) => void;
  /** 表彰台の上の金のカップ。優勝の場面が持ち上げる（ADR-311） */
  cup: THREE.Object3D;
  /** 表彰台のとなりの、バッジのケース（ADR-312） */
  case: THREE.Object3D;
  /** 画面固有の物を disposeTree で片付けた後に、ひな形を返す。 */
  dispose: () => void;
}

/**
 * 対戦場を作る。同じステージでも、開始の印が違う1対1とチーム戦は別のひな形を使う。
 * 写しは画面（BattleView）ごとに要る（1つの物は1つの場面にしか置けない）
 */
export function buildArena(
  stage: Stage,
  key = 'open',
  loose: readonly number[] = [],
  breakable: readonly number[] = [],
  team = false,
): Arena {
  // 動く物と壊れる物は、それぞれ独立に動かせる形でひな形に持つ。
  const own = [...new Set([...loose, ...breakable])];
  const id = `${key}|${JSON.stringify(stage)}|${team}|${debugView.rim}|${own.join()}`;
  const { group, dispose } = copyArena(id, () => assemble(stage, key, own, team));
  const advance = animateBelts(group);
  const marks = openingMarks(team);
  group.add(marks.layer);
  group.updateMatrixWorld(true);
  group.matrixWorldAutoUpdate = false;
  const half = ARENA / 2;
  const movers = new Map<number, THREE.Group>();
  for (const m of group.children) {
    const i = m.userData.obstacleIndex;
    if (i === undefined || !(m instanceof THREE.Group)) continue;
    m.matrixAutoUpdate = loose.includes(i);
    movers.set(i, m);
  }
  const shadows = group.getObjectByName('obstacle-shadows') as THREE.InstancedMesh | undefined;
  if (shadows) placeShadows(shadows, stage, movers);
  const tick: Arena['tick'] = (t, a, b, u = 0, hp) => {
    advance(t);
    marks.tick(t);
    // 記録は「番号, x, y」の並び。今と次のフレームの間を、なめらかにつなぐ
    for (let k = 0; a && k + 2 < a.length; k += 3) {
      const x = a[k + 1] + ((b?.[k + 1] ?? a[k + 1]) - a[k + 1]) * u,
        y = a[k + 2] + ((b?.[k + 2] ?? a[k + 2]) - a[k + 2]) * u;
      movers.get(a[k])?.position.set(x - half, 0, y - half);
    }
    for (let k = 0; hp && k + 1 < hp.length; k += 2) {
      const m = movers.get(hp[k]);
      if (m) crumble(m, hp[k + 1]);
    }
    if (shadows && movers.size) placeShadows(shadows, stage, movers);
  };
  const cup = group.getObjectByName('cup')!;
  cup.matrixAutoUpdate = true;
  return { group, tick, cup, case: group.getObjectByName('case')!, dispose };
}

/** 壊れる障害物の見た目を、残りの耐久の割合 v に合わせる: 段のある物は上の段から消し、0 で全部消す */
function crumble(m: THREE.Group, v: number): void {
  m.visible = v > 0;
  if (!m.userData.layered) return;
  const keep = Math.ceil(v * m.children.length - 1e-6);
  m.children.forEach((L, k) => (L.visible = k < keep));
}

function assemble(stage: Stage, key: string, own: readonly number[], team: boolean): ArenaParts {
  const g = new THREE.Group();
  const half = ARENA / 2;
  const th = THEMES[key] ?? THEMES.open;
  // 場外のあるステージ: 場は箱のふた。箱の高さだけ机（と机の上の物）を下げ、柵は置かない
  const drop = stage.fall ? FALL_DROP : 0;

  // 木の机（板を並べた天板）
  const wood = woodTex().clone();
  wood.repeat.set((ARENA * 5) / 960, (ARENA * 5) / 960);
  const table = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA * 5, ARENA * 5),
    new THREE.MeshStandardMaterial({ map: wood, roughness: 0.62, metalness: 0 }),
  );
  table.rotation.x = -Math.PI / 2;
  table.position.y = DESK_Y - drop;
  table.receiveShadow = true;
  g.add(table);
  // 場のまわりの陰
  const shade = new THREE.Mesh(
    new THREE.PlaneGeometry(ARENA * 5, ARENA * 5),
    new THREE.MeshBasicMaterial({ map: shadeTex(), transparent: true, depthWrite: false }),
  );
  shade.rotation.x = -Math.PI / 2;
  shade.position.y = DESK_Y + 0.15 - drop;
  shade.renderOrder = -2;
  g.add(shade);

  // プレイマット（少し厚みのある布）と、上の面の印刷
  const cloth = rbox(ARENA + 40, 4 + drop, ARENA + 40, mat(th.deep, { rough: 0.9 }), 1.5);
  cloth.position.y = -3 - drop / 2;
  cloth.castShadow = false;
  cloth.receiveShadow = true;
  g.add(cloth);
  const printTex = matTex(key, stage, team);
  const print = new THREE.Mesh(
    new THREE.PlaneGeometry(PRINT_SIZE, PRINT_SIZE),
    new THREE.MeshStandardMaterial({ map: printTex, roughness: 0.92, metalness: 0 }),
  );
  print.rotation.x = -Math.PI / 2;
  print.position.y = -0.4;
  print.receiveShadow = true;
  g.add(print);

  for (const belt of stage.belts ?? []) g.add(buildBelt(belt));
  g.add(buildEdge(stage, key));
  if (stage.obs.length) g.add(obstacleShadows(stage));
  // 障害物は、机の上の物（文房具）。何かはデータ（stage.props）で決まり、形は stationery.ts の表
  const movers: THREE.Group[] = [];
  stage.obs.forEach(([x, y, r], i) => {
    const m = obstacle(stage.props?.[i], x - half, y - half, r, i);
    if (!own.includes(i)) g.add(m);
    else {
      // 移動は本体ごと、壊れる物は段ごと。つやと影の設定が同じ部品だけをまとめる。
      m.userData.obstacleIndex = i;
      for (const part of m.userData.layered ? m.children : [m])
        if (part instanceof THREE.Group) bake(part, { preserveMaterial: true });
      movers.push(m);
    }
  });
  const room = buildRoom(key, !!stage.fall);
  room.position.y = -drop;
  g.add(room);
  const group = bake(g, { lean: true });
  for (const m of movers) group.add(m);
  const cup = bake(buildCup(), { preserveMaterial: true });
  cup.name = 'cup';
  cup.position.copy(cupOnDesk(!!stage.fall));
  group.add(cup);
  const box = bake(buildCase(), { preserveMaterial: true });
  box.name = 'case';
  caseOnDesk(box, !!stage.fall);
  group.add(box);
  return { group, textures: [wood, printTex] };
}

/**
 * 光: 空の明るさ＋上から斜めの日差し1つ（影はこれだけ。Deck の負荷を抑える）。
 * 日差しの反対側から窓の青白い光を弱く当てて、影の側の面にも形が出るようにする（影は落とさない）
 */
export function buildLights(): THREE.Group {
  const g = new THREE.Group();
  const hemi = new THREE.HemisphereLight('#FFF6E8', '#6A7F6E', 1.2);
  g.add(hemi);
  const sun = new THREE.DirectionalLight('#FFF1DA', 2.4);
  sun.position.set(-180, 420, 220);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.radius = 3;
  const c = sun.shadow.camera;
  c.left = -360;
  c.right = 360;
  c.top = 360;
  c.bottom = -360;
  c.near = 50;
  c.far = 900;
  sun.shadow.bias = -0.002;
  sun.shadow.normalBias = 0.6;
  g.add(sun);
  const fill = new THREE.DirectionalLight('#C4DAFF', 0.55);
  fill.position.set(260, 190, -220);
  g.add(fill);
  g.userData.lights = { hemi, sun, fill };
  return g;
}

/**
 * 机の上の時間帯（リーグが進むと変わる。進んだ実感を景色で返す）。
 * 明かりの色・強さ・向き、部屋の映り込みと全体の明るさ、部屋の奥の色を変える。
 * 0 昼下がり（今までの絵）、1 夕方（低い橙の日差しと紫の影）、2 夜（スタンドの明かり。まわりは暗く影は青いが、場は昼に近い明るさを保つ）、
 * 3 決勝の舞台（白い照明に桃色の照り返し。まわりを落として場を浮かせる）。足すときはここに1行
 */
export const MOODS: {
  room: string;
  hemi: [string, string, number];
  sun: [string, number, [number, number, number]];
  fill: [string, number];
  /** 部屋の映り込みの強さと、全体の明るさ */
  env: number;
  exposure: number;
}[] = [
  {
    room: ROOM,
    hemi: ['#FFF6E8', '#6A7F6E', 1.2],
    sun: ['#FFF1DA', 2.4, [-180, 420, 220]],
    fill: ['#C4DAFF', 0.55],
    env: 0.35,
    exposure: 1,
  },
  {
    room: '#D99A6C',
    hemi: ['#FFC28F', '#5E4458', 0.62],
    sun: ['#FF8A3D', 3.1, [-340, 210, 120]],
    fill: ['#8E7CFF', 0.7],
    env: 0.2,
    exposure: 0.98,
  },
  {
    // 夜は暗くしすぎると試合が見えない（hisato 指摘 2026-12-08）。夜らしさは部屋の色と青い影で出し、場の明るさは昼に近づける
    room: '#1A2033',
    hemi: ['#8FA4E0', '#3A4260', 0.8],
    sun: ['#FFD9A0', 3.0, [-60, 440, 110]],
    fill: ['#6F8CF0', 0.7],
    env: 0.22,
    exposure: 1.02,
  },
  {
    room: '#2B2440',
    hemi: ['#FFFFFF', '#5A5F78', 0.85],
    sun: ['#FFFFFF', 2.9, [-140, 440, 190]],
    fill: ['#FF8FCB', 1.0],
    env: 0.3,
    exposure: 1.04,
  },
];
const moodOf = (mood = 0) => MOODS[((mood % MOODS.length) + MOODS.length) % MOODS.length];

/**
 * 時間帯を明かり（buildLights の返り値）と背景に当てる。mood は MOODS の番号（範囲の外は割った余り）。
 * 返り値は全体の明るさ（描画の toneMappingExposure に入れる）
 */
export function applyMood(lights: THREE.Group, scene: THREE.Scene, mood = 0): number {
  const m = moodOf(mood);
  const { hemi, sun, fill } = lights.userData.lights as {
    hemi: THREE.HemisphereLight;
    sun: THREE.DirectionalLight;
    fill: THREE.DirectionalLight;
  };
  hemi.color.set(m.hemi[0]);
  hemi.groundColor.set(m.hemi[1]);
  hemi.intensity = m.hemi[2];
  sun.color.set(m.sun[0]);
  sun.intensity = m.sun[1];
  sun.position.set(...m.sun[2]);
  fill.color.set(m.fill[0]);
  fill.intensity = m.fill[1];
  scene.environmentIntensity = m.env;
  (scene.background as THREE.Color).set(m.room);
  (scene.fog as THREE.Fog).color.set(m.room);
  return m.exposure;
}
