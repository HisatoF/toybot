import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD } from '@toybot/data';
import { getLang, setLang, t } from './i18n';
import * as menuPanels from './menu-panels';
import { renderResult, resultActions, resultRows, type ResultInfo, type SideStats } from './result';
import { findings } from './result-tuning';
import type { ReviewView } from './review';

describe('試合の次の一手', () => {
  const leave = () => {};
  const replay = () => {};
  const again = () => {};
  const league = { mine: true, rematch: 'loss' } as const;
  const lang = getLang();
  afterEach(() => {
    if (getLang() !== lang) setLang(lang);
    vi.unstubAllGlobals();
  });

  it('勝ったら次の試合が最後の主ボタン。再生とガレージは表示順で先に来る', () => {
    const actions = resultActions({ ...league, win: 0 }, leave, replay, again);
    expect(actions.map((a) => a.label)).toEqual([t('replay'), t('rebuild'), t('nextMatch')]);
    expect(actions.map((a) => a.run)).toEqual([replay, leave, again]);
  });

  it.each([-1, 1] as const)('リーグで勝てなければ再挑戦と明示して、組み直しを優先する（win=%i）', (win) => {
    const actions = resultActions({ ...league, win }, leave, replay, again);
    expect(actions.map((a) => a.label)).toEqual([t('replay'), t('retry'), t('rebuild')]);
    expect(actions.map((a) => a.run)).toEqual([replay, again, leave]);
  });

  it('直し方を提案できるときだけ、その手順を主ボタンにする', () => {
    const fix = vi.fn();
    const coach = { text: '作戦', btn: { label: t('coachFix'), run: fix } };
    const actions = resultActions({ ...league, win: 1, coach }, leave, replay, again);
    expect(actions.map((a) => a.key)).toEqual(['replay', 'again', 'next', 'fix']);
    expect(actions.map((a) => a.icon ?? a.key)).toEqual(['replay', 'retry', 'garage', 'fix']);
    expect(fix).not.toHaveBeenCalled();
    actions.at(-1)!.run();
    expect(fix).toHaveBeenCalledOnce();
  });

  it('練習は勝っても同じ相手と練習、フリーは次の試合。英語でも区別する', () => {
    vi.stubGlobal('document', { documentElement: { lang } });
    setLang('en');
    const practice = resultActions({ mine: true, win: 0, rematch: 'always' }, leave, replay, again);
    const free = resultActions({ mine: true, win: 1 }, leave, replay, again);
    expect(practice.at(-1)?.label).toBe('Practice again');
    expect(free[1].label).toBe('Next match');
    expect(practice.at(-1)?.run).toBe(free[1].run);
  });

  it.each([
    ['ja', '一度も選ばれず', '選ばれ'],
    ['en', 'never selected', 'selected'],
  ] as const)('作戦の内訳とガレージは札が選ばれた時間を示す（%s）', (locale, idle, selected) => {
    vi.stubGlobal('document', { documentElement: { lang } });
    setLang(locale);
    expect(t('rvIdle')).toBe(idle);
    for (const key of ['rvChips', 'rvUnused', 'rvActive', 'chipUseHelp'] as const) expect(t(key)).toContain(selected);
  });

  it('観戦には再挑戦を出さず、専用の戻り先があればそちらを使う', () => {
    for (const mine of [true, false]) {
      const actions = resultActions({ mine, win: 1, back: '大会へ' }, leave, replay, again);
      expect(actions.map((a) => a.label)).toEqual([t('replay'), '大会へ']);
      expect(actions.at(-1)?.icon).not.toBe('garage');
      expect(actions.at(-1)?.run).toBe(leave);
    }
    expect(resultActions({ mine: false, win: 0 }, leave, replay, again).map((a) => a.label)).toEqual([
      t('replay'),
      t('next'),
    ]);
  });
});

