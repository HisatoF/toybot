/**
 * デザインの見本ページの「試合の上の帯と結果カード」。
 * 結果カードは本番の renderResult をそのまま呼ぶ。上の帯は本番と同じ部品の形（.plate・.timer・.over）を並べ、
 * 頭上ゲージの置き場所は本番と同じ belowBand で決める（時間の真下に来た台のゲージが帯の下に下がる様子）。
 */
import { DEFAULT_BUILD, LEAGUES, NPCS } from '@toybot/data';
import { popRows } from './hud-pops';
import { statIcon } from './stat-icons';
import { gearRow } from './hud-gear';
import { belowBand, topBand } from './hud-layout';
import { t } from './i18n';
import { COACH_HINTS } from './i18n-coach';
import { clueOf, type CoachView } from './coach';
import { renderResult, type SideStats } from './result';
import { renderLeagueWin } from './league-win';
import { badgeCase } from './badge-row';
import { contributionView } from './contribution';
import { AIM_GUIDE_COLORS } from '@toybot/render';
import { nameTag, planCard } from './opening-art';
import { $, h } from './dom';

/** 上の帯（名札2つと時間）と、時間の真下に来た台の頭上ゲージ */
function band(): void {
  const root = $('dsBand');
  root.replaceChildren();
  for (const [side, name] of [
    ['a', 'マイマシン'],
    ['b', 'ハネカエシ'],
  ]) {
    const plate = h('div', 'plate ' + side, '', root);
    h('div', 'name', name, plate);
    const k = side === 'a' ? 0 : 1;
    const icons = gearRow(h('div', 'gear', '', plate), NPCS.find((npc) => npc.name === name) ?? NPCS[k], k);
    if (k === 0 && icons.length) {
      icons[0].el.classList.add('cool');
      icons[0].el.style.setProperty('--cd', '0.42');
    }
  }
  const timer = h('div', 'timer', '36', root);
  const over = h('div', 'over b', '', root);
  const g = h('div', 'ohp', '', over);
  const track = h('div', 'track', '', g);
  h('b', '', '', track).style.width = '62%';
  h('i', '', '', track).style.width = '48%';
  h('div', 'onum', '192', g);
  // 台は時間の真下（帯に潜る高さ）にいる想定。置き場所は本番と同じ計算で帯の下へ
  requestAnimationFrame(() => {
    const bands = [topBand(timer, true)];
    const x = timer.offsetLeft + 30;
    over.style.left = `${x}px`;
    over.style.top = `${belowBand(x, 40, over.offsetWidth, over.offsetHeight, bands)}px`;
  });
}

/** 結果カード（自分の試合で勝ち: ボタン3つ。英語の長い言葉でもはみ出さない） */
function result(opened = false): void {
  // 負けた直後は手がかりだけ。押すと、この見本でも直し方に替わる（ADR-307）
  const answer = { text: COACH_HINTS['モチモチ号']!.ja, btn: { label: '付けて再戦', run: () => {} } };
  const coach: CoachView = opened
    ? answer
    : { text: clueOf('モチモチ号', DEFAULT_BUILD), answer, open: () => result(true) };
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
      machines: [DEFAULT_BUILD, NPCS.find((n) => n.name === 'ハネカエシ')!],
      stage: 'blocks',
      seconds: 23.4,
      rematch: 'loss',
      stats: [s(411, 27, 50, 26, 0), s(468, 38, 48, 2, 3)],
      note: '昇格まで 4人',
      gain: { coins: 60, drop: { id: 0, slot: 'sub', part: 'net', opts: ['saki', 'kaeshi'] }, rewards: [] },
      wearer: { build: () => DEFAULT_BUILD, equip: () => {} },
    },
    () => {},
    () => {},
    () => {},
  );
  // リーグ優勝の札（ADR-299・311）。上半分は、本番では表彰台の場面が見える
  renderLeagueWin(
    $('dsLeagueWin'),
    { cleared: LEAGUES[3], next: LEAGUES[4], rewards: ['chassis.teleport', 'sub.hack', 'col.copper'] },
    DEFAULT_BUILD,
    { build: () => DEFAULT_BUILD, equip: () => {} },
    () => {},
  );
  // バッジのケース（ADR-312・313）: まだ空・1 つ取った直後・4 つそろい・2 周目の途中（金のふち 2 つ）・金が 4 つ
  const cases = [badgeCase(0), badgeCase(1, true), badgeCase(4), badgeCase(6, true), badgeCase(8)];
  $('dsBadges').replaceChildren(...cases.flatMap((c) => [c, ' ']));
  // 負け＋案内（ADR-178）: 黄の札の一言と、大きなボタン「付けて再戦」
  renderResult(
    $('dsResultCoach'),
    {
      win: 1,
      ko: true,
      mine: true,
      names: ['マイマシン', 'モチモチ号'],
      machines: [DEFAULT_BUILD, NPCS.find((n) => n.name === 'モチモチ号')!],
      stage: 'open',
      seconds: 19.8,
      rematch: 'loss',
      edit: () => {},
      stats: [s(212, 18, 44, 6, 0), s(400, 21, 30, 4, 1)],
      note: '昇格まで 3人',
      coach,
      // 振り返り: 何に削られたか・攻撃が止められた所（ADR-237）・作戦の働き
      review: {
        contribution: contributionView(
          DEFAULT_BUILD,
          {
            dealt: { main: 140, sub: 72, device: 0, legs: 0, other: 0 },
            placed: 0,
            deviceHits: 0,
            guarded: 47,
            armored: 31,
            enemyArmor: 0,
            enemyMainArmor: 0,
            readBonus: 0,
          },
          212,
        ),
        hurt: [
          { name: 'とりもちネット', share: 0.58 },
          { name: 'ポップブラスター', share: 0.42 },
        ],
        stop: [
          { kind: 'hit', name: t('rvsHit'), share: 0.41 },
          { kind: 'miss', name: t('rvsRange'), share: 0.27 },
          { kind: 'miss', name: t('rvsOut'), share: 0.14 },
          { kind: 'cut', name: t('rvsCut'), share: 0.22 },
          { kind: 'idle', name: t('rvsFar'), share: 0.36 },
        ],
        chips: [
          { role: t('roleMv'), key: 'mv', n: 0, text: '敵が射程外 → 接近する', share: 0.62 },
          { role: t('roleMv'), key: 'mv', n: 1, text: '常に → 射程を保つ', share: 0.38 },
          { role: t('roleDf'), key: 'df', n: 0, text: '敵が近い → シールド', share: 0 },
        ],
      },
      reviewOpen: true,
    },
    () => {},
    () => {},
    () => {},
  );
}

