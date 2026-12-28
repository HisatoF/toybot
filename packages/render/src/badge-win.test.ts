import { afterEach, describe, expect, it, vi } from 'vitest';
import * as THREE from 'three';
import { BADGE_KEYS, isGold, type BadgeKey } from './badge';
import { BADGE_R } from './badge-case';
import { FIT, LEAGUE_WIN, LeagueWinView, fitAt, type LeagueShow } from './league-win';
import { fxMotion } from './motion';
import { cupOnDesk } from './room';
import { STEPS } from './room-cup';
import { FRAMES, Outside, TIN, face, guest, stage } from '../test/story-stage';

vi.mock('./tex', async (original) => ({
  ...(await original<typeof import('./tex')>()),
  paint: () => new THREE.Texture(),
  shadeTex: () => new THREE.Texture(),
  glowTex: () => new THREE.Texture(),
  ringTex: () => new THREE.Texture(),
  standTex: () => new THREE.Texture(),
  sootTex: () => new THREE.Texture(),
}));
afterEach(() => (fxMotion.calm = false));

describe('優勝の場面で、バッジをケースにはめる（ADR-312・313）', () => {
  const SHOWS: Record<string, { show: LeagueShow; foe: string; badge: BadgeKey; map: string }> = {
    ブリキ: { show: { step: 3, crown: false, guests: [] }, foe: 'ドッカン', badge: 'tin', map: 'open' },
    ゼンマイ: { show: { step: 2, crown: false, guests: [] }, foe: 'アチチ', badge: 'windup', map: 'blocks' },
    ラジコン: {
      show: { step: 2, crown: false, guests: [], guard: guest('ボウソウ') },
      foe: 'ヤマナリ',
      badge: 'rc',
      map: 'corridor',
    },
    チャンピオン: { show: { step: 1, crown: true, guests: [] }, foe: 'ボウソウ', badge: 'champ', map: 'desk' },
    '2 周目のはじめ': {
      show: { step: 1, crown: true, guests: [guest('ドッカン改')] },
      foe: 'ドッカン改',
      badge: 'tin2',
      map: 'factory',
    },
    '2 周目の 3 つ目': {
      show: { step: 1, crown: true, guests: ['ドッカン改', 'アチチ改', 'ヤマナリ改'].map(guest) },
      foe: 'ヤマナリ改',
      badge: 'rc2',
      map: 'corridor',
    },
    '2 周目の終わり': {
      show: { step: 1, crown: true, guests: ['ドッカン改', 'アチチ改', 'ヤマナリ改', 'ボウソウ改'].map(guest) },
      foe: 'ボウソウ改',
      badge: 'champ2',
      map: 'desk',
    },
  };
  it.each(Object.entries(SHOWS))(
    '%s: 倒れた相手から浮き上がり、ケースの同じくぼみにはまる。ケースは帯の内側に見える',
    (_, { show: plain, foe, badge, map }) => {
      const show = { ...plain, badge };
      const badges = BADGE_KEYS.filter((k) => isGold(badge) || k !== badge);
      const out = new Outside();
      for (const me of FRAMES)
        for (const aspect of [1.73, 1.42]) {
          const v = new LeagueWinView(show);
          const s = stage(v, { ...TIN, badges, badge }, { me, map, aspect, foe });
          const slot = new THREE.Vector3().setFromMatrixPosition(s.story.slot(badge));
          const medal = v.badge!;
          const fit = fitAt(show) + FIT.long;
          s.at(0);
          expect(s.story.worn?.badge.visible ?? false).toBe(false);
          expect(medal.position.distanceTo(slot)).toBeGreaterThan(200);
          // 台へ跳んだ後（金のバッジは、相手がお祝いに来た後）は、ケースにはまるまでずっと見えている
          for (let t = LEAGUE_WIN.say + (isGold(badge) ? 1.5 : 0); t < fit + 0.4; t += 0.05) {
            s.at(t);
            const top = medal.position.clone().setY(medal.position.y + BADGE_R);
            out.check(`バッジ ${me} ${aspect} ${t.toFixed(2)}`, s.see(top));
          }
          s.at(fit + 0.4);
          for (const key of BADGE_KEYS) {
            const q = s.see(new THREE.Vector3().setFromMatrixPosition(s.story.slot(key)));
            out.check(`くぼみ ${key} ${me} ${aspect}`, q);
          }
          // はまったくぼみは、手前の仲間に隠れない（人形の頭・紙ふぶき・光の柱は数えない）
          const ray = new THREE.Raycaster(s.camera.position, slot.clone().sub(s.camera.position).normalize());
          ray.camera = s.camera;
          const cars = [...v.guests, ...(v.guard ? [v.guard] : [])].map((a) => a.rig.body);
          cars.push(s.rigs[0].body);
          cars.forEach((c) => c.updateWorldMatrix(true, true));
          const near = ray.intersectObjects(cars, true).find((h) => (h.object as THREE.Mesh).isMesh);
          expect(near && `${me} ${aspect} に、${near.point.toArray().map(Math.round)} の車体が重なる`).toBeUndefined();
          s.at(fit + 0.8);
          expect(medal.position.distanceTo(slot)).toBeLessThan(0.5);
          // 金のバッジは、銀のバッジと入れ替わる
          expect(s.story.old(badge)?.visible ?? false).toBe(false);
          for (const t of [LEAGUE_WIN.say + 0.8, LEAGUE_WIN.frame - 0.2]) {
            s.at(t);
            out.check(`顔 ${me} ${aspect} ${t.toFixed(2)}`, s.see(face(v)));
          }
          v.dispose([]);
          expect(s.story.worn?.badge.visible).toBe(isGold(badge) ? undefined : true);
          if (isGold(badge)) expect(s.story.old(badge)!.visible).toBe(true);
        }
      expect(out.list).toEqual([]);
    },
  );

  it('4 つ目がはまってから、2 の台から 1 の台へ跳び上がり、カップが上がる', () => {
    const show: LeagueShow = { step: 1, crown: true, guests: [], badge: 'champ' };
    const v = new LeagueWinView(show);
    const s = stage(v, { ...TIN, badge: 'champ' }, { map: 'desk', foe: 'ボウソウ' });
    const home = cupOnDesk(true),
      out = new Outside();
    s.at(fitAt(show) + FIT.long);
    expect(s.cup.position.distanceTo(home)).toBeLessThan(0.01);
    // 待つのは、前のリーグで登った 2 の台。下がっていない
    expect(s.rigs[0].root.position.x).toBeCloseTo(home.x + STEPS[2].x);
    for (let t = LEAGUE_WIN.turn; t < LEAGUE_WIN.end; t += 0.03) {
      s.at(t);
      const me = s.rigs[0];
      // 跳び上がるマシンが、上がっていくカップに当たらない
      if (Math.abs(me.root.position.x - home.x) < 30)
        expect(s.cup.position.y, t.toFixed(2)).toBeGreaterThan(me.root.position.y + me.body.position.y + me.R);
      // 上がっていくカップは、上の帯にかからない（札の構図に変わるまで）
      if (t < LEAGUE_WIN.frame)
        out.check(`カップ ${t.toFixed(2)}`, s.see(s.cup.position.clone().setY(s.cup.position.y + 38)));
    }
    expect(out.list).toEqual([]);
    expect(s.rigs[0].root.position.x).toBeCloseTo(home.x);
    expect(s.cup.position.y).toBeGreaterThan(home.y + 30);
  });
});