describe('振り返りから整備へ', () => {
  const chips: ReviewView['chips'] = [
    { key: 'mv', n: 0, role: '移動', text: 'A', share: 0.003 },
    { key: 'mv', n: 1, role: '移動', text: 'B', share: 0.9 },
    { key: 'df', n: 0, role: '防御', text: 'C', share: 0 },
  ];
  it('被ダメージと発射数の割合を分け、一度も選ばれなかった作戦の役割と位置を保つ', () => {
    const facts = findings({
      hurt: [{ name: 'A', share: 0.67 }],
      chips,
      stop: [
        { kind: 'hit', name: 'hit', share: 0.6 },
        { kind: 'miss', name: 'wall', share: 0.23 },
        { kind: 'idle', name: 'far', share: 0.85 },
      ],
    });
    expect(facts.map((f) => f.target)).toEqual([
      { tab: 'chassis' },
      { tab: 'arms' },
      { tab: 'chips', role: 'df', n: 0 },
    ]);
    expect(facts[0].caption).toBe(t('rvDamageShare').replace('{0}', '67%'));
    expect(facts[1].caption).toBe(t('rvShotShare').replace('{0}', '23%'));
    expect(facts[2].caption).toBe(t('rvUnused'));
    expect(facts[2].text).toBe('C');
  });
  it('一瞬でも使われていれば出番なしにせず、最も長く使った作戦を選ぶ', () => {
    const facts = findings({ hurt: [], chips: chips.slice(0, 2), stop: [{ kind: 'idle', name: 'far', share: 0.23 }] });
    expect(facts[0].caption).toBe(t('rvTimeShare').replace('{0}', '23%'));
    expect(facts[1].caption).toBe(t('rvActive').replace('{0}', '90%'));
    expect(facts[1].target).toEqual({ tab: 'chips', role: 'mv', n: 1 });
    expect(findings({ hurt: [], chips: [] })).toEqual([]);
  });
});

describe('左右の成績の比較', () => {
  const empty: SideStats = { dealt: 0, hits: 0, shots: 0, chain: 0, reads: 0 };
  it('表示の数が同じなら強調しない。命中率は絶対値、連続HITは両者の最大値で比べる', () => {
    const left = { ...empty, dealt: 100.1, hits: 1, shots: 3, chain: 8 };
    const right = { ...empty, dealt: 100.2, hits: 3, shots: 4, chain: 2 };
    const [damage, acc, chain] = resultRows([left, right]);
    expect(damage.left).toEqual(damage.right);
    expect(damage.left.lead).toBe(false);
    expect(acc.left).toEqual({ text: '33%', share: 0.33, lead: false });
    expect(acc.right).toEqual({ text: '75%', share: 0.75, lead: true });
    expect(chain.left.share).toBe(1);
    expect(chain.right.share).toBe(0.25);
  });
  it('発射や命中のない記録でも0の棒は塗らない', () => {
    for (const row of resultRows([empty, empty])) {
      expect(row.left.share).toBe(0);
      expect(row.right.share).toBe(0);
    }
  });
});

