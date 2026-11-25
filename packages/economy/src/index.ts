/**
 * @toybot/economy — お金・店・拾うパーツの計算（ADR-097・106・109・119・127）。
 * 本体（app）とサーバー（server）が同じものを使い、見込みと確定が必ず一致するようにする。
 * 使ってよい先: types と data だけ。乱数は引数で受け取る（Node・画面・時刻を知らない）。
 */
export * from './wallet';
export * from './loot';
