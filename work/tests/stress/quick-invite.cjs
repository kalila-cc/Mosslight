'use strict';
// Run with node tests/stress/quick-invite.cjs [fps] [case-number]
// Uses real layout, seeded simulation and synthetic positions only.
const {resolve}=require('node:path'),fs=require('node:fs'),es=require('esbuild');
const root=resolve(__dirname,'../..'),mod={},win={};
new Function('module',es.buildSync({entryPoints:[resolve(root,'src/simulation/data.js')],bundle:true,format:'cjs',write:false}).outputFiles[0].text)(mod);
new Function('window',fs.readFileSync(resolve(root,'src/simulation/life.js'),'utf8'))(win);
const {people,places,blocks}=mod.exports;
const hz=+(process.argv[2]||15),origin=1765872000000;
const scenarios=[
 ['mochi','toast'],['ginger','tea'],['yuki','chestnut'],['pea','sugar'],['honey','taro'],['berry','pepper'],
 ['mochi','tea'],['pepper','sugar'],['yuki','honey'],['ginger','chestnut'],['pea','taro'],['berry','toast'],
 ['ginger','yuki','camp'],['tea','chestnut','camp'],['mochi','honey','camp'],['toast','sugar','square'],['taro','pepper','square'],['berry','pea','square']
];
const crowded={
 camp:[[1450,2108],[1880,2108],[1638,2108],[1724,2108],[1518,2040],[1776,2048],[1830,2150],[1558,2140]],
 square:[[1580,1250],[2030,1250],[1760,1250],[1840,1250],[1800,1170],[1800,1330],[1660,1240],[1950,1250]]
};
const round=x=>+x.toFixed(2),xy=a=>a&&[round(a.x),round(a.y)],dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
let pass=0,fail=0,slow=0;
const start=Date.now();
for(const [i,[id1,id2,site]] of scenarios.entries()){
 if(process.argv[3]&&i+1!==+process.argv[3])continue;
 const now=origin+i*1000,ids=[id1,id2],cast=people.map(p=>({...p}));
 if(site){
  const ordered=[...ids.map(id=>cast.find(a=>a.id===id)),...cast.filter(a=>a.species!=='human'&&!ids.includes(a.id))];
  crowded[site].forEach(([x,y],j)=>Object.assign(ordered[j],{x,y}));
 }
 const town=win.TownLife.create({people:cast,places:[...places],blocks,now});
 const pair=ids.map(id=>town.actors.find(a=>a.id===id));
 const result=town.invite(...ids);
 const goals=town.serialize().residents.filter(a=>ids.includes(a.id)).map(a=>[a.id,xy(a.brain.goal)]);
 const mark=pair.map(a=>({x:a.x,y:a.y,t:0})),prefix=[i+1,site||'map',...ids].join(' ');
 let stalled=0,first=0,delta=0,phase=0,reason=result.ok?'timeout':result.message;
 for(let k=1;result.ok&&k<=45*hz;k++){
  let t=k/hz;
  town.tick(1/hz,now+t*1000,{hour:12,daylight:1,kind:'clear'});
  const [a,b]=pair,ma=town.meeting(a),mb=town.meeting(b);
  for(const [j,c] of pair.entries()){
   const m=mark[j];
   if(!c.moving||dist(c,m)>4)Object.assign(m,{x:c.x,y:c.y,t});
   else stalled=Math.max(stalled,t-m.t);
  }
  if(ma?.partner===b&&mb?.partner===a){
   if(!first){first=t;delta=dist(a,b)}
   if(Math.abs(ma.phase-mb.phase)>1e-6||ma.phase<phase){reason='mistimed';break}
   phase=ma.phase;
  }else if(first){
   reason=phase>.95&&!town.invited(id1)&&!town.invited(id2)&&town.journal.some(e=>e.ids.includes(id1)&&e.ids.includes(id2))?'':'ended early';
   break;
  }else if(town.invited(id1)!==id2||town.invited(id2)!==id1){reason='lost invitation';break}
 }
 if(reason){
  fail++;
  console.log('FAIL',prefix,reason,JSON.stringify({goals,first,phase,stalled:round(stalled),end:pair.map(a=>[a.id,xy(a),a.action,town.actors.filter(b=>b!==a&&dist(a,b)<95).map(b=>[b.id,xy(b),b.action])])}));
 }else{
  pass++;
  const late=first>25||stalled>5;
  if(late)slow++;
  console.log(late?'SLOW':'OK',prefix,'met',round(first),'gap',round(delta),'stall',round(stalled),'phase',round(phase));
 }
}
console.log({pass,fail,slow,elapsed:Date.now()-start});if(fail)process.exitCode=1;
