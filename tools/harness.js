const fs=require('fs');
const html=fs.readFileSync(process.argv[2]||process.argv[3]||'machine-arena.html','utf8');
const js=html.split("<script>\n'use strict';")[1].split('</script>')[0];
const a=js.indexOf('const FR='),b=js.indexOf('/* ---------- 状態と保存');
const c=js.indexOf('/* ---------- 計算'),d=js.indexOf('const chipLabel');
const code=js.slice(a,b)+js.slice(c,d)+'\nmodule.exports={FR,PT,NPCS,sim,stats,STAGES,CONDS,ACTS,clone:o=>JSON.parse(JSON.stringify(o))};';
fs.writeFileSync(__dirname+'/engine.js',"'use strict';\n"+code);
