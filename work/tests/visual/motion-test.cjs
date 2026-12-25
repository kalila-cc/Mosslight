// Repeat the same commands at several desktop refresh rates without a live save.
const {root} = require('../paths.cjs')
const assert=require('node:assert/strict'),{buildSync}=require('esbuild')
const vm=require('node:vm')
const source=buildSync({stdin:{resolveDir:root,contents:`
 export {stridePose} from './src/actors/stride.js'
 export {animalRig,duckSteps} from './src/actors/animalRig.js'
 export {headView} from './src/actors/animalHead.js'
 export {residentRig} from './src/actors/residentRig.js'
 export {streamEnds,canInHand,rackGrip} from './src/render/watering.js'
 export {trackSteps} from './src/actors/motion.js'
 export {people} from './src/simulation/data.js'
 export {pawCycle} from './src/actors/paws.js'
 export {hash} from './src/render/pen.js'
 export {scaleFor} from './src/actors/cast.js'
`},bundle:true,format:'iife',globalName:'town',write:false}).outputFiles[0].text
const {animalRig,duckSteps,headView,residentRig,streamEnds,canInHand,rackGrip,trackSteps,stridePose,people,hash,pawCycle,scaleFor}=vm.runInNewContext(source+';town')
let sequences=0,frames=0,minimum=Infinity
for(const p of people.filter(a=>a.species!=='human')){
 for(const fps of [15,24,30,45,60]){
  const step=trackSteps(),a={...p,dir:1,state:'idle',action:'',moving:false}
  let stamp=0,old=step(a,0),dx=old.dx,dy=old.dy,angle=0,distance=0
  const at=(vx,vy,state='walk')=>{
   a.moving=state==='walk';a.state=state
   if(vx)a.dir=Math.sign(vx)
   a.x+=vx/fps;a.y+=vy/fps
   const s=step(a,stamp+=1000/fps)
   for(const k of ['dx','dy','speed','standing','weight','stepDistance','rear','spin','eat','play','curl'])assert(Number.isFinite(s[k]))
   assert(s.stepDistance>=distance)
   assert(Math.abs(Math.hypot(s.dx,s.dy)-1)<1e-6)
   assert([1,-1].includes(s.facing))
   if(a.moving&&s.standing>.1){
    const delta=Math.acos(Math.min(1,Math.max(-1,s.dx*dx+s.dy*dy)))
    assert(delta<8/fps+.00001,'heading skipped a turn')
    angle+=delta
   }
   assert(!(s.rear>=.68&&!s.back))
   dx=s.dx;dy=s.dy;distance=s.stepDistance;frames++
   return s
  }
  for(let i=0;i<fps;i++)at(38,0)
  assert(old.standing===1&&old.dx>.99)
  for(let i=0;i<fps;i++)at(-38,0)
  assert(angle>3&&old.dx<-.99)
  for(let i=0;i<fps;i++)at(0,-94)
  assert(old.rear>.99)
  if(a.species!=='duck'){
   const frame=()=>pawCycle(a.species,scaleFor(a),old.distance,hash(a.id),0,-1,1,old.stepDistance,old.run).period
   const start=frame();at(0,-94)
   const perCycle=1/((frame()-start+1)%1)
   assert(perCycle>4.5,'fast vertical run aliases at '+fps)
   minimum=Math.min(minimum,perCycle)
  }
  at(0,0,'eat')
  assert(old.eat===0&&old.standing>.8)
  let previous=0
  for(let i=0;i<fps;i++){
   const s=at(0,0,'eat')
   assert(s.eat>=previous&&s.eat<=previous+3.5/fps)
   previous=s.eat
  }
  assert(old.eat===1&&!old.standing)
  assert(at(0,0,'idle').eat>0)
  for(let i=0;i<fps;i++)at(0,0,'sleep')
  assert(old.curl===1&&old.eat===0)
  a.x+=440
  const resumed=step(a,stamp+5000)
  assert(!resumed.speed&&!resumed.weight&&!resumed.distance)
  sequences++
 }
}
console.log('Verified turns, stride, settling, eating, sleep and resume', {sequences,frames,minimumFramesPerCycle:minimum.toFixed(2)})

