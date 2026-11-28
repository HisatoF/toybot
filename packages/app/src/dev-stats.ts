/**
 * 速さの計測（?dev=1 のときだけ表示）。起動から最初の描画までと、直近 1 秒の fps・描画回数。
 * 数値は window.__toybot にも置く（確かめのスクリプトが読む）。
 */
interface HasRenderer {
  renderer: { info: { render: { calls: number; triangles: number } } };
}

/** 返す関数を毎フレーム呼ぶ。返り値は、前のフレームからの秒数（0〜0.1） */
export function devStats(el: HTMLElement, show: boolean) {
  el.hidden = !show;
  const stats = { startupMs: 0, fps: 0, worstFrameMs: 0, drawCalls: 0, triangles: 0 };
  (window as unknown as { __toybot: typeof stats }).__toybot = stats;
  let last = performance.now(),
    frames = 0,
    fpsAt = last;
  return (now: number, screen: string, view: () => HasRenderer): number => {
    const dt = Math.max(0, Math.min(0.1, (now - last) / 1000));
    if (stats.startupMs) stats.worstFrameMs = Math.max(stats.worstFrameMs, now - last);
    last = now;
    if (!stats.startupMs) stats.startupMs = Math.round(now); // ページを開いてから最初の描画まで
    frames++;
    if (now - fpsAt >= 1000) {
      stats.fps = Math.round((frames * 1000) / (now - fpsAt));
      const info = view().renderer.info.render;
      stats.drawCalls = Math.max(stats.drawCalls, info.calls);
      stats.triangles = Math.max(stats.triangles, info.triangles);
      frames = 0;
      fpsAt = now;
      if (show)
        el.textContent = `${stats.fps} fps · start ${stats.startupMs} ms · ${stats.drawCalls} calls · ${screen}`;
    }
    return dt;
  };
}
