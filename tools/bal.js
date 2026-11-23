const E=require('./engine.js');const {NPCS,sim}=E;
function wr(a,b,st,N,salt){let w=0;for(let s=1;s<=N;s++){const x=sim(a,b,st,s*7919+salt,false);w+=x.win===0?1:x.win===-1?.5:0}return w/N}
const N=+process.argv[2]||40;const L=NPCS;
const rows=L.map((a,i)=>{let t=0;const cells=L.map((b,j)=>{if(i===j)return ' -- ';const p=(wr(a,b,'open',N,i*31+j)+wr(a,b,'blocks',N,i*31+j+7))/2;t+=p;return String(Math.round(p*100)).padStart(4)});return a.name.padEnd(8,'　')+cells.join('')+'  avg '+Math.round(t/(L.length-1)*100)});
console.log(rows.join('\n'));