// A planted shoe must stay on the ground at the same world point. Include
// diagonal walks, both mirror directions, and each resident's phase offset.
const residents=people.filter(a=>a.species==='human')
assert.equal(residents.length,8)
let walks=0,contacts=0,maxGap=0,maxSlip=0
for(const p of residents){
 const id=hash(p.id)
 for(const fps of [15,24,30,45,60]){
  for(const [vx,vy] of [[0,-34],[0,34],[-24,-24],[24,-24],[-32,0],[32,0]]){
   const dir=vx<0?-1:1
   const a={...p,dir,moving:true,state:'walk'},next=trackSteps()
   let last,stamp=0
   next(a,stamp)
   for(let i=0;i<fps*2;i++){
    a.x+=vx/fps;a.y+=vy/fps
    const s=next(a,stamp+=1000/fps)
    if(i<fps/2)continue
    const pose=stridePose('human',s.bodyScale,s.facing,id,stamp/1000,s)
    const [left,right]=pose.feet
    assert.equal(s.soles.length,2)
    assert.equal(s.phaseOffset,id%113/113)
    assert.equal(pose.step,Math.floor(2*(s.humanCycles+s.phaseOffset)))
    for(const foot of pose.feet){
     const sole=s.soles.find(f=>f.side===foot.side*s.facing)
     assert.equal(foot.lift>0,sole.p>.56,p.id+' lift out of phase at '+fps+' fps')
     assert(Number.isFinite(foot.rock))
    }
    assert(left.lift===0||right.lift===0)
    if(!vx){
     maxGap=Math.max(maxGap,Math.abs(left.y-right.y))
     assert(Math.min(left.y,right.y)>-8 && Math.max(left.y,right.y)<7,'shoe hits hem or overextends')
     const flipped=stridePose('human',s.bodyScale,-dir,id,stamp/1000,s)
     for(const f of pose.feet){
      const other=flipped.feet.find(b=>b.side===-f.side)
      assert(Math.abs(other.x+f.x)<1e-7&&Math.abs(other.y-f.y)<1e-7,'support swapped on mirror')
     }
    }
    if(last){
     for(const f of pose.feet){
      const old=last.feet.find(b=>b.side===f.side)
      if(f.lift||old.lift)continue
      maxSlip=Math.max(maxSlip,Math.hypot(vx/fps+s.bodyScale*dir*(f.x-old.x),vy/fps+s.bodyScale*(f.y-old.y)))
     }
     if(last.step!==pose.step){
      const foot=pose.feet.find(f=>f.side===(pose.step%2?-dir:dir))
      assert.equal(foot.lift,0)
      contacts++
     }
    }
    last=pose
   }
   // Reversing a route should turn the body through the arc without
   // restarting the step counter or flipping the supporting leg.
   for(let i=0;i<fps;i++){
    a.x-=vx/fps;a.y-=vy/fps
    const prev=next(a,stamp),{dx,dy,humanCycles}=prev
    const s=next(a,stamp+=1000/fps)
    assert(dx*s.dx+dy*s.dy>=Math.cos(8/fps))
    assert(s.humanCycles>humanCycles)
   }
   a.moving=false;a.state='idle'
   for(let i=0;i<fps;i++)next(a,stamp+=1000/fps)
   assert.equal(next(a,stamp).weight,0)
   walks++
  }
 }
}
assert(walks&&contacts>walks)
assert(maxGap<12,'vertical step too long: '+maxGap)
assert(maxSlip<.002,'sliding sole: '+maxSlip)
console.log('Verified residents walking, turning and stopping', {walks,contacts,maxGap,maxSlip})

