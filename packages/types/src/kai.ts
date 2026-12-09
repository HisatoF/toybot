/**
 * 改の昇格戦でもらえる癖パーツの仕組み（ADR-218）。Part に足す項目だけをここに置く。
 */
export interface KaiPartFields {
  /** 防御: スポンジ装甲。爆風（爆発・地雷・山なりの砲撃）の傷は blast 倍、それ以外の直撃は hit 倍 */
  sponge?: { blast: number; hit: number };
  /** 主武器: 回避の無敵の間も当たる霧（もくもくスプレー） */
  mist?: boolean;
  /** 装置: ぬかるみ。置いた所の半径 rad にいるマシン（自分も含む全員）は鈍る（rules.slowNoDodge のとき回避も出せない） */
  mud?: { rad: number };
  /** 足回り: どっしりアンカー。速さが v より遅い間は押されず・浮かされず、受ける傷が dmg 倍 */
  anchor?: { v: number; dmg: number };
}
