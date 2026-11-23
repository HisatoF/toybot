const E=require('./engine.js');const {NPCS,sim,FR,PT}=E;
const mods=JSON.parse(process.argv[2]||'{}');
if(mods.Lhp)FR.L.hp=mods.Lhp; if(mods.armor)PT.defense.armor.hp=mods.armor; if(mods.treads!=null)PT.legs.treads.hp=mods.treads; if(mods.LhitMod!=null)FR.L.hitMod=mods.LhitMod;
if(mods.tdur)PT.device.turret.bonus={dur:mods.tdur};if(mods.mineMain)NPCS[4].main=mods.mineMain;if(mods.moti){NPCS[4].chips=mods.moti}
function wr(a,b,st,N,salt){let w=0;for(let s=1;s<=N;s++){const x=sim(a,b,st,s*7919+salt,false);w+=x.win===0?1:x.win===-1?.5:0}return w/N}
const out=NPCS.map((a,i)=>{let t=0;NPCS.forEach((b,j)=>{if(i!==j)t+=(wr(a,b,'open',20,i*31+j)+wr(a,b,'blocks',20,i*31+j+7))/2});return a.name+':'+Math.round(t/7*100)});
console.log(JSON.stringify(mods),out.join(' '));