// Track the same shoe in town space, including the frame the coat mirrors.
let bends=0,turnSlip=0,peakRoll=0,peakLift=0,maxReach=0
for(const p of residents){
 let roll=0,lift=0
 for(const fps of [15,30,60,120]){
  const a={...p,dir:1,moving:false,state:'idle'},step=trackSteps(),id=hash(a.id)
  let stamp=0,s=step(a,0),last
  const move=(vx,vy)=>{
   const {dx,dy}=s
   a.moving=true
   a.x+=vx/fps;a.y+=vy/fps
   s=step(a,stamp+=1000/fps)
   assert(dx*s.dx+dy*s.dy>=Math.cos(8/fps),'heading snapped on launch')
   const g=stridePose('human',s.bodyScale,s.facing,id,stamp/1000,s)
   assert(g.feet[0].ground<=g.feet[1].ground,'shoe occlusion order')
   const feet=g.feet.map(f=>({
    side:f.side*s.facing,x:a.x+s.bodyScale*f.x*s.facing,y:a.y+s.bodyScale*f.ground,lift:f.lift
   }))
   for(const f of g.feet){
    lift=Math.max(lift,f.lift)
    roll=Math.max(roll,Math.abs(f.angle))
    maxReach=Math.max(maxReach,Math.hypot(f.x,f.ground/.6))
    if(!f.lift)assert.equal(Math.abs(f.angle),0)
   }
   if(last)for(const f of feet){
    const old=last.find(b=>b.side===f.side)
    if(!f.lift&&!old.lift)turnSlip=Math.max(turnSlip,Math.hypot(f.x-old.x,f.y-old.y))
   }
   last=feet
  }
  for(const [vx,vy] of [[32,-5.5],[24,24],[0,-34],[-34,0],[34,0],[-7,33]]){
   for(let i=0;i<fps*2;i++){
    move(vx,vy)
    if(i>=1.5*fps){
     const [l,r]=last
     const separation=Math.abs((r.x-l.x)*vy-(r.y-l.y)*vx)/Math.hypot(vx,vy)
     assert(separation>4*s.bodyScale,'diagonal shoe tracks overlap')
    }
   }
   bends++
  }
  const {dx,dy,facing}=s
  a.dir=-facing;a.moving=false
  for(let i=0;i<fps;i++)step(a,stamp+=1000/fps)
  assert(s.dx===dx&&s.dy===dy&&s.facing===facing,'idle mirror reset')
  last=null
  move(7,-33)
 }
 assert(roll>.25&&roll<.35&&lift>5,p.id+' invalid shoe roll or lift')
 peakRoll=Math.max(peakRoll,roll)
 peakLift=Math.max(peakLift,lift)
}
assert(maxReach<24,"shoe overextended during reversal")
assert(turnSlip<1e-6,'shoe slipped on a bend: '+turnSlip)
console.log('Verified resident diagonal tracks, contact depth, turns and restart',{bends,turnSlip,peakRoll,peakLift,maxReach})

// Each resident's coat and accessories share one rig. Sample both hand choices
// across the camera axis, an about-face and settling into conversation.
let checked=0,bookFrames=0
for(const p of residents){
 const id=hash(p.id)
 for(const held of [-1,0,1]){
  const a={...p,state:'walk',moving:true},step=trackSteps()
  let last
  for(let i=0;i<300;i++){
   const heading=i<180?i*Math.PI/90:Math.PI
   if(i===240){a.state='chat';a.moving=false}
   if(a.moving){a.x+=Math.cos(heading)*.65;a.y+=Math.sin(heading)*.65}
   if(Math.abs(Math.cos(heading))>.17)a.dir=Math.sign(Math.cos(heading))
   const stride=step(a,i*1000/60)
   const g=stridePose('human',stride.bodyScale,stride.facing,id,i/60,stride)
   const pose=residentRig(a,i/60,g.bob,{stride,umbrellaSide:held},g)
   const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
   const {head,collar,upper,arms,roll}=pose
   if(p.id==='book'){
    const carrying=arms.filter(arm=>arm.task==='book')
    assert.equal(carrying.length,1)
    const [arm]=carrying
    assert.equal(arm.d,held?-held:1,'book changed hands on a turn')
    assert(Number.isFinite(distance(arm.book,arm.hand)))
    bookFrames++
   }
   assert(Math.abs(distance(head,collar)-(p.id==='lang'?1.45:6.45))<1e-6,'head separated from collar')
   const left=arms.find(arm=>arm.d<0).shoulder,right=arms.find(arm=>arm.d>0).shoulder
   const width=(right.x-left.x)*Math.cos(roll)+(right.y-left.y)*Math.sin(roll)
   assert(Math.abs(width-32.4*upper.front)<1e-6,'shoulders out of phase with shirt')
   assert(Math.abs(left.z-right.z-32.4*upper.dx)<1e-6,'collar depth reversed')
   for(const {hip,knee,ankle,shoe} of pose.legs){
    assert(Math.abs(distance(ankle,shoe)-5.7)<1e-6,'ankle detached from shoe')
    assert(distance(hip,knee)<16&&distance(knee,ankle)<19,'knee overextended')
   }
   for(const {d,shoulder,elbow,wrist,grip,hand} of pose.arms){
    if(d===held){
     assert(distance(grip,wrist)<8,'grip detached from cuff')
     if(last)assert(distance(grip,last)<4,'umbrella jumped during turn')
     last=grip
    }else assert(Math.abs(distance(hand,wrist)-4.4)<1e-6,'hand detached from cuff')
    assert(distance(shoulder,elbow)<20&&distance(elbow,wrist)<16,'arm overextended')
   }
   checked++
  }
 }
}
console.log('Verified resident joints and grip',{checked,bookFrames})