describe('結果の内訳とガレージの選択肢', () => {
  const lang = getLang();
  afterEach(() => {
    if (getLang() !== lang) setLang(lang);
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  function display(changes: Partial<ResultInfo> = {}, locale = lang) {
    class Node {
      className = '';
      textContent = '';
      innerHTML = '';
      children: Node[] = [];
      open?: boolean;
      onclick?: () => void;
      onanimationstart?: ((event: { target: Node; animationName: string }) => void) | null;
      dataset = {};
      style = { setProperty() {} };
      classList = { add() {} };
      attributes = new Map<string, string>();
      setAttribute(key: string, value: string) {
        this.attributes.set(key, value);
      }
      getAttribute(key: string) {
        return this.attributes.get(key);
      }
      get childElementCount() {
        return this.children.length;
      }
      contains(target: Node): boolean {
        return this === target || this.children.some((child) => child instanceof Node && child.contains(target));
      }
      append(...items: Node[]) {
        this.children.push(...items);
      }
      replaceChildren(...items: Node[]) {
        this.children = items;
      }
      createTHead() {
        return this;
      }
      createTBody() {
        return this;
      }
      insertRow() {
        return this;
      }
    }
    const nodes: Node[] = [];
    vi.stubGlobal('document', {
      documentElement: { lang },
      createElement() {
        const el = new Node();
        nodes.push(el);
        return el;
      },
    });
    setLang(locale);
    // 機体の描画は WebGL を使わず、画像のある試合とない記録の両方で結果カードを組み立てる。
    vi.spyOn(menuPanels, 'portrait').mockImplementation((_build, _side, cls) =>
      Object.assign(document.createElement('img'), { className: cls }),
    );
    const stats = { dealt: 10, hits: 1, shots: 2, chain: 1, reads: 0 };
    const edit = vi.fn();
    const root = new Node();
    renderResult(
      root as unknown as HTMLElement,
      {
        mine: true,
        win: 0,
        ko: false,
        names: ['A', 'B'],
        stats: [stats, stats],
        edit,
        review: {
          hurt: [{ name: 'A', share: 1 }],
          stop: [{ kind: 'miss', name: 'B', share: 0.5 }],
          chips: [{ role: '移動', key: 'mv', n: 2, text: 'C', share: 0 }],
        },
        ...changes,
      },
      vi.fn(),
      vi.fn(),
    );
    const all = (cls: string) => nodes.filter((el) => el.className.split(' ').includes(cls) && root.contains(el));
    return { edit, all, find: (cls: string) => all(cls)[0] };
  }

  it('打音は勝利の印が表に着地するときだけ一度鳴らす', () => {
    const onStamp = vi.fn();
    const { find } = display({ onStamp });
    const table = find('rstats')!;
    const start = (name: string, target = table) => table.onanimationstart?.({ target, animationName: name });
    start('medalLand', find('rmedal')!);
    start('medalPress', find('rmedal')!);
    start('cardIn');
    expect(onStamp).not.toHaveBeenCalled();
    start('medalPress');
    start('medalPress');
    expect(onStamp).toHaveBeenCalledOnce();
    expect(display({ onStamp, win: 1 }).find('rstats')!.onanimationstart).toBeFalsy();
  });

  it.each([
    ['ja', '戦闘結果', 'あなたの勝ち！', '勝利'],
    ['en', 'Battle results', 'You win!', 'WIN'],
  ] as const)(
    '自分が勝った1対1は左側だけに勝利メダルを表示し、読み上げは結果欄にまとめる（%s）',
    (locale, title, win, mark) => {
      const { find, all } = display({ machines: [DEFAULT_BUILD, DEFAULT_BUILD] }, locale);
      expect(find('rbig').textContent).toBe(title);
      expect(all('rface')).toHaveLength(2);
      const medals = all('rmedal');
      expect(medals).toHaveLength(1);
      const [medal] = medals;
      expect(find('ra').contains(medal)).toBe(true);
      expect(find('rb').contains(medal)).toBe(false);
      expect(medal.getAttribute('aria-hidden')).toBe('true');
      expect(medal.innerHTML).toMatch(/<svg\b/);
      expect(medal.innerHTML).toContain(mark);
      const region = find('rcard');
      expect(region.getAttribute('role')).toBe('region');
      expect(region.getAttribute('aria-label')).toContain(title);
      expect(region.getAttribute('aria-label')).toContain(win);
    },
  );

  it.each([
    [{ win: 1 }, 'あなたの負け'],
    [{ win: -1 }, '引き分け'],
    [{ mine: false, win: 0 }, 'Aの勝ち！'],
    [{ mine: false, win: 1 }, 'Bの勝ち！'],
    [{ team: true, win: 0 }, 'チームの勝ち！'],
    [{ team: true, win: 1 }, 'チームの負け…'],
    [{ team: true, win: -1 }, '引き分け'],
    [{ team: true, mine: false, win: 0 }, 'A チームの勝ち！'],
  ] as const)('負け・引き分け・観戦・チーム戦は従来の見出しでメダルを出さない %o', (changes, title) => {
    const machines = Array.from({ length: 'team' in changes && changes.team ? 4 : 2 }, () => DEFAULT_BUILD);
    const { find, all } = display({ ...changes, machines }, 'ja');
    expect(find('rbig').textContent).toBe(title);
    expect(all('rmedal')).toHaveLength(0);
  });

  it.each([
    ['ja', '勝利'],
    ['en', 'WIN'],
  ] as const)('機体画像のない記録でも左側に勝利の文字を残す（%s）', (locale, mark) => {
    const { find, all } = display({ machines: undefined }, locale);
    expect(all('rface')).toHaveLength(0);
    const medal = find('rmedal');
    expect(find('ra').contains(medal)).toBe(true);
    expect(medal.innerHTML).toMatch(new RegExp(`<text\\b[^>]*>\\s*${mark}\\s*</text>`));
  });

  it.each([0, 1, -1] as const)('勝敗 %i でも、内訳は閉じた状態で、グラフの後から編集先を選べる', (win) => {
    const { edit, find } = display({ win });
    const details = find('rview')!;
    expect(details.open).toBe(false);
    const notes = find('rtune')!;
    expect(details.children.slice(-2)).toEqual([find('rvcols'), notes]);
    expect(edit).not.toHaveBeenCalled();
    for (const link of notes.children) link.onclick?.();
    expect(edit.mock.calls).toEqual([[{ tab: 'chassis' }], [{ tab: 'arms' }], [{ tab: 'chips', role: 'mv', n: 2 }]]);
  });

  it.each([{ mine: false }, { team: true }, { back: '大会へ' }])(
    'ガレージ直行のない対戦では編集先を出さない %o',
    (changes) => {
      expect(display(changes).find('rtune')).toBeUndefined();
    },
  );
});
