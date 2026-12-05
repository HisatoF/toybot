/**
 * 中継のカメラ: 戦っているマシンの真ん中を見て、離れるほど引く。急に動かないようになめらかに追う。
 * 1 対 1 は 2 台、チーム戦は動いているマシンの全員が入るように引く（倒れたマシンは追わない。ADR-196）。
 */
import * as THREE from 'three';
import type { MachineSnapshot } from '@toybot/record';

/** 寄りとスローの合図にする大きな一撃の傷（耐久のおよそ 8%。ADR-175） */
export const BIG_HIT = 35;

/** カメラが読む出来事の項目 */
interface CamEvent {
  hit?: boolean;
  dmg?: number;
  read?: boolean;
  counter?: unknown;
  finish?: boolean;
  launch?: boolean;
  tx: number;
  ty: number;
}
/** i までの最近 span フレームの出来事を、古さ（0〜1）つきで回す（view.ts の recent） */
type Recent = (i: number, span: number, fn: (e: CamEvent, age: number) => void) => void;

/**
 * KO の決着で寄る先。1 対 1 は倒れた方。チーム戦は、全員が倒れたチームの、最後に倒れたマシン。
 * down = 各マシンが倒れたフレーム（view.ts）。決着の前・時間切れは null
 */
export function koTarget(snaps: readonly MachineSnapshot[], down: readonly number[], post: number) {
  if (post <= 0) return null;
  if (snaps.length === 2) return snaps[0].hp <= 0 ? snaps[0] : snaps[1].hp <= 0 ? snaps[1] : null;
  let best = -1;
  for (let k = 0; k < snaps.length; k++) {
    // 相棒は番号が 2 つ違い（0 と 2、1 と 3）
    if (snaps[k].hp > 0 || snaps[k ^ 2].hp > 0) continue;
    if (best < 0 || down[k] > down[best]) best = k;
  }
  return best < 0 ? null : snaps[best];
}

export class RelayCam {
  private look = new THREE.Vector3(0, 0, 40);
  private dist = 1;
  /** 次の 1 回は、なめらかに追わずにその場へ置く（試合の頭・画面の大きさが変わったとき） */
  snap = true;
  /** 縦長の画面でも場が収まるように引く倍率 */
  fit = 1;

  /**
   * snaps = 今のフレームの全マシン、full = 最初のフレームの耐久、ko = KO の決着で寄る先（koTarget）、
   * pos = 再生位置（決着の後は伸ばした値。揺れ方に使う）、shake = 画面の揺れ（設定の倍率を掛けた後の 0〜1）
   */
  aim(
    camera: THREE.PerspectiveCamera,
    snaps: readonly MachineSnapshot[],
    full: readonly number[],
    ko: MachineSnapshot | null,
    recent: Recent,
    i: number,
    post: number,
    intro: number,
    pos: number,
    shake: number,
  ): void {
    // 画面に入れるマシン: 1 対 1 は 2 台とも。チーム戦は動いているマシンだけ（全員倒れていたら全員）
    const team = snaps.length > 2,
      any = !team || !snaps.some((s) => s.hp > 0);
    let x0 = Infinity,
      x1 = -Infinity,
      y0 = Infinity,
      y1 = -Infinity,
      allLow = true;
    for (let k = 0; k < snaps.length; k++) {
      const s = snaps[k];
      if (!any && s.hp <= 0) continue;
      x0 = Math.min(x0, s.x);
      x1 = Math.max(x1, s.x);
      y0 = Math.min(y0, s.y);
      y1 = Math.max(y1, s.y);
      if (!(s.hp < (full[k] || 1) * 0.3)) allLow = false;
    }
    const sep = Math.hypot(x1 - x0, y1 - y0);
    // 場の全体（距離 1）から、近づいたときの寄り（0.42）まで。離れていても少し寄せて車体を大きく見せる
    let want = Math.min(0.95, Math.max(0.42, (sep + 200) / 720)) * (post > 0 ? 0.85 : 1);
    const w = Math.min(1, (1 - want) * 2.4);
    let lx = ((x0 + x1) / 2 - 300) * w,
      lz = ((y0 + y1) / 2 - 300) * w + 10;
    // 山場の寄り: 読み勝ち・撃ち返し・締めの一発・浮かせ・大きな一撃の直後は、その場所へ寄る（すぐ戻る。ADR-175）
    let punch = 0;
    if (post === 0) {
      let px = 0,
        pz = 0;
      recent(i, 24, (e, age) => {
        const big = !!e.hit && (e.dmg ?? 0) >= BIG_HIT;
        if (!(e.read || e.counter || e.finish || e.launch || big)) return;
        const v = Math.sin(Math.PI * Math.min(1, age * 1.4)) * (e.finish ? 1 : big ? 0.75 : 0.85);
        if (v > punch) {
          punch = v;
          px = e.tx - 300;
          pz = e.ty - 300 + 10;
        }
      });
      // チーム戦は山場が倍の頻度で来るので、寄りを半分にする（寄るたびに、ほかの 3 台が画面から外れないように）
      punch *= team ? 0.5 : 1;
      if (punch > 0) {
        want *= 1 - 0.24 * punch;
        lx += (px - lx) * 0.35 * punch;
        lz += (pz - lz) * 0.35 * punch;
      }
    }
    // 終盤: 残っている全員が残り3割を切ったら少し寄る（どちらが先に倒れるかの場面を大きく見せる）
    if (post === 0 && allLow) want *= 0.9;
    // KO の決着: 倒れた方へぐっと寄る
    if (ko) {
      want = 0.5;
      lx = ko.x - 300;
      lz = ko.y - 300 + 10;
    }
    // 寄るときは速く、戻るときはゆっくり（寄りが見えるように）
    const k = this.snap ? 1 : punch > 0.2 ? 0.14 : 0.06;
    this.snap = false;
    this.dist += (want - this.dist) * k;
    this.look.x += (lx - this.look.x) * k;
    this.look.z += (lz - this.look.z) * k;
    const d = this.dist * this.fit;
    // 試合前の寄り: 横から低く回り込んで、いつもの中継の位置に収まる
    const e = intro * intro * (3 - 2 * intro);
    const orbit = e * 0.95,
      lift = 1 - e * 0.45,
      far = 1 + e * 0.15;
    const ox = Math.sin(orbit) * 560 * d * far,
      oz = Math.cos(orbit) * 560 * d * far;
    camera.position.set(this.look.x + ox, 760 * d * lift, this.look.z - 40 + oz);
    camera.lookAt(this.look);
    // 揺れ: 再生位置から決まる揺れ方なので、止めると揺れも止まる
    if (shake > 0.01) {
      const amp = shake * 7 * d;
      camera.position.x += Math.sin(pos * 2.9) * amp;
      camera.position.y += Math.cos(pos * 3.7) * amp * 0.6;
      camera.position.z += Math.sin(pos * 2.3 + 1) * amp * 0.5;
    }
  }
}
