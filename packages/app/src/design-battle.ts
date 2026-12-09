/**
 * デザインの見本ページの「試合の上の帯と結果カード」。
 * 結果カードは本番の renderResult をそのまま呼ぶ。上の帯は本番と同じ部品の形（.plate・.timer・.over）を並べ、
 * 頭上ゲージの置き場所は本番と同じ belowBand で決める（時間の真下に来た台のゲージが帯の下に下がる様子）。
 */
import { GAME_DATA, NPCS } from '@toybot/data';
import type { BattleRecord } from '@toybot/record';
import { Cutin, CUTIN } from './battle-cutin';
import { fillIntro } from './battle-intro';
import { belowBand, READ_POPS } from './hud';
import { t } from './i18n';
import { COACH_HINTS } from './i18n-coach';
import { renderResult, type SideStats } from './result';

const $ = (id: string) => document.getElementById(id)!;
function h(tag: string, cls = '', text = '', parent?: HTMLElement): HTMLElement {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (text) e.textContent = text;
  parent?.append(e);
  return e;
}

/** 上の帯（名札2つと時間）と、時間の真下に来た台の頭上ゲージ */
function band(): void {
  const root = $('dsBand');
  root.replaceChildren();
  const plate = (side: 'a' | 'b', name: string) => h('div', 'name', name, h('div', `plate ${side}`, '', root));
  plate('a', 'マイマシン');
  plate('b', 'ハネカエシ');
  const timer = h('div', 'timer', '36', root);
  const over = h('div', 'over b', '', root);
  const g = h('div', 'ohp', '', over);
  const track = h('div', 'track', '', g);
  h('b', '', '', track).style.width = '62%';
  h('i', '', '', track).style.width = '48%';
  h('div', 'onum', '192', g);
  // 台は時間の真下（帯に潜る高さ）にいる想定。置き場所は本番と同じ計算で帯の下へ
  requestAnimationFrame(() => {
    const base = root.getBoundingClientRect();
    const r = timer.getBoundingClientRect();
    const bands = [{ l: r.left - base.left, r: r.right - base.left, b: r.bottom - base.top + 6 }];
    const x = r.left - base.left + r.width / 2 + 30;
    over.style.left = `${x}px`;
    over.style.top = `${belowBand(x, 40, over.offsetWidth, over.offsetHeight, bands)}px`;
  });
}

/** 結果カード（自分の試合で勝ち: ボタン3つ。英語の長い言葉でもはみ出さない） */
function result(): void {
  const s = (dealt: number, hits: number, shots: number, chain: number, reads: number): SideStats => ({
    dealt,
    hits,
    shots,
    chain,
    reads,
  });
  renderResult(
    $('dsResult'),
    {
      win: 0,
      ko: true,
      mine: true,
      names: ['マイマシン', 'ハネカエシ'],
      stats: [s(411, 27, 50, 26, 0), s(468, 38, 48, 2, 3)],
      note: '+60 コイン · 昇格まで 4人',
    },
    () => {},
    () => {},
    () => {},
  );
  // 負け＋案内（ADR-178）: 黄の札の一言と、大きなボタン「付けて再戦」
  renderResult(
    $('dsResultCoach'),
    {
      win: 1,
      ko: true,
      mine: true,
      names: ['マイマシン', 'モチモチ号'],
      stats: [s(212, 18, 44, 6, 0), s(400, 21, 30, 4, 1)],
      note: '昇格まで 3人',
      coach: { text: COACH_HINTS['モチモチ号']!.ja, btn: { label: '付けて再戦', run: () => {} } },
    },
    () => {},
    () => {},
    () => {},
  );
}

/** 読みの流れの文字の合図（本番と同じ色と大きさ。読み勝ちの一段下に撃ち返し、続く命中が読みクリティカル） */
function readPops(): void {
  const root = $('dsPops');
  root.replaceChildren();
  for (const [k, v] of Object.entries(READ_POPS)) {
    const p = h(
      'span',
      `pop${v.size >= 20 ? ' big' : ''}`,
      k === 'readCritPop' ? `${t(k)} -38` : t(k as 'readWin'),
      root,
    );
    p.style.cssText = `position:static;transform:none;display:inline-block;margin:6px 14px;color:${v.color};font-size:${v.size}px`;
  }
}

/**
 * 戦闘開始のカットイン（本番の VS の札 fillIntro と Cutin をそのまま呼び、繰り返し流す。音は鳴らさない）。
 * 札が滑り込んでから 0.8 秒後にカットインが始まる
 */
function cutins(): void {
  const root = $('dsCutin');
  const card = h('div', '', '', h('div', 'ds-cutin', '', root));
  card.id = 'intro';
  const [a, b] = [NPCS[0], NPCS[1]];
  const rec = { input: { a, b, stage: Object.keys(GAME_DATA.stages)[0] } } as unknown as BattleRecord;
  const cut = new Cutin();
  const LEAD = 0.8,
    LOOP = LEAD + CUTIN + 0.8;
  let t0 = -1;
  const frame = (now: number) => {
    if (!card.isConnected) return;
    const s = (now - t0) / 1000 - LEAD;
    if (t0 < 0 || s > LOOP - LEAD) {
      t0 = now;
      fillIntro(card, rec, [a.name, b.name], 0);
      cut.attach(card, a, b);
    } else cut.draw(s);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

band();
result();
readPops();
cutins();
