const E=require('./engine.js');const {NPCS,sim,stats,clone}=E;
for(const n of NPCS){const s=stats(n);let g=0,T=0,ko=0,games=0,shots=0,dealt=0,wind=0;
  NPCS.forEach((o,j)=>{if(o===n)return;for(const st of['open','blocks'])for(let k=0;k<10;k++){const x=sim(n,o,st,k*31+j,false),m=x.M[0];g+=m.tally._guard||0;T+=x.t;ko+=x.ko?1:0;games++;shots+=m.shots;dealt+=m.dealt}});
  console.log(n.name.padEnd(8,'　'),n.frame,'hp',s.hp,'spd',s.spd,'w',s.weight+'/'+s.wcap,'o',s.output+'/'+s.ocap,'fits',s.fits.join(','),'| guard%',Math.round(g/T*100),'KO%',Math.round(ko/games*100),'avgT',(T/games).toFixed(1),'dps',(dealt/T).toFixed(1));}
// reading uplift for ヨミスケ
function avg(b){let w=0,n=0;NPCS.forEach((o,j)=>{if(o.name===b.name)return;for(const st of['open','blocks'])for(let k=1;k<=30;k++){const x=sim(b,o,st,k*7919+j,false);w+=x.win===0?1:x.win===-1?.5:0;n++}});return Math.round(w/n*100)}
const Y=NPCS[7];const Yp=clone(Y);Yp.chips.mv[0].if='near';Yp.chips.at[0].if='always';Yp.chips.df[0].if='near';
const Yn=clone(Y);Yn.chips.mv.shift();Yn.chips.at=[];Yn.chips.df.shift();
console.log('ヨミスケ read',avg(Y),'plain-swap',avg(Yp),'no-read-chips',avg(Yn));