// A turn is a change of viewpoint, not a swap of the carrying hand.
let samples=0
for(const p of residents){
 const a={...p,moving:true,state:'walk',action:''}
 for(const held of [-1,1]){
  let prev
  for(let deg=-180;deg<=180;deg++){
   const yaw=deg*Math.PI/180
   const stride={dx:Math.sin(yaw),dy:Math.cos(yaw),facing:deg<0?-1:1}
   const rig=residentRig(a,2,0,{stride,umbrellaSide:held},null)
   const grip=rig.arms.find(arm=>arm.d===held).grip
   const foot=rig.legs.find(leg=>leg.d===held).shoe
   if(prev){
    assert(Math.hypot(grip.x-prev.grip.x,grip.y-prev.grip.y)<.52,'grip teleported')
    assert(Math.hypot(foot.x-prev.foot.x,foot.y-prev.foot.y)<.18,'foot switched sides')
   }
   if(deg===0||Math.abs(deg)===180){
    const side=deg===0?held:-held
    assert.equal(Math.sign(grip.x),side)
    assert.equal(Math.sign(foot.x),side)
   }
   if(Math.abs(deg)===90){
    const near=-Math.sign(deg)
    assert.equal(rig.arms.at(-1).d,near)
    assert.equal(rig.legs.at(-1).d,near)
   }
   prev={grip,foot}
   samples++
  }
 }
}
console.log('Verified anatomical sides and projected depth',{samples})

// A resident walking past the viewer can start a task on the opposite
// side. During the turn the working wrist must stay on the same arm.
let taskFrames=0
for(const p of residents)for(const dir of [-1,1])for(const held of [-1,0,1]){
 for(const task of ['water','gift']){
  const a={...p,moving:true,dir:-dir,state:'walk',action:''}
  const stride={dx:-.12*dir,dy:.99,facing:-dir}
  const opts={stride,umbrellaSide:held}
  residentRig(a,0,0,opts,null)
  a.moving=false
  a.dir=dir
  a.state=task==='gift'?'chat':'idle'
  a.action=task==='gift'?'送出小礼物':'提着浇水壶'
  if(task==='water')a.watering={stage:'carry',dir,hand:held?-held:dir}
  if(task==='gift')opts.onGiftHand=()=>{}
  let prev
  for(let frame=1;frame<=36;frame++){
   const pose=residentRig(a,frame/60,0,opts,null)
   const work=pose.arms.filter(arm=>arm.task===task)
   assert.equal(work.length,1)
   const {d,hand,direction}=work[0]
   assert.equal(d,held?-held:dir,'prop switched hands while turning')
   assert.equal(direction,dir,'prop changed direction')
   if(prev)assert(Math.hypot(hand.x-prev.x,hand.y-prev.y)<2,'prop jumped')
   prev=hand
   taskFrames++
  }
 }
}
console.log('Verified watering and gift gestures',{taskFrames})

// Contact stays continuous when the cached shelf sprite gives the can
// to a hand. Test both ends of the shelf, both diagonals and all slots.
for(const dir of [-1,1])for(const id of ['farmer','gardener']){
 const a={id,species:'human',moving:false,state:'idle',dir,action:'给胡萝卜浇水'}
 const rig=()=>residentRig(a,0,0,{},null)
 assert(!rig().arms.some(arm=>arm.task==='water'),'a label cannot create a can')
 for(const stage of ['put','take']){
  for(const progress of [.475,.48,.52,.525]){
   const w=a.watering={stage,dir,hand:-dir,x:dir*34,y:-17,progress,time:progress*1.55}
   const arm=rig().arms.find(p=>p.task==='water')
   assert.equal(!!arm.can,canInHand(w))
   assert(Math.hypot(arm.hand.x-w.x-rackGrip.x,arm.hand.y-w.y-rackGrip.y)<.01,'grip misses rack')
  }
 }
 for(const offset of [54,81,108])for(let j=0;j<=180;j++){
  const p=j/180,w=a.watering={stage:'pour',dir,hand:-dir,x:dir*offset,y:-18,progress:p,time:p*5.6}
  const arm=rig().arms.find(p=>p.can)
  assert(arm&&!arm.grip)
  assert.equal(arm.hand.x,arm.can.x)
  if(!arm.can.flow)continue
  const {x,y,endX,endY}=streamEnds(arm.can)
  assert((endX-x)*dir>10 && endY-y>1,'water must fall in front of the spout')
  assert(Math.abs(endX-w.x)<40 && endY-w.y<-23 && endY-w.y>-30,'missed the front row')
 }
}
console.log('Checked rack, hand and watering can contacts')

