import { afterEach, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA } from '@toybot/data';
import { simWithChipReview } from '@toybot/engine';
import { getLang, setLang } from './i18n';
import { recordOf } from './match-record';
import { keepReview, lastChip, lastUse, reviewForMatch, reviewView } from './review';

// 縮まないマップ。1枚目は条件が合わず、同じ内容の2枚目と3枚目のうち2枚目だけが選ばれる。
const move = { if: 'always', do: 'approach' };
const mv = [{ if: 'shrink', do: 'hold' }, move, { ...move }];
const a = { ...DEFAULT_BUILD, sub: 'none', chips: { mv, at: [], df: [] } };
const b = DEFAULT_BUILD;
const { result, unused } = simWithChipReview(GAME_DATA, a, b, 'open', 7);
const { rec, stats } = recordOf(result, { a, b, stage: 'open', seed: 7 });
const review = () => reviewForMatch(rec, true, stats[0].stop, unused)!;
const lang = getLang();

afterEach(() => {
  keepReview(null);
  if (getLang() !== lang) setLang(lang);
  vi.unstubAllGlobals();
});

it('条件が合わない札と、使えたが上の札に譲った札を区別し、選ばれた札に理由を付けない', () => {
  const rv = review();
  const [never, first, second] = rv.chips;
  expect(never).toMatchObject({ n: 0, share: 0, unused: { reason: 'condition', matched: 0 } });
  expect(first.share).toBeGreaterThan(0);
  expect(first.unused).toBeUndefined();
  expect(second).toMatchObject({ n: 2, share: 0, unused: { reason: 'priority', by: 1 } });
  expect(second.unused!.count).toBeGreaterThan(0);
  const rows = reviewView(rv, b).chips;
  expect(rows[1].text).toBe(rows[2].text);
  expect(rows[1].reason).toBeUndefined();
  expect(rows[2].reason).toBeDefined();
});

it('同じ試合の理由を日英で表示し、優先された2枚目を画面の番号で案内する', () => {
  const rv = review();
  vi.stubGlobal('document', { documentElement: { lang } });
  setLang('ja');
  const ja = reviewView(rv, b).chips;
  expect(ja[0].reason!.short).toMatch(/条件/);
  expect(ja[0].reason!.detail).toMatch(/一度も/);
  expect(ja[2].reason!.short).toMatch(/優先/);
  expect(ja[2].reason!.detail).toMatch(/[2２②二]/);
  setLang('en');
  const en = reviewView(rv, b).chips;
  expect(en[0].reason!.short).toMatch(/condition/i);
  expect(en[0].reason!.detail).toMatch(/never matched/i);
  expect(en[2].reason!.short).toMatch(/first|priority/i);
  expect(en[2].reason!.detail).toMatch(/move\s*2.*priority/i);
});

it('ガレージでは同じ条件と行動の何枚目かで、出番と理由の両方を引き直す', () => {
  const rv = review();
  const earlier = [{ ...move, if: 'late' }, mv[0]];
  expect(lastChip('mv', move, earlier)).toBe(rv.chips[1]);
  expect(lastUse('mv', move, earlier)).toBe(rv.chips[1].share);
  const beforeSecond = [...earlier, { ...move }];
  expect(lastChip('mv', mv[2], beforeSecond)?.unused).toMatchObject({ reason: 'priority', by: 1 });
  expect(lastUse('mv', mv[2], beforeSecond)).toBe(0);
  expect(lastChip('mv', move, [...beforeSecond, mv[2]])).toBeUndefined();
  expect(lastUse('mv', move, [...beforeSecond, mv[2]])).toBeUndefined();
});

it('診断がない記録には前回の理由を流用せず、選択済みの番号に古い診断があっても無視する', () => {
  review();
  const plain = reviewForMatch(rec, true, stats[0].stop)!;
  expect(reviewView(plain, b).chips.every((c) => !c.reason)).toBe(true);
  expect(lastChip('mv', move, [move])?.unused).toBeUndefined();
  expect(lastUse('mv', move, [move])).toBe(0);
  const stale = reviewForMatch(rec, true, stats[0].stop, [{ ...unused[0], n: 1 }])!;
  expect(reviewView(stale, b).chips[1].reason).toBeUndefined();
  expect(lastChip('mv', move)?.unused).toBeUndefined();
});

it('観戦には診断を出さず、直前の自分の試合の理由と出番を保つ', () => {
  const rv = review();
  expect(reviewForMatch(rec, false, stats[0].stop, unused)).toBeNull();
  expect(lastChip('mv', move, [move])).toBe(rv.chips[2]);
  expect(lastUse('mv', move)).toBe(rv.chips[1].share);
});
