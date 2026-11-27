/**
 * 後半の出来事「ぜんまいの鍵」の絵。決まった時刻に場へ落ちてきて、先に触れた側が拾う（対戦の計算は engine）。
 * ほかの演出と同じく、出来事（key: 'drop' / 'got'）と再生位置だけから描く（状態を持たないので、巻き戻しても同じ絵）。
 * 鍵そのものは小さな立体（ぜんまいを巻く鍵。マシンの背中の鍵と同じ形の考え方）で、演出の入れ物（Effects.group）に 1 つだけ置く
 */
import * as THREE from 'three';
import type { Effects } from './fx';
import type { FxEvent, FxScene } from './fx-event';
import { GLOW, box, cyl, mat } from './look';

/** 巻き直しの色（回復の緑。陣営の青緑より黄みに寄せる） */
const REWIND = '#9BE37A';
/** 落ちてくる長さ（フレーム）と、浮かんで待つ高さ */
const DROP_F = 14,
  HOVER = 16;

interface KeyTimes {
  drop: FxEvent | null;
  got: FxEvent | null;
}
/** 試合ごとに 1 回だけ出来事を探して覚える（出来事の表が同じなら同じ試合） */
const times = new WeakMap<object, KeyTimes>();
const meshes = new WeakMap<Effects, THREE.Group>();

function find(S: FxScene): KeyTimes {
  let t = times.get(S.evAt);
  if (!t) {
    t = { drop: null, got: null };
    for (const es of S.evAt)
      for (const e of es) {
        if (e.key === 'drop') t.drop = e;
        if (e.key === 'got') t.got = e;
      }
    times.set(S.evAt, t);
  }
  return t;
}

/** ぜんまいの鍵: 輪っかの持ち手・軸・先の歯 2 枚（金色） */
function buildKey(): THREE.Group {
  const g = new THREE.Group();
  const gold = mat(GLOW, { rough: 0.3, emissive: '#6A4A00' });
  const bow = new THREE.Mesh(new THREE.TorusGeometry(5, 1.5, 6, 14), gold);
  bow.position.y = 9;
  const shaft = cyl(1.3, 1.3, 12, 8, gold);
  shaft.position.y = -1;
  const t1 = box(4, 2, 1.6, gold),
    t2 = box(3, 2, 1.6, gold);
  t1.position.set(2.4, -5.5, 0);
  t2.position.set(1.9, -2.2, 0);
  g.add(bow, shaft, t1, t2);
  g.traverse((o) => (o.castShadow = true));
  return g;
}

/** 1フレームぶんの鍵の絵を積む。drawEffects から呼ぶ */
export function drawKeyItem(S: FxScene): void {
  const { drop, got } = find(S);
  if (!drop) return;
  const X = S.fx;
  let key = meshes.get(X);
  const age = S.pos - drop.f,
    gone = got ? S.pos - got.f : -1;
  const shown = age >= 0 && gone < 0;
  if (!shown) {
    if (key) key.visible = false;
  } else {
    if (!key) {
      key = buildKey();
      meshes.set(X, key);
      X.group.add(key);
    }
    // 上から落ちてきて、小さく弾んでから、回りながら浮かんで待つ
    const k = Math.min(1, age / DROP_F),
      bounce = age > DROP_F ? Math.sin(Math.min(1, (age - DROP_F) / 10) * Math.PI) * 5 : 0,
      h = HOVER + (1 - k) * (1 - k) * 150 + bounce + Math.sin(S.t * 2.4) * 1.5;
    key.visible = true;
    key.position.set(drop.tx - 300, h, drop.ty - 300);
    key.rotation.set(0, S.t * 2.2, 0.35);
    // 床の印: ここに鍵がある、の輪（ゆっくり脈打つ）と明かり
    X.ring(drop.tx, drop.ty, 26, (S.t * 0.8) % 1, GLOW, 1.2, 0.8);
    X.glow(drop.tx, drop.ty, 1.5, 70, GLOW, 0.35 + 0.15 * Math.sin(S.t * 3), true);
    X.glow(drop.tx, drop.ty, h, 34, GLOW, 0.5);
    // 落ちてきた瞬間: 輪が開く
    if (age >= DROP_F && age < DROP_F + 14) X.ring(drop.tx, drop.ty, 60, (age - DROP_F) / 14, '#FFFFFF', 2);
  }
  // 拾った: 拾った側のまわりに緑の輪と火花（巻き直し）
  if (got && gone >= 0 && gone < 24 && got.from !== undefined) {
    const m = S.snaps[got.from];
    X.ring(m.x, m.y, 50, gone / 16, REWIND, 2);
    X.ring(m.x, m.y, 30, gone / 10, '#FFFFFF', 2.4);
    X.sparkBurst(m.x, m.y, 14, 0, 0, gone / 20, 2024, 14, REWIND);
    X.glow(m.x, m.y, 18, 90, REWIND, Math.max(0, 1 - gone / 16) * 0.7);
  }
}
