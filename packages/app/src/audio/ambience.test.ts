import { describe, expect, it } from 'vitest';
import { GAME_DATA } from '@toybot/data';
import { ambienceFor, STAGE_AMB } from './ambience';

describe('場の環境音', () => {
  it('どの場にも環境音がある（場を足したら ambience.ts にも足す）', () => {
    for (const k of Object.keys(GAME_DATA.stages)) expect(STAGE_AMB[k], k).toBeTruthy();
  });
  it('時間帯で外の音を入れ替える: 昼は鳥、夕方は鳥を下げて虫、夜は虫だけ', () => {
    const files = (m: number) => ambienceFor('open', m).map((l) => l.file);
    expect(files(0)).toEqual(['clock', 'birds']);
    expect(files(1)).toEqual(['clock', 'birds', 'crickets']);
    expect(files(2)).toEqual(['clock', 'crickets']);
    expect(files(3)).toEqual(files(0));
    expect(ambienceFor('open', 1)[1].gain).toBeLessThan(ambienceFor('open', 0)[1].gain);
    // 外の音がない場でも、夜は虫を小さく
    expect(ambienceFor('factory', 2).map((l) => l.file)).toContain('crickets');
    expect(ambienceFor('nowhere').map((l) => l.file)).toEqual(['clock']);
  });
});
