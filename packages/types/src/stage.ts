/**
 * ステージ（対戦の場）の型: 障害物・動く床・場外のあるステージの「ふち」とガードレール。
 * index.ts から分けた（行数が上限に近いため）。ほかの型には依存しない
 */
/** 障害物 [x, y, 半径] */
export type Obstacle = [number, number, number];

/** ベルトコンベア [左上x, 左上y, 幅, 高さ, 運ぶ速さx, 運ぶ速さy]（ADR-112） */
export type Belt = [number, number, number, number, number, number];

/** マットのガイドと対戦計算で共有する開始位置。機体の順は A、B、A の相棒、B の相棒。 */
const row = (y: number) =>
  [
    { x: 110, y },
    { x: 490, y },
  ] as const;
const duelPads = row(300);
const teamPads = [...row(250), ...row(350)] as const;
export function startPads(team: boolean) {
  return team ? teamPads : duelPads;
}

/**
 * 障害物になる、机の上の物（文房具など）。鍵（eraser など）が見た目の名前（render の OBSTACLE_LOOKS）。
 * hisato:「世界観を踏まえて、エリア内の障害物は文房具などにした方が良いと思う。物によっては衝撃で動く物とかあってもよい」
 */
export interface StageProp {
  name: string;
  /**
   * 重さ（1 = ふつう）。付いている物は、衝撃で動く（体当たり・爆発・弾。軽いほどよく滑る。エンジンの loose.ts）。
   * 付いていない物は動かない
   */
  mass?: number;
  /**
   * 耐久。付いている物は、弾・爆発の傷で減り、0 になると壊れて場から消える（エンジンの breakable.ts、ADR-181）。
   * 付いていない物は壊れない
   */
  hp?: number;
}

import type { ShrinkRule } from './shrink';

export interface Stage {
  name: string;
  /** 終盤に場が縮むステージ（ADR-167）。hisato:「ステージが縮まるのはなんか違うなー。そういうステージがあるのはよいが」 */
  shrink?: ShrinkRule;
  obs: Obstacle[];
  /** 障害物 1 つずつが何か（obs と同じ順・同じ数。データの props の鍵）。当たりは円（obs の半径）のまま、見た目だけが変わる */
  props?: string[];
  /** 床の仕掛け: 乗っている間、浮いていないマシンを運ぶ */
  belts?: Belt[];
  /**
   * 場外のあるステージ: 柵がなく、端の外まで押し出されると負けになる（机のはし）。値は「ふち」の幅。
   * ふち = 端に沿った帯。マシンは作戦に関係なく壁として扱い、自分からは入らない（走り・跳び・回避・瞬間移動・体の押し合い・ふつうの被弾の押しでは入らない）。
   * 入るのは「押す技」（打ち上げ・はじき弾・近接の一撃・着地の衝撃・浮いている相手への対空）で押された間だけ。入ったら自分で内へ戻ろうとする。
   * ふちを越えて体の中心が端の外へ出たら場外。
   * hisato:「場外に落として勝つという選択肢も用意したい」
   *        「大前提（作戦を組まないでも守るルール）として、場外エリアの場合は、壁的に認識して自律的に踏み入れない領域というものがあるべき（淵？）」
   */
  fall?: number;
  /**
   * ガードレールのある辺（場外のあるステージ）。地上のマシンはここで止まり、押されても越えない。
   * 越えるのは浮いている間だけ（掬い上げて、ガードレールの上を飛び越えさせる）。書いていない辺は柵がなく、押し出しで越える。
   * 場外は2通り: 柵のない辺からの「押し出し」と、ガードレールのある辺を「掬い上げて越える」。
   * hisato:「前提の考え方として、押し出しの場外と、掬い上げてガードレールを超えて場外の2パターンがあると思っている」
   */
  rails?: EdgeSide[];
}
/** 場の辺。left は x = 0 の側、top は y = 0 の側 */
export type EdgeSide = 'left' | 'right' | 'top' | 'bottom';
