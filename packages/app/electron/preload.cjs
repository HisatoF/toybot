'use strict';
// 画面に見せる窓口（window.toybotHost）。sandbox のままで、Node は見せず決まった用事だけを main.cjs に頼む
const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('toybotHost', {
  /** Steam のゲームの言語（Steam なしなら空） */
  lang: () => ipcRenderer.sendSync('host:lang') || '',
  /** Steam のストアページを開く（体験版から製品版へ、ADR-307） */
  openStore: (id) => ipcRenderer.send('host:store', id),
  /** セーブのファイル（ADR-233）。load は起動時に1回、write は変わるたび */
  save: {
    load: () => ipcRenderer.sendSync('save:load'),
    write: (items) => ipcRenderer.send('save:write', items),
  },
  steam: {
    available: () => ipcRenderer.sendSync('steam:available') === true,
    unlock: (name) => ipcRenderer.invoke('steam:unlock', String(name)),
    webTicket: () => ipcRenderer.invoke('steam:ticket'),
  },
});
