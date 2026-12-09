/**
 * サイズの技（ADR-216）: そのサイズの車体にだけ付けられる特殊チップの中身（specials.json の tech）。
 * きっかけ（when）が成り立つと dur 秒だけ技が出て、出終わってから cd 秒は出ない。付けていない構成の対戦の結果は変わらない。
 * - drift（S クイックドリフト）: spd 倍の速さで相手の背後（自分の射程の range 倍の距離）へ回り、砲を相手へ向け直す
 * - siege（L 砲撃態勢）: 止まって、受ける傷が take 倍・押されない。向きに関係なく撃て、与える傷が dmg 倍
 * - adapt（M 適応）: それまで一番多く受けた種類（弾・爆風・近接）の傷が take 倍、自分の同じ種類の攻撃の傷が out 倍
 * hisato:「マシンのサイズごとの専用チップを作ってもよいと思った」
 */
export interface TechSpec {
  /** きっかけ: ewind = 敵が溜め中、behind = 自分が押されている（どちらもチップの条件と同じ判定） */
  when: 'ewind' | 'behind';
  eff: 'drift' | 'siege' | 'adapt';
  dur: number;
  cd: number;
  spd?: number;
  range?: number;
  dmg?: number;
  take?: number;
  out?: number;
}
