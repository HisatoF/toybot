import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_BUILD, GAME_DATA, LEAGUES, NPCS } from '@toybot/data';
import { stats } from '@toybot/engine';
import type { NextMatch } from './menu-panels';
import { setLang, t } from './i18n';
import { garageScout, leagueStage, rivalBrief, scoutCard } from './scout';

vi.mock('./menu-panels', () => ({ portrait: () => document.createElement('span') }));

const next = (beaten: number, league = LEAGUES[0]): NextMatch => ({
  league,
  beaten,
  opp: NPCS.find((npc) => npc.name === league.npcs[beaten])!,
  retry: false,
});

/** 実際に札を組み立て、WebGL を使う似顔絵だけ省いて文字と押した後の行き先を調べる。 */
const tags: HTMLButtonElement[] = [];
const find = (cls: string) => tags.find((n) => n.className.split(' ').includes(cls));
const go = () => ({ close: vi.fn(), tactics: vi.fn(), practice: vi.fn() });

beforeEach(() => {
  vi.stubGlobal('document', {
    documentElement: { lang: 'ja' },
    createElement() {
      const el = {
        className: '',
        textContent: '',
        append(...nodes: (Node | string)[]) {
          for (const n of nodes) el.textContent += typeof n === 'string' ? n : (n.textContent ?? '');
        },
        setAttribute() {},
        click() {
          if (!el.disabled) el.onclick?.call(el, {} as PointerEvent);
        },
      } as unknown as HTMLButtonElement;
      tags.push(el);
      return el;
    },
  });
});

afterEach(() => {
  tags.length = 0;
  setLang('ja');
  vi.unstubAllGlobals();
});

describe('次の相手の下見', () => {
  it.each([next(0), { ...next(1), league: null }])('初戦と全制覇後は下見だけにする', (n) => {
    scoutCard(n, go());
    expect(find('scquestion')).toBeUndefined();
    expect(find('scactions')).toBeUndefined();
  });

  it.each(['ja', 'en'] as const)('入口は「相手を見る」だけで、下見の装備は同じ書式にする（%s）', (lang) => {
    setLang(lang);
    const questions = ['scoutLaserAsk', 'scoutMineAsk', 'scoutWindupAsk', 'scoutArmorAsk'] as const;
    for (const [i, question] of questions.entries()) {
      tags.length = 0;
      const n = next(i + 1);
      leagueStage(n, DEFAULT_BUILD, false, vi.fn());
      expect(find('vscout')?.textContent).toBe(t('scoutBtn'));
      expect(find('scquestion')).toBeUndefined();
      scoutCard(n, go());
      const range = stats(GAME_DATA, n.opp).p.main.range;
      expect(find('scquestion')?.textContent).toBe(t(question).replace('{r}', String(range)));
      const gear = tags.filter((el) => el.className.split(' ').includes('scpart'));
      expect(gear.length).toBeGreaterThan(0);
      for (const el of gear) expect(el.className).toBe('scpart');
    }
  });

  it('前半の 2 つのリーグは、最初の 1 戦のほかの全員に、主武器と問いかけが出る（ADR-308）', () => {
    for (const lang of ['ja', 'en'] as const) {
      setLang(lang);
      for (const lg of LEAGUES.slice(0, 2))
        lg.npcs.forEach((name, i) => {
          tags.length = 0;
          const row = rivalBrief(next(i, lg));
          if (lg === LEAGUES[0] && i === 0) return expect(row).toBeUndefined();
          expect(row?.textContent, name).toMatch(/[？?]$/);
          expect(row!.textContent, name).not.toMatch(/\{|undefined/);
        });
    }
    expect(
      rivalBrief(
        next(
          0,
          LEAGUES.find((l) => l.stars),
        ),
      ),
    ).toBeUndefined();
  });

  it('敵の名前や作戦が同じでも、地雷を外すと地雷の案内は出ない', () => {
    const n = next(2);
    scoutCard({ ...n, opp: { ...n.opp, device: 'none' } }, go());
    expect(find('scquestion')).toBeUndefined();
  });

  it('下見を開くだけでは練習も編集も始まらず、選んだ操作だけが呼ばれる', () => {
    const n = next(1);
    const actions = go();
    leagueStage(n, DEFAULT_BUILD, false, () => scoutCard(n, actions));
    find('vscout')!.click();
    expect(actions.practice).not.toHaveBeenCalled();
    expect(actions.tactics).not.toHaveBeenCalled();
    expect(find('scnote')?.textContent).toBe(t('practiceNote'));
    find('scpractice')!.click();
    expect(actions.practice).toHaveBeenCalledOnce();
    expect(actions.tactics).not.toHaveBeenCalled();
  });

  it('重量超過では理由を出し、練習は止めても作戦は開ける', () => {
    const n = next(0, LEAGUES[1]);
    const actions = go();
    garageScout(n, false, () => scoutCard(n, { ...actions, practice: undefined })).click();
    expect(find('scpractice')?.disabled).toBe(true);
    expect(find('scnote')?.textContent).toBe(t('overW'));
    find('sctactics')!.click();
    expect(actions.tactics).toHaveBeenCalledOnce();
  });
});
