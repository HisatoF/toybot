'use strict';
// 試作 HTML（proto/vNNN.html）の対戦部分を読み込んで、データと sim を取り出す。
// 本番エンジンへの移植で「同じ入力なら同じ結果」を確かめるための基準として使う。
const fs = require('fs');
const vm = require('vm');

function loadProto(htmlPath) {
  const html = fs.readFileSync(htmlPath, 'utf8');
  const js = html.split("<script>\n'use strict';")[1].split('</script>')[0];
  const a = js.indexOf('const FR='),
    b = js.indexOf('/* ---------- 状態と保存');
  const c = js.indexOf('/* ---------- 計算'),
    d = js.indexOf('const chipLabel');
  if ([a, b, c, d].some((i) => i < 0)) throw new Error('試作の区切りコメントが見つからない: ' + htmlPath);
  const code =
    "'use strict';" +
    js.slice(a, b) +
    js.slice(c, d) +
    '\n;({FR,SZ,PT,CH,CONDS,ACTS,STAGES,NPCS,SETS,GHOSTS:GHOSTS.map(g=>g.name),DEF,JUST,GUARD_MAX,MAXCHIPS,DEFAULT_ACT,TAKE,SLOTS,sim,stats})';
  return vm.runInNewContext(code, { Math, JSON, Object, Array, console });
}
module.exports = { loadProto };
