/**
 * 場外（机のはし）の見た目の決まり: 場を箱の高さだけ持ち上げ、落ちたマシンは箱の外へ滑って机に落ちる。
 * 対戦の計算は「ふちを越えて体の中心が端の外へ出たら場外」だけを決める。ここは、その後の絵だけを持つ。
 */

/**
 * デバッグ用の表示。rim = 「ふち」（マシンが自分からは入らない帯）を、マットにしまの帯として描く。
 * ふつうの画面では描かない（hisato:「フチの可視化はデバッグ用としておいて」）。アプリは ?dev=1 のときだけ立てる
 */
export const debugView = { rim: false };

/** 場外のあるステージで、場（箱）が机から持ち上がっている高さ */
export const FALL_DROP = 44;

/**
 * 落ちたマシンの置き場所。post = 決着からの秒数、(x, y) = 落ちたときの場の座標、R = 体の半径。
 * 端の外へ滑り出て（0.3 秒）、箱の高さだけ落ち、横倒しに近い傾きで止まる
 */
export function fallPose(
  post: number,
  x: number,
  y: number,
  R: number,
): { x: number; y: number; h: number; tilt: number } {
  const ux = x < 0 ? -1 : x > 600 ? 1 : 0,
    uy = y < 0 ? -1 : y > 600 ? 1 : 0;
  // 箱のへりは場の端の 20 外。体がへりを越える所まで滑る
  const slide = (R + 30) * Math.min(1, post / 0.3);
  const t = Math.max(0, post - 0.12);
  return {
    x: x + ux * slide,
    y: y + uy * slide,
    h: -Math.min(FALL_DROP - 1, 0.5 * 700 * t * t),
    tilt: Math.min(1.25, t * 4),
  };
}

/** 机に落ちた瞬間（秒）。ほこりの輪を出す合図に使う */
export const FALL_LAND = 0.12 + Math.sqrt((2 * (FALL_DROP - 1)) / 700);
