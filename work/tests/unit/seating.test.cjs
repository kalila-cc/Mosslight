const test=require('node:test')
const assert=require('node:assert/strict')
const {buildSync}=require('esbuild')
global.window=global
require('../../src/simulation/life.js')
const lib={}
Function('module',buildSync({stdin:{contents:`
 export {maps} from './src/regions/network.js'
 export {residentRig} from './src/actors/residentRig.js'
 export {sittingPose} from './src/regions/art/rest.js'
 export {swingFrame,seat} from './src/regions/art/furniture.js'
 export {scaleFor} from './src/actors/cast.js'`,resolveDir:process.cwd()},
 format:'cjs',bundle:true,write:false}).outputFiles[0].text)(lib)
const {maps,residentRig,sittingPose,swingFrame,seat,scaleFor}=lib.exports
const noon=new Date(2026,6,4,12).getTime()
const clear={kind:'clear',season:'summer',hour:12,daylight:1}
function scene(p,people,saved){
 let t=saved?.at||noon
 const life=TownLife.create({now:t,people,places:[p],saved})
 const run=(n,kind='clear')=>{
  for(let i=0;i<Math.round(20*n);i++)life.tick(.05,t+=50,{...clear,kind})
 }
 life.tick(0,t,clear)
 return {life,run,go:(id,d)=>life.approach(id,p.id,d),goal:id=>life.serialize().residents.find(a=>a.id===id).brain.goal}
}
const chair=type=>({id:'place',type,name:'木椅',kind:type==='swing'?'swing':'rest',x:900,y:1035,baseX:900,baseY:1000,k:1})
const walkers=[{id:'xi',name:'小汐',species:'human',x:860,y:1080},{id:'cat',name:'小猫',species:'cat',x:940,y:1080},
 {id:'master',name:'阿正',species:'human',x:742,y:1064}]

test('all physical seats have a reachable approach in front of the actual sprite',()=>{
 let count=0
 for(const scene of Object.values(maps)){
  const p0=scene.people[0]
  const life=TownLife.create({people:[p0],places:scene.places,blocks:scene.blocks,bounds:scene.bounds,now:noon})
  const a=life.actors[0]
  for(const p of scene.places.filter(p=>['bench','swing','fishing','parasol'].includes(p.type))){
   const o=scene.scenery.find(o=>o.point===p.id)
   assert.equal(o.type,p.type)
   assert.deepEqual([o.x,o.y],[p.baseX,p.baseY])
   for(const d of p.type==='bench'?[-1,1]:[0]){
    assert.ok(life.approach(a.id,p.id,d),p.name)
    const {goal}=life.serialize().residents[0].brain
    assert.equal(goal.slot,d)
    assert.ok(goal.y>o.y&&goal.y<o.y+40&&Math.abs(goal.x-o.x)<50)
    assert.ok(life.approach(a.id,p.id))
    assert.equal(a.moving,false)
    count++
   }
  }
 }
 assert.ok(count>=35)
})

test('a full bench keeps separate slots on a walk, a shared rest and a save',()=>{
 const p=chair('bench'),sim=scene(p,walkers)
 assert.ok(sim.go('xi',-1))
 assert.ok(sim.go('cat',-1))
 assert.equal(sim.goal('cat').slot,1)
 assert.ok(!sim.go('master'))
 sim.run(1)
 const next=scene(p,walkers,sim.life.serialize())
 assert.ok(!next.go('master'))
 next.run(3)
 const {life}=next
 const [a,b,c]=life.actors
 assert.equal(a.seat.slot,-1);assert.equal(b.seat.slot,1)
 assert.ok(life.seatAction(c,p).blocked)
 assert.ok(life.inspect(a.id).friends.length)
 const again=scene(p,walkers,life.serialize())
 assert.equal(again.life.activityAge(again.life.actors[0]),life.activityAge(a))
 assert.ok(again.go(a.id));again.run(.9)
 assert.equal(again.life.actors[0].seat,undefined)
 assert.equal(again.life.actors[1].seat.slot,1)
 assert.ok(again.life.act('call',670,1385,b.id))
 assert.equal(again.life.actors[1].seat,undefined)
})

