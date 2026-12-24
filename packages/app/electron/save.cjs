'use strict';
// セーブを1つのファイルに置く（ADR-233）。localStorage（中身は LevelDB の何個ものファイル）のままだと
// Steam のクラウドセーブ（Auto-Cloud）で同期すると壊れやすいので、toybot.* の値を JSON 1つにまとめる。
// 画面側（src/save-file.ts）が起動時に読み、変わるたびに書く。書くときは別名で書いてから置き換える（途中で落ちても壊れない）
const fs = require('fs');
const path = require('path');

const FILE = 'toybot-save.json';

function saveStore(dir) {
  const file = path.join(dir, FILE);
  return {
    file,
    /** 中身（キー → 文字列）。まだファイルがない・読めないときは null */
    load() {
      try {
        const x = JSON.parse(fs.readFileSync(file, 'utf8'));
        if (!x || typeof x !== 'object' || typeof x.items !== 'object') return null;
        const items = {};
        for (const [k, v] of Object.entries(x.items)) if (typeof v === 'string') items[k] = v;
        return items;
      } catch {
        return null;
      }
    },
    write(items) {
      if (!items || typeof items !== 'object') return;
      fs.mkdirSync(dir, { recursive: true });
      const tmp = `${file}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify({ v: 1, items }));
      fs.renameSync(tmp, file);
    },
  };
}

/**
 * 起動時のセーブ。まだなければ、同じ PC の体験版のセーブを写して続きから始める（ADR-307）。
 * 写すのは最初の1回だけ（自分のファイルができた後は見ない）。体験版のファイルは変えない
 */
function carryOver(save, demoSave) {
  const mine = save.load();
  if (mine || !demoSave) return mine;
  const demo = demoSave.load();
  if (demo) {
    try {
      save.write(demo);
    } catch (err) {
      console.error('[toybot] 体験版のセーブを写せなかった', err);
    }
  }
  return demo;
}

module.exports = { saveStore, carryOver, FILE };
