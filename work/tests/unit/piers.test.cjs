const test=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
global.window=global
require('../../src/simulation/life.js')

const lib={}
Function('module',buildSync({
 stdin:{contents:`
  export {maps} from './src/regions/network.js'
  export {terminals,seaWalls,tideBands} from './src/regions/geography.js'
  export {aboard,gangwayDuration,gangwayPose,ferryPose} from './src/regions/fairway.js'
  export {riderPose} from './src/actors/ferryRider.js'
  export {boardingMs,disembarkMs,services} from './src/regions/timetable.js'
  export {bayRails,isleRails} from './src/simulation/piers.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false
}).outputFiles[0].text)(lib)
const {maps,terminals,seaWalls,tideBands,bayRails,isleRails,aboard,gangwayPose}=lib.exports
const now=new Date(2026,6,22,12).getTime()
function start(id,people=[],saved,band=0){
 const {places,bounds,blocks}=maps[id]
 return TownLife.create({now,people,places,bounds,saved,
  blocks:id==='isle'?blocks.concat(seaWalls(band)):blocks})
}

// Reproduce the call from the beach, then come back across the other
// side. Check the feet over time, not just the two valid endpoints.
const walks=[
 ['town','lang',[5388,1295],[5391,1450],p=>p.x<5350],
 ['town','ginger',[5388,1570],[5388,1450],p=>p.x<5350],
 ['isle','netter',[1203,1562],[1191,1690],p=>p.x>1230],
 ['isle','foam',[1139,1788],[1164,1690],p=>p.x>1230]
]
for(const [id,who,[x,y],[u,v],onSand] of walks){
 test(who+' walks around the pier railing in both directions',()=>{
  const person=maps[id].people.find(p=>p.id===who)
  const life=start(id,[{...person,x,y}]),a=life.actors[0],nav=life.ground()
  assert.ok(nav.inside(x,y)&&nav.inside(u,v))
  assert.equal(nav.clear(a,{x:u,y:v}),false,'cannot cut across the rail')
  let time=now
  for(const goal of [{x:u,y:v},{x,y}]){
   life.act('call',goal.x,goal.y,who)
   assert.ok(a.moving)
   let rounded=false
   for(let i=0;i<650&&a.moving;i++){
    const last={x:a.x,y:a.y}
    life.tick(.05,time+=50,{kind:'clear',daylight:1,hour:12})
    assert.ok(nav.inside(a.x,a.y),'foot inside a solid')
    assert.ok(Math.hypot(a.x-last.x,a.y-last.y)<4,'jumped over a corner')
    rounded||=onSand(a)
   }
   assert.ok(rounded&&!a.moving&&Math.hypot(a.x-goal.x,a.y-goal.y)<1)
  }
 })
}

test('both rows are solid, while the dry approach and two ferry marks stay connected at every tide',()=>{
 for(const [id,rows,approach] of [['town',bayRails,{x:5300,y:1445}],['isle',isleRails,{x:1320,y:1670}]]){
  const pier=terminals[id].sea
  for(let band=0;band<=(id==='isle'?tideBands:0);band++){
   const life=start(id,[],null,band),nav=life.ground()
   for(const row of rows){
    for(const p of row.posts)assert.ok(!nav.inside(p.x,p.y))
    for(let i=1;i<row.posts.length;i++){
     if(i===row.gap)continue
     const a=row.posts[i-1],b=row.posts[i]
     for(const f of [.25,.5,.75])assert.ok(!nav.inside(a.x+(b.x-a.x)*f,a.y+(b.y-a.y)*f))
    }
   }
   const landings=life.landings(pier,2)
   assert.equal(landings.length,2)
   assert.ok(landings[0].x<pier.x&&landings[1].x>pier.x)
   for(const p of landings)assert.ok(nav.inside(p.x,p.y)&&nav.clear(approach,p))
   if(id==='isle')assert.ok(nav.path(pier,maps.isle.places.find(p=>p.id==='pier-post'))?.length)
  }
 }
})

test('a save on the first pile with a remembered coil and a blocked goal recovers onto dry ground',()=>{
 const lang=maps.town.people.find(p=>p.id==='lang')
 const saved=start('town',[lang]).serialize(),r=saved.residents[0]
 r.x=5388;r.y=1378
 r.brain.spot={x:5406,y:1393}
 r.brain.goal={x:5381,y:1524,command:'call'}
 const life=start('town',[lang],saved),nav=life.ground()
 const {brain, ...actor}=life.serialize().residents[0]
 assert.equal(nav.inside(5406,1393),false,'rope coil')
 for(const p of [actor,brain.spot,brain.goal])assert.ok(nav.inside(p.x,p.y))
 assert.ok(nav.path(actor,brain.goal)?.length)
})

test('passengers waiting off to one side turn before the boarding posts in either direction',()=>{
 for(const [id,row,queue] of [
  ['town',bayRails[1],[-214,-131]],['isle',isleRails[1],[131,214]]
 ]){
  const {x,y,berthY}=terminals[id].sea
  const posts=row.posts.slice(row.gap-1,row.gap+1)
  for(const offsets of [[0],[-44,44],[-131,-44],queue])for(const landing of [false,true]){
   const party=offsets.map(dx=>({x:x+dx,y}))
   const boat={x,y:berthY,landing}
   const duration=lib.exports.gangwayDuration(terminals[id].sea,party,a=>a,landing)
   for(let i=0;i<=120;i++){
    boat.passengers=aboard(party,a=>a,landing?1-i/120:i/120,landing,duration)
    const feet=boat.passengers.map(p=>gangwayPose(boat,p))
    for(const [j,p] of feet.entries()){
     const passenger=boat.passengers[j]
     if(passenger.seated===0)assert.ok(Math.hypot(p.x-party[j].x,p.y-y)<.01)
     if(passenger.seated===1)assert.ok(Math.hypot(p.x-x-passenger.seat,p.y-berthY)<.01)
     if(p.y-berthY<58)assert.ok(Math.abs(p.x-x)<63,'feet must stay on the ramp')
     for(const post of posts)assert.ok(Math.abs(p.x-post.x)>34||Math.abs(p.y-post.y)>22,'clipped a boarding post')
    }
    const [a,b]=feet
    if(b)assert.ok(Math.hypot(a.x-b.x,1.5*(a.y-b.y))>46,'passengers collided')
   }
  }
 }
})

test('the ferry gate stays down until both riders clear it, with continuous feet, turns and seats',()=>{
 const {gangwayDuration,ferryPose,riderPose,boardingMs,disembarkMs,services}=lib.exports
 const fps=60
 for(const id of ['town','isle'])for(const landing of [false,true]){
  const port=terminals[id].sea
  for(const offsets of [[0],[-44,44],[-131,-44],[131,214]]){
   const ids=offsets.map((dx,i)=>({id:i?'ginger':'lang',species:i?'pup':'human',
    x:port.x+dx,y:port.y,dir:dx<0?-1:1}))
   const member=a=>a,duration=gangwayDuration(port,ids,member,landing)
   const normal=landing?disembarkMs:boardingMs
   if(offsets.some(x=>Math.abs(x)>90))assert.ok(duration>normal)
   else assert.equal(duration,normal)
   if(landing)assert.ok(duration<services.sea.dwell*1000)
   const site={id,member,landing:landing?{ids,start:0,duration}:null}
   const pulse={travel:0,here:landing,leg:landing?null:{ids,departed:0,castOff:duration}}
   let previous=[],folds=0,turns=0,walking=0
   for(let i=0;i<=Math.ceil(duration*fps/1000);i++){
    const ms=Math.min(duration,i*1000/fps)
    const boat=ferryPose(site,pulse,ms)
    if(!ms||ms===duration)assert.equal(boat.plank,0)
    previous=boat.passengers.map((p,j)=>{
     const step=gangwayPose(boat,p)
     const pose=riderPose(p,ms/1000,p.sit===1?null:step,landing)
     const depth=step.y-boat.y
     if(p.sit<1&&depth<65)assert.equal(boat.plank,1,'foot above a folding gate')
     if(p.pivot>0&&p.pivot<1){
      assert.ok(!landing&&depth<1,'turning outside the cabin')
      turns++
     }
     if(p.sit>0&&p.sit<1){
      assert.ok(depth<.01&&p.weight===0,'sitting while walking')
      folds++
     }
     if(p.weight>.8&&depth<60){
      assert.ok(Math.cos(pose.yaw)*(landing?1:-1)>.8,'walking backwards')
      walking++
     }
     const prev=previous[j]
     if(prev){
      const delta=pose.yaw-prev.yaw
      assert.ok(Math.abs(Math.atan2(Math.sin(delta),Math.cos(delta)))*fps<8,'instant turn')
      assert.ok(Math.abs(step.y-prev.y)*fps<37,'rushed depth step')
      assert.ok(Math.abs(pose.drop-prev.drop)<.6,'feet snapped through deck')
     }
     return {y:step.y,yaw:pose.yaw,drop:pose.drop}
    })
   }
   assert.ok(folds>0&&walking>0)
   assert.equal(turns>0,!landing)
  }
 }
})

test('catching the ferry mid-stride keeps the last heading and turns the short way',()=>{
 const {gangwayDuration,ferryPose,riderPose}=lib.exports
 const port=terminals.town.sea
 for(const species of ['human','pup'])for(const dir of [-1,1]){
  const a={id:species==='human'?'lang':'ginger',species,x:port.x-dir*28,y:port.y,dir}
  const site={id:'town',member:()=>a},ids=[a.id]
  const pulse={travel:0,leg:{ids,departed:0,castOff:gangwayDuration(port,ids,site.member)}}
  const approach={facing:dir,dx:dir,dy:0,yaw:dir*Math.PI/2,humanCycles:2,stepDistance:26,weight:.8}
  let last=approach.yaw,arc=0
  for(let ms=0;ms<=950;ms+=20){
   const boat=ferryPose(site,pulse,ms),p=boat.passengers[0]
   const step=gangwayPose(boat,p)
   const {yaw,stride}=riderPose({...p,approach},ms/1000,step)
   if(p.face===1)assert.ok(Math.cos(yaw-Math.atan2(step.dx,step.dy))>.999,'not facing the path')
   if(!ms){
    assert.ok(Math.abs(yaw-approach.yaw)<1e-6)
    assert.equal(stride.weight,approach.weight)
    assert.equal(stride.humanCycles,approach.humanCycles)
    assert.equal(stride.stepDistance,approach.stepDistance)
   }
   arc+=Math.abs(Math.atan2(Math.sin(yaw-last),Math.cos(yaw-last)))
   last=yaw
  }
  assert.ok(arc<Math.PI,'spun around on the pier')
 }
})