test('a swing accepts a human or animal, rejects a second rider and releases on cancellation or rain',()=>{
 const p=chair('swing'),sim=scene(p,walkers)
 assert.ok(sim.go('xi'));assert.ok(!sim.go('cat'))
 assert.ok(sim.go('xi'));assert.ok(sim.go('cat'));assert.ok(sim.go('cat'))
 assert.ok(sim.go('xi'));sim.run(5)
 const [a,b]=sim.life.actors
 assert.equal(a.activity,'swing-seat')
 assert.ok(!sim.go('cat'))
 sim.run(1,'rain')
 assert.ok(!a.seat)
 assert.ok(sim.life.seatAction(b,p).blocked)
 const other=scene(p,walkers.slice(1))
 assert.ok(other.go('cat'));other.run(5)
 assert.equal(other.life.actors[0].activity,'swing-seat')
})
test('an interrupted climb reverses from the current step even before the rider is seated',()=>{
 for(const walker of walkers.slice(0,2)){
  const p=chair('swing'),{life,go,run}=scene(p,[walker]),a=life.actors[0]
  assert.ok(go(a.id))
  for(let i=0;!a.seat&&i<100;i++)run(.05)
  assert.ok(a.seat)
  const frame={...p,x:p.baseX,y:p.baseY,v:.02},step={}
  const progress=()=>sittingPose(a,step,frame,life.activityAge(a),life.remaining(a),.05,scaleFor(a)).sit.u
  run(.5)
  const before=progress()
  assert.ok(before>0&&before<1)
  assert.ok(go(a.id))
  assert.ok(Math.abs(progress()-before)<.001)
  run(.05)
  assert.ok(progress()<before)
  run(.5)
  assert.ok(!a.seat)
 }
})

test('light rain under the parasol is sheltered, a thunderstorm clears it',()=>{
 const p=chair('parasol'),sim=scene(p,walkers.slice(0,1))
 sim.run(.5,'rain')
 assert.ok(sim.go('xi'));sim.run(5,'rain')
 const [a]=sim.life.actors
 assert.equal(a.activity,'parasol-seat')
 sim.run(1,'storm')
 assert.ok(!a.seat)
})

test('every swing rider follows the loaded plank and residents hold both moving cords',()=>{
 const swing=maps.isle.scenery.find(o=>o.type==='swing')
 for(const scene of Object.values(maps))for(const a of scene.people){
  const actor={...a,dir:1,activity:'swing-seat',seat:{place:'swing',slot:0},state:'idle',action:'坐在秋千上看海',
   x:swing.x,y:swing.y+28}
  const k=scaleFor(actor),step={}
  for(let i=0;i<=70;i++){
   const t=i/24,frame={...swing,v:swingFrame(t,clear,1)},board=seat(frame.v)
   const pos=sittingPose(actor,step,frame,2+t,12,1/24,k)
   const {sit,x,y}=pos
   assert.equal(sit.q,1)
   assert.ok(Math.abs(x-swing.x-board.x*swing.k)<.001)
   assert.ok(Math.abs(y-pos.hip-swing.y-(board.y-6)*swing.k)<.001)
   if(a.species!=='human')continue
   const rig=residentRig(actor,t,0,{sit,season:'summer'})
   assert.equal(rig.seated,1)
   const fail=a.id+' at '+frame.v
   for(const {hand,grasp,d,shoulder,elbow,wrist,ropeAngle} of rig.arms){
    const h=(y+hand.y*k-swing.y)/swing.k,u=(h-board.top)/(board.y-board.top)
    assert.equal(grasp,1,fail)
    // Both hands close around the moving cord just above the shoulders,
    // with relaxed elbows and a full wrist between the cuff and fingers.
    assert.ok(hand.y<shoulder.y-1&&elbow.y>shoulder.y+3,fail)
    assert.ok(d*(hand.x-elbow.x)>7&&wrist.y<elbow.y,fail)
    assert.ok(Math.abs(Math.hypot(hand.x-wrist.x,hand.y-wrist.y)-6)<.5,fail)
    const {pull}=sit.grip
    if(a.id==='lang')assert.ok(pull>4&&pull<7,fail)
    else assert.equal(pull,0,fail)
    assert.ok(Math.abs(Math.tan(ropeAngle)+(board.x-d*pull/u)/(board.y-board.top))<.001,fail)
    assert.ok(u>0&&u<1,fail)
    assert.ok(Math.abs(x+k*hand.x-swing.x-swing.k*(d*(board.half-pull)+u*board.x))<.01,fail)
   }
   for(const {shoe,knee} of rig.legs){
    assert.ok(y+shoe.y*k<swing.y,fail)
    assert.ok(shoe.y>knee.y+10,fail)
   }
  }
 }
})
test('a new walking direction waits for the hands to leave the swing',()=>{
 const swing=maps.isle.scenery.find(o=>o.type==='swing')
 for(const id of ['netter','lang'])for(const side of [-1,1]){
  const frame={...swing,v:side*.126},k=scaleFor({species:'human',id})
  const a={id,species:'human',state:'idle',seat:{place:'swing',slot:0},x:frame.x,y:frame.y+28}
  const step={},stride={dx:side,dy:0,facing:side}
  const {sit}=sittingPose(a,step,frame,3,10,1/60,k)
  residentRig(a,0,0,{sit,stride},null)
  delete a.seat
  Object.assign(a,{state:'walk',moving:true})
  let released=false
  for(let i=1;i<=60;i++){
   a.x+=side*.55
   const pos=sittingPose(a,step,null,0,0,1/60,k,frame)
   const pose=residentRig(a,i/60,0,{sit:pos?.sit,stride},null)
   if(!pos?.sit.reach){
    if(!pos)assert.ok(pose.view.dx*side>.5)
    released=true
    continue
   }
   assert.ok(!released&&Math.abs(pose.view.dx)<.01)
   for(const {shoulder,elbow,wrist,hand} of pose.arms){
    assert.ok(Math.hypot(hand.x-shoulder.x,hand.y-shoulder.y)<33)
    assert.ok(Math.hypot(wrist.x-elbow.x,wrist.y-elbow.y)<16)
   }
  }
  assert.ok(released)
 }
})

