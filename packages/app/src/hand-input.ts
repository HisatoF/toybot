/**
 * 手で動かす向きを読む（手で動かす試合。live-battle.ts）。
 * - キーボード: WASD・矢印
 * - パッド: 左スティック・十字
 * - タッチ・マウス: 場の上を押してなぞる（押した所が軸、そこからの向きと長さ）。押している間は軸と つまみ を出す
 * 画面の右 = 場の +x、画面の下 = 場の +y（試合中のカメラは回らないので、向きはそのまま使える）
 *
 * 何も入力していない間は null を返す（手を離している = 作戦どおりに動く）。
 * なぞりで押したまま動かしていない間は [0, 0]（その場で止まる）。
 *
 * 軸の大きさと、最大の速さになる長さは、画面の上での px で決める。スマホは PC と同じ並びを縮めて見せるので、
 * 並びの px で決めると、指で動かせる幅が小さくなりすぎる（横向きで 28px ほどだった）
 */
import type { Hand } from '@toybot/engine';

/** なぞりで最大の速さになる長さ（押した所から。画面の上での px） */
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

  /**
   * 画面の縮み方: pinch = スマホが並び全体を縮めている割合（PC は 1）、zoom = ページの zoom（fit-zoom.ts。スマホは 1）。
   * ポインターの位置は、スマホでは並びの px、PC では画面の px で届く
   */
  private scale(): { pinch: number; zoom: number } {
    const box = this.el.getBoundingClientRect();
    return {
      pinch: window.visualViewport?.scale || 1,
      zoom: box.width / (this.el.offsetWidth || box.width) || 1,
    };
  }

  /** 押している間の軸と つまみ（押した所に出す。大きさは画面の上での px にそろえる） */
  private show(): void {
    const d = this.drag;
    this.stick.hidden = !d;
    if (!d) return;
    const box = this.el.getBoundingClientRect(),
      { pinch, zoom } = this.scale(),
      // 画面の 1px が、並びの何 px か
      k = 1 / (pinch * zoom);
    const [x, y] = this.dragDir();
    this.stick.style.setProperty('--k', k.toFixed(3));
    this.stick.style.left = `${(d.x0 - box.left) / zoom}px`;
    this.stick.style.top = `${(d.y0 - box.top) / zoom}px`;
    this.knob.style.transform = `translate(${x * REACH * k}px, ${y * REACH * k}px)`;
  }

  private dragDir(): [number, number] {
    const d = this.drag;
    if (!d) return [0, 0];
    // 指の動きを、画面の上での px に直してから測る
    const { pinch } = this.scale();
    const x = ((d.x - d.x0) * pinch) / REACH,
      y = ((d.y - d.y0) * pinch) / REACH,
      n = Math.max(1, Math.hypot(x, y));
    return [x / n, y / n];
  }

  /** 今の向き（長さ 1 以下）。なぞり → パッド → キーボードの順に、入力のある物を使う。何もなければ null */
  read(): Hand | null {
    if (!this.on) return null;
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
    if (!n) return null;
    return n > 1 ? [x / n, y / n] : [Math.sign(x), Math.sign(y)];
  }
}
