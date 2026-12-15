import { FrameProfile, type ProfileReport, type RenderSource } from './frame-profile';

type Views = Record<'battle' | 'title' | 'garage', { view: RenderSource }>;

/** Electron の起動点検でも読む 5 項目は、URL によらず公開する。 */
export function devStats(el: HTMLElement, dev: boolean, perf: boolean, views: Views) {
  el.hidden = !dev && !perf;
  const stats = { startupMs: 0, fps: 0, worstFrameMs: 0, drawCalls: 0, triangles: 0 };
  (window as unknown as { __toybot: typeof stats }).__toybot = stats;
  const profile = perf ? new FrameProfile(panel(el, stats)) : undefined;
  let last = performance.now(),
    frames = 0,
    fpsAt = last,
    skip = true;

  function interrupt() {
    skip = true;
    profile?.interrupt();
  }
  document.addEventListener('visibilitychange', interrupt);
  window.addEventListener('pagehide', interrupt);

  return {
    profile,
    begin(now: number) {
      const ms = now - last;
      last = now;
      if (!stats.startupMs) stats.startupMs = Math.round(now);
      if (skip) {
        fpsAt = now;
        frames = 0;
        skip = false;
      } else {
        stats.worstFrameMs = Math.max(stats.worstFrameMs, ms);
        frames++;
      }
      if (now - fpsAt >= 1000) {
        stats.fps = Math.round((frames * 1000) / (now - fpsAt));
        frames = 0;
        fpsAt = now;
      }
      if (profile && !document.hidden) profile.begin(now);
      // 再生・入力に渡す秒数だけ上限を設ける。
      return Math.max(0, Math.min(0.1, ms / 1000));
    },
    end(screen: string) {
      const view = screen === 'garage' || screen === 'battle' || screen === 'title' ? views[screen].view : undefined;
      const info = view?.renderer.info.render;
      if (info) {
        stats.drawCalls = Math.max(stats.drawCalls, info.calls);
        stats.triangles = Math.max(stats.triangles, info.triangles);
      }
      if (profile) {
        if (!document.hidden) profile.end(screen, view);
      } else if (dev && !frames) {
        el.textContent = `${stats.fps} fps · start ${stats.startupMs} ms · ${stats.drawCalls} calls · ${screen}`;
      }
    },
  };
}

/** 計測表示だけで遊びの入力を奪わない。開閉用の小さな見出しだけタップ可能。 */
function panel(el: HTMLElement, stats: { startupMs: number; perf?: ProfileReport }) {
  const toggle = document.createElement('button');
  const detail = document.createElement('div');
  el.className = 'perf';
  el.append(detail, toggle);
  detail.hidden = true;
  toggle.type = 'button';
  toggle.setAttribute('aria-expanded', 'false');
  toggle.onkeydown = (e) => {
    if (e.code === 'Space' || e.code === 'Enter') e.stopPropagation();
  };
  toggle.onclick = (e) => {
    detail.hidden = !detail.hidden;
    toggle.setAttribute('aria-expanded', String(!detail.hidden));
    if (e.detail) toggle.blur();
  };
  return (report: ProfileReport) => {
    stats.perf = report;
    const { phase, stage, seed, width, height, recent: r, match: m } = report;
    const lines = [`${phase.toUpperCase()}   ${width ? width + ' × ' + height : '2D'}`];
    const settled = phase === 'paused' || phase === 'finish' || phase === 'result';
    const focus = settled ? m : r;
    toggle.textContent = focus
      ? `${settled ? 'MATCH  ' : ''}${Math.round(focus.fps)} fps · p95 ${focus.p95Ms} ms`
      : phase + ' …';
    if (r) {
      lines.push(
        `1s   >25 ms  ${r.slow}/${r.frames}   max ${r.worst.ms} ms`,
        `Peak  ${r.peakCalls} calls   ${r.peakTriangles} tris`,
        `CPU   ${r.cpuMs} ms` + (stage ? `   3D ${r.drawMs}   HUD ${r.hudMs}` : ''),
      );
    }
    if (m) {
      const w = m.worst;
      lines.push(
        `\nMATCH   ${stage}   #${seed}`,
        `${m.fps} fps   p95 ${m.p95Ms} ms   >25 ms  ${m.slow}/${m.frames}`,
        `Peak  ${m.peakCalls} calls   ${m.peakTriangles} tris`,
        `Worst  ${w.ms} ms   @ ${w.seconds} s  ×${w.speed}`,
        `CPU   ${w.cpuMs} ms   3D ${w.drawMs}   HUD ${w.hudMs}`,
        `      ${w.calls} calls   ${w.triangles} tris`,
      );
    }
    detail.textContent = lines.join('\n');
  };
}
