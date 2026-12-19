'use strict';
// node tests/stress/crowd-check.cjs [minutes] [fps]
// All paths are relative to this script. No profiles or persisted game data.
const {resolve}=require('node:path'), fs=require('node:fs'),es=require('esbuild');
const root=resolve(__dirname,'../..'), mod={};
new Function('module',es.buildSync({entryPoints:[resolve(root,'src/simulation/data.js')],bundle:true,format:'cjs',write:false}).outputFiles[0].text)(mod);
const {people,places,blocks}=mod.exports, basket=places.find(p=>p.name==='露营饼干篮');
const [mins='20',fps='15']=process.argv.slice(2);
const rate=Number(fps),origin=1765872000000;
if(!basket||!(rate>0&&Number(mins)>0))throw Error('arguments or layout');
const sun={kind:'clear',daylight:1,hour:12},moon={kind:'clear',daylight:0,hour:0};
const inside=(a,b,dx=0,dy=0)=>a.x>b.x-dx+1e-6&&a.x<b.x+b.w+dx-1e-6&&a.y>b.y-dy+1e-6&&a.y<b.y+b.h+dy-1e-6;
// Check the actual prop, not the walker's extra clearance. A walker's
// course may bend around a clearance corner within a single tick.
function crosses(p,a,b){
 const dx=a.x-p.px,dy=a.y-p.py;
 if(Math.max(a.x,p.px)<=b.x||Math.min(a.x,p.px)>=b.x+b.w||
    Math.max(a.y,p.py)<=b.y||Math.min(a.y,p.py)>=b.y+b.h)return false;
 const x1=dx?((dx>0?b.x:b.x+b.w)-p.px)/dx:0,x2=dx?((dx>0?b.x+b.w:b.x)-p.px)/dx:1;
 const y1=dy?((dy>0?b.y:b.y+b.h)-p.py)/dy:0,y2=dy?((dy>0?b.y+b.h:b.y)-p.py)/dy:1;
 return Math.max(x1,y1,0)<Math.min(x2,y2,1)-1e-8;
}
const actor=(id,x,y)=>({...people.find(p=>p.id===id),x,y});
const round=n=>Math.round(n*100)/100;
function run(label,create){
 function trial(name,cast,seconds,setup,weather=()=>sun){
  const opts={people:cast,places:[...places],blocks,now:origin};
  let town=create(opts),accepted=0,denied=0;
  const goals=new Map();
  const command=(id,x,y)=>{town.act('call',x,y,id);goals.set(id,{x,y})};
  const approach=id=>{if(town.approach(id,basket.id))accepted++;else denied++};
  if(setup)setup({reload:fn=>{const saved=town.serialize();fn(saved);town=create({...opts,saved})},command,approach});
  const actors=town.actors;
  const n=actors.length, active=new Uint8Array(n*n),still=actors.map(a=>({x:a.x,y:a.y,px:a.x,py:a.y,t:0,near:0}));
  let maxLinger=0,linger='',missed=0;
  let episodes=0,close=0,severe=0,stack=0,min=Infinity,worst='',wall=0,clearance=0,longest=0,stuck='',walk=0,firstBad='',arrived=0,spot=0;
  const diners=new Set();
  for(let k=1;k<=seconds*rate;k++){
   const t=k/rate;
   town.tick(1/rate,origin+t*1000,weather(t));
   for(let i=0;i<n;i++){
    const a=actors[i],s=still[i];
    if(!Number.isFinite(a.x+a.y))throw Error('invalid position');
    if(a.id===process.env.FOLLOW && name==='basket'&&(k===1||k%rate===0)){
      const r=town.serialize().residents.find(r=>r.id===a.id);
      console.log('follow',round(t),a.action,round(a.x),round(a.y),round(r.brain.goal?.x),round(r.brain.goal?.y))
    }
    if(process.env.MEAL&&name==='basket'&&a.state!==s.state){
      console.log(round(t),a.id,a.state,round(a.x),round(a.y),a.action); s.state=a.state;
    }
    if(a.state==='eat'&&Math.hypot(a.x-basket.baseX,a.y-basket.baseY)<180)diners.add(a.id);
    if(a.moving)walk++;
    if(!a.moving||(a.x-s.x)**2+(a.y-s.y)**2>=9){s.x=a.x;s.y=a.y;s.t=t}
    else if(t-s.t>longest){longest=t-s.t;stuck=a.id+'@'+round(t)}
    if(process.env.TRACE && a.moving && s.t+3<t && (!s.print || s.t>s.print)) {
        s.print=t;
        const info=r=>[r.id,round(r.x),round(r.y),r.action, r.brain.goal? [round(r.brain.goal.x),round(r.brain.goal.y)]:round(r.brain.wait)];
        console.log(name,round(t),a.id,JSON.stringify(town.serialize().residents.filter(r=>Math.hypot(r.x-a.x,r.y-a.y)<175).map(info)));
    }
    const goal=goals.get(a.id);
    if(goal&&!a.target){if(Math.hypot(a.x-goal.x,a.y-goal.y)<3)arrived++;else missed++;goals.delete(a.id)}
    if((a.state!=='walk'&&!a.target)||!s.center||Math.hypot(s.center.x-a.x,s.center.y-a.y)>=18){
     s.near=t;s.center={x:a.x,y:a.y}
    }else if(t-s.near>maxLinger){maxLinger=t-s.near;linger=a.id+'@'+round(t)}
    const moved=s.px!==a.x||s.py!==a.y;
    if(a.x<460||a.y<410||a.x>5800||a.y>2160)wall++;
    for(const b of blocks){
     const collision=inside(a,b)||(moved&&crosses(s,a,b));
     if(!collision&&!inside(a,b,b.rx??5,b.ry??5))continue;
     clearance++;if(collision)wall++;
     firstBad ||= [a.id,b.type,round(t),round(a.x),round(a.y)].join(',');
     break;
    }
    s.px=a.x;s.py=a.y;
    for(let j=0;j<i;j++){
     const b=actors[j],x=a.x-b.x,y=a.y-b.y,r=x*x+y*y,index=i*n+j;
     if(r<min){min=r;worst=a.id+'/'+b.id+'@'+round(t)}
     if(x*x/2704+y*y/1444>=1){active[index]=0;continue}
     if(!active[index])episodes++;
     active[index]=1;close++;
     if(r<24*24)severe++;
     if(r<1)stack++;
     if(Math.abs(a.x-1669)<185&&Math.abs(a.y-2070)<145)spot++;
    }
   }
  }
  if(wall || severe || stack || missed || denied || goals.size) process.exitCode=1;
  console.log(label,name,JSON.stringify({episodes,close:round(close/rate),severe:round(severe/rate),stack:round(stack/rate),camp:round(spot/rate),min:round(Math.sqrt(min)),worst,maxStall:round(longest),...(longest>3?{stuck}:{}),maxLinger:round(maxLinger),...(maxLinger>5?{linger}:{}),walk:round(walk/rate),wall,clearance,...(firstBad?{firstBad}:{}),...(accepted+denied?{accepted,denied,diners:diners.size}:{}),...(name==='opposing'||name==='crossing'?{arrived,missed,pending:goals.size}:{})}));
 }
 trial('reload',[actor('yuki',1724,2108),actor('chestnut',1724,2108),actor('pepper',1638,2108),actor('ginger',1657.127,2109.47)],12,({reload})=>reload(saved=>{
  for(const a of saved.residents){
   const walk=a.id==='ginger',nap=a.id==='pepper';
   a.state=walk?'walk':nap?'sleep':'eat';a.dir=-1;a.action=walk?'循着呼唤走来':nap?'安心地打个盹':'小口吃着点心';
   Object.assign(a.brain,{opening:0,playerAction:true,dayNap:nap,wait:walk?0:10,goal:walk?{command:'call',x:1480,y:2108}:null,velocity:walk?36:0});
  }
 }));
 const group=['ginger','tea','yuki','chestnut','mochi','toast','honey','pea'];
 const starts=[[1430,2070],[1900,2110],[1520,2030],[1820,1990],[1480,2150],[1950,2010],[1330,2140],[2020,2150]];
 trial('basket',group.map((id,i)=>actor(id,...starts[i])),Number(process.env.TIME||25),({approach})=>group.forEach(approach));
 trial('opposing',[actor('ginger',1650,1240),actor('toast',2010,1240)],15,({command})=>{command('ginger',2010,1240);command('toast',1650,1240)});
 const cross=[[1620,1250],[1980,1250],[1800,1110],[1800,1390]];
 trial('crossing',cross.map((xy,i)=>actor(group[i],...xy)),20,({command})=>cross.forEach((xy,i)=>command(group[i^1],...xy)));
 trial('town',people,Number(mins)*60,null,t=>[sun,moon,{...sun,kind:'rain'},{...sun,kind:'snow'}][Math.floor(t/300)%4]);
}
console.log('Durations in pair-seconds: close ellipse 52x38, severe distance <24, stack <1. maxStall seconds moving within 3 units. wall/clearance are sampled frames. ',mins,'minutes',rate,'Hz');
const win={};
new Function('window',fs.readFileSync(resolve(root,'src/simulation/life.js'),'utf8'))(win);
run('simulation',win.TownLife.create);
