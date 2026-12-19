// node tests/unit/east.test.cjs. No renderer, persistence, network or wall clock.
const assert=require('node:assert/strict')
const root=require('node:path').resolve(__dirname,'../..')
const source=require('esbuild').buildSync({absWorkingDir:root,stdin:{contents:`
 import './src/simulation/life.js'
 export {blocks,people,places,scenery} from './src/simulation/data.js'
`,resolveDir:root},bundle:true,format:'iife',globalName:'townData',write:false}).outputFiles[0].text
const isolated={window:{}}
require('node:vm').runInNewContext(source,isolated)
const {blocks,people,places,scenery}=isolated.townData
const eastLimit=blocks.some(b=>b.type==='sea')?5800:4840
const east=places.filter(p=>p.x>3120)
const crops=scenery.filter(o=>o.type==='crop')
assert.equal(crops.length,6,'East map not integrated')
for(const t of ['crop','paddock','mill','stall','watering'])assert(blocks.some(b=>b.type===t),t)
assert(east.length>=18)
const noon=new Date(2026,5,10,12).getTime()
const walls=blocks.map(({type,x,y,w,h,rx=5,ry=5})=>({type,l:x-rx+1e-5,t:y-ry+1e-5,r:x+w+rx-1e-5,b:y+h+ry-1e-5}))
const stats={samples:0,inside:0,overlap:0,minGap:Infinity,maxWalkPause:0,trips:0,visits:[],meetings:0}
const errors=new Set()
const fail=s=>{if(errors.size<12)errors.add(s)}
function run(name,actors,seconds,init,done,goal){
 let now=noon
 const saved={v:1,at:now,seed:11719,residents:actors.map(({id,x,y})=>({
  id,x,y,state:goal?'walk':'idle',speed:36,brain:{opening:0,goal,playerAction:!!goal}
 }))}
 const t=isolated.window.TownLife.create({now,people:actors,blocks,places:[...places],saved})
 const list=t.actors, first=list[0]
 const prev=list.map(a=>({x:a.x,y:a.y,stalled:0,distance:0}))
 init?.(t,first)
 for(let n=0;n<=seconds*10;n++){
  if(n)t.tick(.1,now+=100,{kind:'clear',daylight:1})
  for(let i=0;i<list.length;i++){
   const a=list[i],{x,y}=a,p=prev[i],step=Math.hypot(p.x-x,p.y-y)
   stats.samples++
   if(!(x>=460&&x<=eastLimit&&y>=410&&y<=2160)||step>9.41)fail(name+' '+a.id+' bounds/jump '+step)
   for(const w of walls)if(x>w.l&&x<w.r&&y>w.t&&y<w.b){
    stats.inside++
    fail(name+' '+a.id+' in '+w.type+' '+x.toFixed(2)+','+y.toFixed(2))
   }
   p.distance+=step;p.x=x;p.y=y
   p.stalled=a.state==='walk'&&step<.001?p.stalled+1:0
   stats.maxWalkPause=Math.max(stats.maxWalkPause,p.stalled/10)
   if(p.stalled===600)fail(name+' '+a.id+' walking without progress for 60s')
   for(let j=0;j<i;j++){
    const b=list[j],gap=Math.hypot(x-b.x,1.44*(y-b.y))
    stats.minGap=Math.min(stats.minGap,gap)
    if(gap<67.999){
     const paired=t.invited(a.id)===b.id||t.meeting(a)?.partner.id===b.id
     if(!paired||gap<57.999){
      stats.overlap++;fail(name+' '+a.id+'/'+b.id+' gap '+gap.toFixed(3))
     }
    }
   }
  }
  if(done?.(t,first))return true
 }
 if(done)fail(name+' timeout at '+first.x+','+first.y+' '+first.action)
 else {
  console.log(name,'path lengths',list.map((a,i)=>a.id+'='+Math.round(prev[i].distance)).join(' '))
  for(const [i,p] of prev.entries())if(p.distance<100)fail(name+' immobile '+list[i].id)
 }
}
const actor=(id,x,y)=>({...people.find(a=>a.id===id),x,y})
for(const [id,sx,sy,x,y] of [
 ['mochi',4690,645,1850,1250],['toast',4610,1770,1800,1240],
 ['pea',3490,1710,4550,1760],['gardener',4620,1720,1800,1240],
 ['post',4690,914,2320,852],['yuki',1850,1250,4712,913]
]){
 const person=people.find(a=>a.id===id).species==='human'
 if(run('trip '+id,[actor(id,sx,sy)],240,
  (t,a)=>{if(!person)t.act('call',x,y,id)},
  (_,a)=>Math.hypot(a.x-x,a.y-y)<1,person?{x,y}:null))stats.trips++
}
for(const p of east){
 if(run(p.name,[actor('toast',2950,1250)],180,
  t=>{if(!t.approach('toast',p.id))fail('rejected '+p.name)},
  (t,a)=>!a.moving&&Math.hypot(a.x-p.x,a.y-p.y)<180&&t.serialize().residents[0].brain.lastPlace===p.id))
  stats.visits.push(p.name)
}
for(const p of crops){
 const x=p.x,y=p.y+38
 if(run('plot '+p.plot,[actor('pea',2950,1250)],150,
  t=>t.act('call',x,y,'pea'),(_,a)=>Math.hypot(a.x-x,a.y-y)<1))stats.trips++
}
for(const [x,y,u,v] of [[3460,1720,4590,1720],[3650,790,4610,800]]){
 if(run('invite '+y,[actor('mochi',x,y),actor('toast',u,v)],120,
  t=>{if(!t.invite('mochi','toast').ok)fail('invite rejected')},(t,a)=>t.meeting(a)))stats.meetings++
}
run('east 10min',people.map(({id},i)=>actor(id,3250+i%6*280,[802,1220,2020,1392][Math.floor(i/6)])),600)
console.log(stats)
if(errors.size){console.error([...errors]);process.exitCode=1}
