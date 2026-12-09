/**
 * 改の昇格戦でもらえる癖パーツ（ADR-218）と、予想ポイントで交換する予想専用の癖パーツ（ADR-222）の仕組み。Part に足す項目だけをここに置く。
 */
export interface KaiPartFields {
  /** 防御: スポンジ装甲。爆風（爆発・地雷・山なりの砲撃）の傷は blast 倍、それ以外の直撃は hit 倍 */
  sponge?: { blast: number; hit: number };
  /** 主武器: 回避の無敵の間も当たる霧（もくもくスプレー） */
  mist?: boolean;
  /** 装置: ぬかるみ。置いた所の半径 rad にいるマシン（自分も含む全員）は鈍る（rules.slowNoDodge のとき回避も出せない）。
   *  中にいる間の速さの倍率は大きさごとに sink（小さい足ほど泥に取られる、ADR-224） */
  mud?: { rad: number; sink: Record<'S' | 'M' | 'L', number> };
  /** 足回り: どっしりアンカー。速さが v より遅い間は押されず・浮かされず、受ける傷が dmg 倍 */
  anchor?: { v: number; dmg: number };
  /** 主武器（予想専用、ADR-222）: あなうめランチャー。相手より耐久の割合が span 低いと傷 max 倍（間は直線）、相手より多い間は low 倍 */
  underdog?: { max: number; low: number; span: number };
  /** 副武器（予想専用、ADR-222）: にらみ札。当てた相手の次の溜め（狙い・踏み込み・跳躍・設置）が、この秒数だけのびる */
  glare?: number;
}
