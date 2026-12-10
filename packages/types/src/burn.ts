/**
 * 燃える地面（ADR-208）: 着弾した所が t 秒燃える。半径 r の中にいる敵は、rules.burn.every 秒ごとに dmg の傷を受ける。
 * hisato:「武装による燃焼効果（着弾した地点が3秒間燃えて、触れるとダメージを受けるなど）」
 */
export interface BurnSpec {
  r: number;
  t: number;
  dmg: number;
}

/**
 * 燃える地面の共通の決まり（rules.burn）: every = 傷を受ける間隔（秒。触れた時にまず 1 回）、margin = マシンが避けて通る幅。
 * 傷は敵だけが受ける。装甲と構えでは減らない。回避の無敵の間・浮いている間は受けない
 */
export interface BurnRule {
  every: number;
  margin: number;
}