/** 本番の記録と同じ形式で、命中とジャスト防御の合図を並べる。 */
function readPops(): void {
  const root = $('dsPops');
  root.replaceChildren();
  const examples = [
    { hit: true, dmg: 7 },
    { hit: true, dmg: 21 },
    { hit: true, dmg: 42 },
    { hit: true, dmg: 3, ar: true },
    { hit: true, dmg: 6, g: true },
    { hit: true, dmg: 0, g: true },
    { read: true, just: 'guard' },
    { read: true, just: 'dodge' },
    { hit: true, crit: true, rd: true, dmg: 38 },
  ] as const;
  for (const v of popRows(examples.map((e, f) => ({ e: { f, from: 0, tx: 0, ty: 0, ...e } })))) {
    const p = h('span', `pop${v.size >= 20 ? ' big' : ''}`, v.text, root);
    if (v.shield) p.insertAdjacentHTML('afterbegin', statIcon('armor', v.size));
    p.style.cssText = `position:static;transform:none;display:inline-block;margin:6px 14px;color:${v.color};font-size:${v.size}px`;
  }
}

/** 開発用の主武器の向きのガイド（ADR-228）: 扇の内（黄）と外（灰）を上から見た図で並べる */
function aimGuide(): void {
  const root = $('dsAimGuide');
  const one = (ok: boolean, foeDeg: number, label: string) => {
    const col = ok ? AIM_GUIDE_COLORS.in : AIM_GUIDE_COLORS.out,
      R = 70,
      a = (60 * Math.PI) / 180,
      f = (foeDeg * Math.PI) / 180,
      pt = (r: number, ang: number) => `${(90 + Math.cos(ang) * r).toFixed(1)} ${(90 + Math.sin(ang) * r).toFixed(1)}`;
    const box = h('figure', '', '', root);
    box.style.cssText = 'display:inline-block;margin:6px 14px;text-align:center';
    box.insertAdjacentHTML(
      'afterbegin',
      `<svg width="180" height="180" viewBox="0 0 180 180" role="img" aria-label="${label}">` +
        `<path d="M90 90 L${pt(R, -a)} A${R} ${R} 0 0 1 ${pt(R, a)} Z" fill="${col}" fill-opacity="0.18"/>` +
        `<line x1="90" y1="90" x2="${pt(R, 0).split(' ')[0]}" y2="90" stroke="${col}" stroke-width="5"/>` +
        `<line x1="90" y1="90" x2="${pt(60, f).split(' ')[0]}" y2="${pt(60, f).split(' ')[1]}" stroke="#fff" stroke-width="1.5"/>` +
        `<circle cx="90" cy="90" r="14" fill="#3B6FE0"/><circle cx="${pt(60, f).split(' ')[0]}" cy="${pt(60, f).split(' ')[1]}" r="12" fill="#E0503B"/>` +
        `</svg>`,
    );
    h('figcaption', '', label, box);
  };
  one(true, 25, '扇の内（振れる）');
  one(false, 110, '扇の外（腕が置いていかれている）');
}

band();
// 始まりと初勝利の場面の部品: 名札・手がかりの札・作戦の札・人形のせりふ（opening.css）
$('dsOpening').append(
  nameTag(t('slotMain'), 'ポップブラスター'),
  nameTag('', t('opKey')),
  h('div', 'optag ophint', t('opFit')),
);
$('dsOpening').append(planCard('near'), planCard('far'), h('p', 'fwsay on', t('fwThanks')));
result();
readPops();
aimGuide();