// Rotate on both diagonals and through the rear seam. Check actual world
// contacts (not just the nominal cycle), joint chains, and face visibility.
{
 let locks=0,webs=0,frames=0,pivots=0,maxDrift=0,maxSpan=0
 for(const original of people.filter(p=>p.species!=='human')){
  for(const fps of [15,30,60]){
   const actor={...original,dir:1,state:'walk',action:'',moving:true}
   const track=trackSteps(),k=scaleFor(actor)
   let old=track(actor,0),yaw=old.yaw,contacts=null
   for(let i=1;i<=fps*11;i++){
    const t=i/fps,heading=t<4?Math.PI*t*.72:t<6?-Math.PI*.42:t<8?.92*Math.PI:.11
    actor.moving=t<9
    const speed=actor.moving?48+26*Math.sin(t*2.53):0
    actor.x+=Math.sin(heading)*speed/fps
    actor.y+=Math.cos(heading)*speed/fps
    actor.dir=Math.sin(heading)<0?-1:1
    const s=track(actor,i*1000/fps)
    assert(Math.abs(Math.atan2(Math.sin(s.yaw-yaw),Math.cos(s.yaw-yaw)))<=8.41/fps)
    yaw=s.yaw
    if(actor.species==='duck'){
     const feet=duckSteps(k,actor.id,s,Math.sin(yaw),Math.cos(yaw),s.standing)
     for(let j=0;j<2;j++){
      const now=s.contacts?.[j],last=contacts?.[j]
      assert(Number.isFinite(feet[j].ground)&&feet[j].lift>=0)
      if(!last||!now||now.phase<last.phase||now.lift||last.lift)continue
      assert(now.x===last.x&&now.y===last.y,'web missed its contact')
      webs++
     }
     contacts=s.contacts
     continue
    }
    const rig=animalRig(actor,k,t,s)
    const {neck,head,shoulder}=rig
    assert(Math.abs(neck.yaw-s.yaw)<1e-6,'coat rotated independently of ribs')
    assert(Math.abs(head.yaw-neck.yaw-s.neck)<1e-6,'head turned twice')
    assert(Math.hypot(neck.root.x-shoulder.x,neck.root.y-shoulder.y)<4.6)
    assert(Math.hypot(neck.atlas.x-head.x,neck.atlas.y-head.y)<14)
    for(const axis of ['x','y']){
     const lo=Math.min(neck.root[axis],neck.atlas[axis]),hi=Math.max(neck.root[axis],neck.atlas[axis])
     assert(neck[axis]>=lo-1e-6&&neck[axis]<=hi+1e-6,'collar left neck')
    }
    assert.equal(rig.legs.length,4)
    assert.equal(rig.legs.filter(p=>p.depth>=0).length,2)
    for(const p of rig.legs){
     for(const joint of [p.top,p.bend,p.hock,p.foot])assert(Number.isFinite(joint.x)&&Number.isFinite(joint.y))
     assert(p.foot.y<=p.ground+.00001)
     const span=Math.hypot(p.top.x-p.foot.x,p.top.y-p.foot.y)
     maxSpan=Math.max(span,maxSpan)
     assert(span<56,'overextended leg '+actor.id+' '+span)
     if(!contacts||!s.contacts)continue
     const j=(p.end>0?2:0)+(p.side>0?1:0),last=contacts[j],curr=s.contacts[j]
     if(curr.pivot)pivots++
     if(curr.phase<last.phase||curr.lift>0||last.lift>0)continue
     const err=Math.hypot(actor.x+p.foot.x*k-last.x,actor.y+p.foot.y*k-last.y)
     assert(err<.0001,'sliding paw '+actor.id+' '+err)
     maxDrift=Math.max(maxDrift,err);locks++
    }
    contacts=s.contacts;frames++
   }
   assert(Math.abs(yaw)<.0001)
  }
  if(original.species==='duck')continue
  for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI]){
   const h=headView(original.species,angle)
   const visible=h.eyes.filter(e=>e.visible>.01)
   assert.equal(visible.length,angle===0?2:angle===Math.PI?0:1)
   if(visible.length===1)assert.equal(visible[0].d,-Math.sign(angle))
   assert(h.ears[0].z<=h.ears[1].z)
  }
 }
 assert(locks>5000&&pivots>0&&webs>200)
 console.log('Animal skeletons, heading, paw contacts, pivots and settling',{frames,locks,webs,pivots,maxDrift,maxSpan})
}