test('a swing crosses each reversal in small continuous steps with no frozen frames',()=>{
 for(const h of [0,1]){
  let prev=seat(swingFrame(0,clear,h)).x,lastDelta
  for(let frame=1;frame<=360;frame++){
   const x=seat(swingFrame(frame/60,clear,h)).x
   const delta=x-prev
   assert.notEqual(delta,0)
   assert.ok(Math.abs(delta)<.58)
   if(lastDelta!==undefined)assert.ok(Math.abs(delta-lastDelta)<.024)
   prev=x;lastDelta=delta
  }
 }
})

test('letting go at the end of the arc keeps momentum and settles into the breeze',()=>{
 const motion={}
 const peak=1.55/2.23
 const at=seat(swingFrame(peak,clear,1,motion))
 const released=seat(swingFrame(peak,clear,0,motion))
 assert.deepEqual(released,at)
 assert.ok(Math.abs(seat(swingFrame(peak+1/60,clear,0,motion)).x-at.x)<.32)
 const steady=seat(swingFrame(peak+6,clear,0,motion))
 assert.ok(Math.abs(steady.x-seat(swingFrame(peak+6,clear,0)).x)<.01)
})

test('a rider grips before pushing off and lets go only after landing',()=>{
 const frame={...maps.isle.scenery.find(o=>o.type==='swing'),v:.02}
 for(const id of ['lang','xi']){
  const a={id,species:'human',seat:{place:'swing',slot:0},x:frame.x,y:frame.y+28}
  const step={},k=scaleFor(a)
  for(let n=0;n<=144;n++){
   const t=n/48,p=sittingPose(a,step,frame,t,3-t,1/48,k)
   if(p.sit.q>0)assert.equal(p.sit.reach,1)
   const rig=residentRig(a,t,0,{sit:p.sit},null)
   for(const {hand,wrist,shoulder} of rig.arms){
    const span=Math.hypot(wrist.x-hand.x,wrist.y-hand.y)
    assert.ok(span>3&&span<6.5,id+' wrist folded during transfer')
    assert.ok(Math.hypot(hand.x-shoulder.x,hand.y-shoulder.y)<33,id+' reached too far')
   }
   if(n===0||n===144)assert.deepEqual([p.x,p.y],[a.x,a.y])
  }
 }
})
