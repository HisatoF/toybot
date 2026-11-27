/**
 * 手で動かす向きを読む（手で動かす試合。live-battle.ts）。
 * - キーボード: WASD・矢印
 * - パッド: 左スティック・十字
 * - タッチ・マウス: 場の上を押してなぞる（押した所が軸、そこからの向きと長さ）。押している間は軸と つまみ を出す
 * 画面の右 = 場の +x、画面の下 = 場の +y（試合中のカメラは回らないので、向きはそのまま使える）
 */
import type { Hand } from '@toybot/engine';

/** なぞりで最大の速さになる長さ（押した所からの CSS ピクセル） */
const REACH = 56;
/** パッドのスティックの遊び */
const DEAD = 0.22;
const KEYS: Record<string, [number, number]> = {
  KeyW: [0, -1],
  ArrowUp: [0, -1],
  KeyS: [0, 1],
  ArrowDown: [0, 1],
  KeyA: [-1, 0],
  ArrowLeft: [-1, 0],
  KeyD: [1, 0],
  ArrowRight: [1, 0],
};

export class HandInput {
  private down = new Set<string>();
  private drag: { id: number; x0: number; y0: number; x: number; y: number } | null = null;
  private on = false;
  private stick: HTMLElement;
  private knob: HTMLElement;

  /** el = なぞりを受ける所（試合の場） */
  constructor(private el: HTMLElement) {
    this.stick = document.createElement('div');
    this.stick.className = 'handstick';
    this.stick.hidden = true;
    this.knob = document.createElement('i');
    this.stick.append(this.knob);
    el.append(this.stick);
    // パッドの操作はキーの押下として届く（padnav.ts。離す合図は来ない）ので、本物のキーだけ数える
    window.addEventListener('keydown', (e) => this.on && e.isTrusted && e.code in KEYS && this.down.add(e.code));
    window.addEventListener('keyup', (e) => this.down.delete(e.code));
    window.addEventListener('blur', () => this.release());
    el.addEventListener('pointerdown', (e) => {
      if (!this.on || this.drag || (e.target as HTMLElement).closest('button, input')) return;
      this.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY };
      el.setPointerCapture?.(e.pointerId);
      this.show();
    });
    el.addEventListener('pointermove', (e) => {
      if (this.drag?.id !== e.pointerId) return;
      this.drag.x = e.clientX;
      this.drag.y = e.clientY;
      this.show();
    });
    const up = (e: PointerEvent) => {
      if (this.drag?.id !== e.pointerId) return;
      this.drag = null;
      this.show();
    };
    el.addEventListener('pointerup', up);
    el.addEventListener('pointercancel', up);
  }

  /** 手で動かす試合の間だけ入力を受ける */
  enable(on: boolean): void {
    this.on = on;
    this.el.classList.toggle('driving', on);
    if (!on) this.release();
  }

  private release(): void {
    this.down.clear();
    this.drag = null;
    this.show();
  }

  /** 押している間の軸と つまみ（押した所に出す） */
  private show(): void {
    const d = this.drag;
    this.stick.hidden = !d;
    if (!d) return;
    const box = this.el.getBoundingClientRect(),
      // ページ全体を縮めて見せている（fit-zoom.ts）ときは、画面の px を並びの px に直す
      z = box.width / (this.el.offsetWidth || box.width) || 1;
    const [x, y] = this.dragDir();
    this.stick.style.left = `${(d.x0 - box.left) / z}px`;
    this.stick.style.top = `${(d.y0 - box.top) / z}px`;
    this.knob.style.transform = `translate(${x * REACH}px, ${y * REACH}px)`;
  }

  private dragDir(): [number, number] {
    const d = this.drag;
    if (!d) return [0, 0];
    const x = (d.x - d.x0) / REACH,
      y = (d.y - d.y0) / REACH,
      n = Math.max(1, Math.hypot(x, y));
    return [x / n, y / n];
  }

  /** 今の向き（長さ 1 以下）。なぞり → パッド → キーボードの順に、入力のある物を使う */
  read(): Hand {
    if (!this.on) return [0, 0];
    if (this.drag) return this.dragDir();
    for (const p of navigator.getGamepads?.() ?? []) {
      if (!p?.connected) continue;
      const b = (i: number) => (p.buttons[i]?.pressed ? 1 : 0);
      let x = (p.axes[0] ?? 0) + b(15) - b(14),
        y = (p.axes[1] ?? 0) + b(13) - b(12);
      const n = Math.hypot(x, y);
      if (n < DEAD) continue;
      if (n > 1) {
        x /= n;
        y /= n;
      }
      return [x, y];
    }
    let x = 0,
      y = 0;
    for (const k of this.down) {
      x += KEYS[k][0];
      y += KEYS[k][1];
    }
    const n = Math.hypot(x, y);
    return n > 1 ? [x / n, y / n] : [Math.sign(x), Math.sign(y)];
  }
}
