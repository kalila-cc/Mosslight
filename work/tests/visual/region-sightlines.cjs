// A brief pass behind a solid tree is natural. A permanent interaction
// point hidden behind the same tree is a layout error. Check the actual
// painted silhouettes at both pet and resident head heights.
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const path=require('node:path')
const source=`
 import {createDepth} from './src/render/depth.js'
 import {createWorld} from './src/render/world.js'
 import {maps} from './src/regions/network.js'
 import {drawPiers,drawMapFerry,scheduledSpots} from './src/media/world-map/scene.js'
 import {beachCoast} from './src/media/world-map/terrain.js'
 import {serviceAt,boardingMs,disembarkMs,services} from './src/regions/timetable.js'
 import {aboard,ferryPose} from './src/regions/fairway.js'
 import {drawFerry,drawPassenger,gangwayActors} from './src/scenery/jetty.js'
 import {wildlife,drawWild} from './src/regions/art/wildlife.js'
 import {sprite} from './src/scenery/scenery.js'
 import {jettyPoint,jettyView,overJetty} from './src/simulation/footprints.js'
 import {bayRails,isleRails} from './src/simulation/piers.js'
 import {residentRig} from './src/actors/residentRig.js'
 import {runnerArm} from './src/actors/langKit.js'
 import {hillProps} from './src/regions/art/woodlandProps.js'
 import {sittingPose} from './src/regions/art/rest.js'
 import {swingFrame,seat} from './src/regions/art/furniture.js'
 import {fireFrame} from './src/scenery/camp.js'
 import {animal,scaleFor} from './src/actors/cast.js'
 import {headView} from './src/actors/animalHead.js'
 import {terminals,bridge,bridgePoint} from './src/regions/geography.js'
 import {bridgeDeck} from './src/regions/art/footbridge.js'
 window.checkFawn=()=>{
  const errors=[]
  let prev
  for(let deg=-180;deg<=180;deg++){
   const {ears}=headView('fawn',deg*Math.PI/180)
   const tips=ears.map(e=>({x:e.x+23*e.length*Math.sin(e.turn),
    y:e.y-23*e.length*Math.cos(e.turn),d:e.d,root:e.x}))
   for(const tip of tips){
    const p=prev?.find(v=>v.d===tip.d)
    if(p&&!(Math.hypot(p.x-tip.x,p.y-tip.y)<1.2))errors.push([deg,'jump'])
    if((Math.abs(deg)<=34||Math.abs(deg)>=146)&&
       !(Math.abs(tip.x)>Math.abs(tip.root)+7&&tip.x*tip.root>0))errors.push([deg,'turned inward'])
   }
   // In profile the far tip should clear the near one above the crown.
   if(Math.abs(deg)===90&&tips[1].y-tips[0].y<6)errors.push([deg,'hidden far ear'])
   prev=tips
  }
  return errors
 }
 // Test actual foreground pixels, including the shore-side posts where
 // someone on sand can walk behind the full length of the back row.
 window.checkPierDepth=season=>{
  const depth=createDepth(),misses=[]
  for(const [site,type,rows] of [[maps.town,'dockRope',bayRails],[maps.isle,'jettyRail',isleRails]]){
   const rails=site.scenery.filter(o=>o.type===type)
   depth.prepare(rails,0,{season})
   for(const [v,row] of rows.entries()){
    const rail=rails.find(o=>o.v===v)
    if(!rail){misses.push([type,v,'missing']);continue}
    for(const {x,y} of row.posts){
     if(depth.objectAt(x,y-22,y-28)!==rail)misses.push([type,v,x,'behind'])
     if(depth.objectAt(x,y-22,y+28)===rail)misses.push([type,v,x,'in front'])
    }
    if(row.gap>0){
     const a=row.posts[row.gap-1],b=row.posts[row.gap]
     for(const dx of [-64,0,64])if(depth.covered((a.x+b.x)/2+dx,(a.y+b.y)/2-10))
      misses.push([type,'gangway',dx])
    }
   }
  }
  return misses
 }
 // Covering the near rail is wrong for a walker on the planks. So is
 // drawing the rear piling over a rider's face during the handoff. Render
 // the same moment with and without that post, and also without the rider.
 window.checkBoarding=()=>{
  const el=document.createElement('canvas')
  el.style='width:360px;height:300px'
  document.body.appendChild(el)
  const post=bayRails[1].posts[2],port=terminals.town.sea
  const a={...maps.town.people.find(p=>p.id==='lang'),x:post.x,y:port.y,dir:1,journey:'ride',action:''}
  const rail=maps.town.scenery.find(o=>o.type==='dockRope'&&o.v===1)
  const site={...maps.town,member:()=>a}
  const sky={season:'summer',kind:'clear',daylight:1,dusk:0}
  const scene=createWorld(el,{hero:()=>a,region:site,sky,hide:true,effects:[],life:{actors:[a]},
   view:{x:post.x,y:post.y-17},settings:{zoom:3,marker:false,speech:false}})
  function sample(scenery,ids){
   site.scenery=scenery
   const castOff=1000+boardingMs
   site.service=()=>({travel:0,here:false,leg:{ids,departed:1000,castOff,arrive:castOff+1000*services.sea.ride}})
   scene.draw(0,1200,1000)
   return el.getContext('2d').getImageData(el.width/2-4,el.height/2-4,8,8).data.join()
  }
  try{
   const bare=sample([rail],[]),person=sample([],[a.id])
   return bare!==person&&sample([rail],[a.id])===person
  }finally{el.remove()}
 }
 // Freeze wind, rain particles and boat roll. The instant the seated
 // character passes between the two paint layers must not flash or shift.
 window.checkCabin=()=>{
  const el=document.createElement('canvas')
  el.style='width:420px;height:380px'
  document.body.appendChild(el)
  const port=terminals.town.sea,ids=['lang']
  const a={...maps.town.people.find(p=>p.id===ids[0]),x:port.x,y:port.y,dir:1,journey:'ride',action:''}
  const site={...maps.town,member:()=>a,scenery:[]}
  const sky={season:'summer',kind:'rain',daylight:1,dusk:0}
  const scene=createWorld(el,{hero:()=>a,region:site,sky,hide:true,effects:[],life:{actors:[a]},
   view:{x:port.x-9,y:port.berthY-40},settings:{zoom:3,marker:false,speech:false}})
  const errors=[]
  try{
   for(const back of [false,true]){
    if(back)delete a.journey
    const span=back?disembarkMs:boardingMs
    const leg={ids,departed:0,castOff:span,arrive:span+services.sea.ride*1000}
    site.landing=back?{ids,start:0,duration:span}:null
    site.service=(mode,now)=>mode==='rail'?serviceAt('rail',now,'town'):
     back?{travel:0,here:true,left:services.sea.dwell-now/1000}:{travel:0,here:false,leg}
    let lo=0,hi=span
    while(hi-lo>1){
     const at=Math.floor((lo+hi)/2)
     if(aboard(ids,site.member,at/span,back,span)[0].sit===1)hi=at
     else lo=at
    }
    function sample(ms){
     scene.draw(0,3456,back?span-ms:ms)
     return el.getContext('2d').getImageData(el.width/2-46,el.height/2-56,92,112).data
    }
    const before=sample(lo),after=sample(hi)
    let changed=0
    for(let j=0;j<before.length;j+=4)if(Math.abs(before[j]-after[j])>16)changed++
    if(changed>96)errors.push([back?'stand':'sit',changed])
    // While walking near the seat we can pick the rider under the
    // canopy, but never the vacant end of the route on the pier.
    sample(lo-600)
    const origin=scene.point(0,0),unit=scene.point(1,0).x-origin.x
    const at=(x,y)=>scene.hit((x-origin.x)/unit,(y-origin.y)/unit)
    if(at(port.x-9,port.berthY-34)!==a||at(a.x,a.y-34))errors.push(['hit',back])
   }
  }finally{el.remove()}
  return errors
 }
 // At equal lighting the foreground must not reveal internal strokes
 // (e.g. paws through a belly) while a rider settles into the seat.
 window.checkFur=()=>{
  const port=terminals.town.sea
  const a={...maps.town.people.find(p=>p.species==='squirrel'),x:port.x,y:port.y,dir:1,state:'idle'}
  const site={id:'town',member:()=>a}
  const leg={ids:[a.id],departed:0,castOff:boardingMs}
  let boat
  for(let t=0;t<boardingMs;t+=20){
   boat=ferryPose(site,{leg,travel:0},t)
   if(boat.passengers[0].sit>=.4)break
  }
  const sky={season:'spring',kind:'clear',daylight:1,ferry:boat}
  const el=document.createElement('canvas')
  el.width=el.height=300
  const c=el.getContext('2d',{willReadFrequently:true})
  c.setTransform(3,0,0,3,150-3*(port.x+boat.passengers[0].seat),260-3*port.berthY)
  const sample=()=>c.getImageData(120,127,60,92).data
  drawFerry(c,0,sky)
  const before=sample()
  drawPassenger(c,gangwayActors(boat,0)[0],0,sky)
  const after=sample()
  let changed=0
  for(let j=0;j<before.length;j+=4)if(Math.abs(before[j]-after[j])>10)changed++
  return changed
 }
 window.checkFootbridge=season=>{
  const el=document.createElement('canvas')
  const size=el.width=el.height=360
  const c=el.getContext('2d'),sx=size/2-bridge.x,sy=size/2-bridge.y
  c.translate(sx,sy);bridgeDeck(c,season)
  const pixels=c.getImageData(0,0,size,size).data
  const alpha=({x,y})=>pixels[((Math.round(y+sy)*size)+Math.round(x+sx))*4+3]
  for(let i=2;i<=98;i++)for(let j=-19;j<=19;j++){
   if(alpha(bridgePoint(i/100,j/20))<245)return [i,j,'open seam']
  }
  for(const u of bridge.posts)for(const d of [-1,1]){
   if(alpha(bridgePoint(u,d))<245)return [u,d,'floating post']
  }
  return null
 }
 window.checkAnglers=season=>{
  const errors=[],pier=maps.town.places.find(p=>p.kind==='angling')
  const {half,depth}=jettyView
  const widths=[-depth,depth].map(d=>{
   const l=jettyPoint(-half,d),r=jettyPoint(half,d)
   if(Math.abs(l.y-r.y)>.01)errors.push('tilted jetty')
   return r.x-l.x
  })
  if(widths[0]>=widths[1])errors.push('inverted jetty perspective')
  for(const site of Object.values(maps))for(const resident of site.people){
   if(resident.species!=='human')continue
   const a={...resident,dir:-1,state:'idle',moving:false,activity:'fishing',action:'在睡莲塘钓鱼'}
   const k=scaleFor(a)
   // Include setup, casting, waiting, lifting the fish, releasing it and packing up.
   for(const age of [0,.59,1.46,2.31,6,14.55,16.25,18.1,19.38,20]){
    const fishing={age,remaining:20-age,bite:true}
    const {seated,rod,pelvis,arms,legs}=residentRig(a,age,0,{season,fishing})
    const fail=what=>errors.push([a.id,age,what])
    if(!rod||seated>rod.fold)fail('seat without open stool')
    if(age===0||age===20){
     if(seated||rod.fold||rod.opacity)fail('not standing at start or end')
     continue
    }
    if(age<1||age>19){
     if(!(seated>0&&seated<1))fail('missing sit or stand transition')
     continue
    }
    if(seated!==1||Math.abs(pelvis.x-20)>5||Math.abs(pelvis.y+21)>4)fail('hips missed stool')
    for(const {hip,knee,ankle,shoe} of legs){
     if(!(hip.x-knee.x>14&&Math.abs(knee.y-hip.y)<5&&ankle.y-knee.y>8))fail('legs not bent toward water')
     if(!overJetty((pier.x-pier.baseX+shoe.x*k)/pier.k,(pier.y-pier.baseY+shoe.y*k)/pier.k,-9))fail('shoe off pier')
    }
    for(const {d,hand,task,book} of arms){
     const x=rod.grip.x+d*6.9*Math.cos(rod.angle),y=rod.grip.y+d*6.9*Math.sin(rod.angle)
     if(book||task!=='rod'||Math.hypot(x-hand.x,y-hand.y)>.05)fail('hand missed grip')
    }
   }
  }
  return errors
 }
 window.checkHarbours=()=>{
  const mask=document.createElement('canvas'),vessel=document.createElement('canvas')
  mask.width=1000;mask.height=1030;vessel.width=160;vessel.height=130
  const c=mask.getContext('2d',{willReadFrequently:true}),v=vessel.getContext('2d',{willReadFrequently:true})
  c.setTransform(2,0,0,2,-1640,-480)
  c.fill(beachCoast,'evenodd')
  drawPiers(c,'winter')
  const shore=c.getImageData(0,0,mask.width,mask.height).data
  // Sample both directions, including the swells during each dwell. Only the
  // mooring ropes are allowed to touch the pier. Test the actual hull pixels.
  for(let i=0;i<=608;i++){
   const t=i/8,boat=scheduledSpots(t,serviceAt('rail',t*1000,'town'),serviceAt('sea',t*1000,'town')).boat
   const x=Math.round(2*boat.x)-80,y=Math.round(2*boat.y)-96
   v.resetTransform();v.clearRect(0,0,160,130)
   v.setTransform(2,0,0,2,-x,-y)
   drawMapFerry(v,t,{...boat,tied:0},{season:'winter',daylight:1,kind:'clear'})
   const hull=v.getImageData(0,0,160,130).data
   for(let j=0;j<130;j++)for(let i=0;i<160;i++){
    if(hull[(j*160+i)*4+3]<90)continue
    if(shore[((j+y-480)*mask.width+i+x-1640)*4+3]>90)return [t,(x+i)/2,(y+j)/2]
   }
  }
  return null
 }
 // A startled tit can face the camera mid-stroke. Its two wings and
 // tucked feet must stay in place when the visible side changes.
 window.startledTurns=()=>{
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  ctx.canvas.width=ctx.canvas.height=200
  const sky={kind:'clear',daylight:1,season:'summer'},issues=[]
  for(const [turn,x,y] of [[29.8,2295,467],[22.69,3359.3,2019]]){
   const render=t=>{
    const bird=wildlife(maps.valley,{has:()=>true},t,sky,[{x,y}]).find(o=>o.kind==='tit'&&Math.abs(o.x-x)<110)
    if(!bird||bird.flight<.5||bird.profile>.001)throw Error('missed startled turn')
    ctx.resetTransform();ctx.clearRect(0,0,200,200)
    ctx.translate(100,130);ctx.scale(3/bird.k,3/bird.k);ctx.translate(-bird.x,-bird.fy)
    drawWild(ctx,bird,t)
    return ctx.getImageData(0,0,200,200).data
   }
   const a=render(turn-1e-6),b=render(turn+1e-6)
   let changed=0
   for(let i=0;i<a.length;i+=4){
    if(Math.abs(a[i+3]-b[i+3])>70||Math.abs(a[i]*a[i+3]-b[i]*b[i+3])>16000)changed++
   }
   if(changed>60)issues.push([turn,changed])
  }
  return issues
 }
 window.checkLandings=season=>{
  const sky={season,daylight:1,kind:'clear',tide:{level:.4}}
  const depth=createDepth(),issues=[]
  for(const site of [maps.isle,maps.valley]){
   const all=wildlife(site,{has:()=>true},12.7,sky,[])
   const birds=all.filter(o=>['tit','pelican','pecker'].includes(o.kind))
   if(birds.length!==(site===maps.isle?1:3))issues.push([site.id,'count'])
   for(const b of birds){
    const support=b.kind==='pelican'?'jettyRail':b.kind==='pecker'?'birch':b.x<3000?'fence':'fishing'
    depth.prepare(site.scenery.filter(o=>o.type===support),12.7,sky,site)
    for(const d of [-1,1]){
     const x=b.kind==='pecker'?b.x+2:b.x+d*3.84*b.k
     const y=b.kind==='pecker'?b.fy+(d>0?0:-10*b.k):b.fy+2.5
     if(!depth.objectAt(x,y)||depth.covered(x,y,b.y))issues.push([support,d,x,y])
    }
   }
  }
  return issues
 }
 window.checkPerch=season=>{
  const site=maps.valley,tree=site.owlTree
  const owl=wildlife(site,{has:()=>true},0,{season,daylight:1,kind:'clear'},[]).find(o=>o.kind==='owl')
  const {im,w,h}=sprite(tree,season),ctx=im.getContext('2d')
  const x=(owl.x-tree.x)/tree.k,y=(owl.fy-tree.y)/tree.k
  if(x>-35||owl.y<=tree.y)return false
  // The outer leaves must clear a passing hat when the tree and owl
  // change sides. Measure the solid pixels, including winter twigs.
  const limb=site.blocks.find(b=>b.type==='bough'),depth=createDepth()
  depth.prepare([tree],0,{season})
  const branchY=owl.fy+5*tree.k
  if(!depth.covered(owl.x,branchY,tree.y-25)||depth.covered(owl.x,branchY,tree.y+25))return false
  for(let u=tree.x-145;u<limb.x-limb.rx+42;u++){
   for(let v=owl.fy-36;v<owl.fy+24;v++)if(depth.covered(u,v))return false
  }
  // At the station gate's depth switch even the tallest hat should
  // be below the cord and the row of fabric and bulbs over the road.
  const flags=site.scenery.find(o=>o.type==='flags'&&o.x<1500)
  depth.prepare([flags],0,{season})
  for(let u=1020;u<=1160;u+=2){
   for(let v=flags.y-145;v<=flags.y;v+=2)if(depth.covered(u,v))return false
  }
  // Both feet rest on the painted side branch and the branch meets the trunk.
  for(let u=x-7;u<=0;u++){
   const px=Math.round((u+w/2)*1.65),py=Math.round((y+5)*1.65+h*1.65)
   if(ctx.getImageData(px,py,1,1).data[3]<200)return false
  }
  return true
 }
 window.checkSeats=season=>{
  const failures=[]
  for(const site of Object.values(maps)){
   const depth=createDepth()
   depth.prepare(site.scenery,0,{season,kind:'clear',daylight:1})
   for(const o of site.scenery){
    if(!['bench','swing','fishing','parasol'].includes(o.type))continue
    for(const slot of o.type==='bench'?[-1,1]:[0])for(const species of ['human','cat']){
     const a={species,seat:{place:o.point,slot},x:o.x+slot*40,y:o.y+28}
     for(const v of o.type==='swing'?[-.13,0,.13]:[o.v]){
      const pos=sittingPose(a,{},{...o,v},4,9,1/30,scaleFor(a))
      const head=pos.y-(species==='human'?89:56)
      for(const i of [-23,0,23])for(const j of [-22,-10,0,12,29]){
       const prop=depth.objectAt(pos.x+i,head+j,a.y)
       if(prop)failures.push([season,o.point,slot,species,prop.type,prop.x,prop.y])
      }
     }
    }
   }
  }
  return failures
 }
 // Test the actual tool contacts, legs and route through the junction.
 // The normal point scan only probes heads at the centre of a destination.
 window.checkWatering=season=>{
  const failures=[],site=maps.town,depth=createDepth()
  depth.prepare(site.scenery,0,{season,kind:'clear',daylight:1})
  const rack=site.scenery.find(p=>p.type==='watering')
  function visible(name,x,y){
   for(const h of [8,46,88,118])for(const side of [-16,0,16]){
    const item=depth.objectAt(x+side,y-h,y)
    if(item)failures.push([name,x,y,h,item.type,item.x,item.y])
   }
  }
  for(const d of [-1,1])visible('rack',rack.x+d*34,rack.y+17)
  for(const crop of site.scenery.filter(p=>p.type==='crop')){
   for(const x of [-108,-81,-54,54,81,108])visible(crop.plot,crop.x+x,crop.y+18)
  }
  for(let x=rack.x-40;x<4230;x+=12){
   const lamp=depth.objectAt(x,1040,1051)
   if(lamp?.type==='lamp')failures.push(['crossing',x,lamp.y])
  }
  return failures
 }
 // Check the actual contours. A correct palm centre alone cannot catch
 // a round cap cutting into the chest, or a bail looping around the lip.
 window.checkDetails=season=>{
  const ctx=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  const k=4,errors=[]
  ctx.canvas.width=ctx.canvas.height=100*k
  const swing=maps.isle.scenery.find(o=>o.type==='swing')
  const a={...maps.town.people.find(p=>p.id==='lang'),state:'idle',dir:1,moving:false,activity:'swing-seat',seat:{place:'swing',slot:0},x:swing.x,y:swing.y+28}
  function checkShirt(actor,options,sides,where){
   const {arms,root,roll}=residentRig(actor,2,0,options)
   // Read across the shirt in its own frame. A closed outline around
   // the shoulder would cut this row between the collar and cuff.
   ctx.setTransform(k,0,0,k,50*k,80*k)
   ctx.clearRect(-50,-80,100,100)
   ctx.rotate(-roll);ctx.translate(-root.x,-root.y)
   const size=scaleFor(actor)
   ctx.scale(1/size,1/size)
   animal(ctx,actor,2,{...options,noShadow:true})
   for(const d of sides){
    const {hand,elbow}=arms.find(arm=>arm.d===d)
    // The underarm crease is visible while the hands are still down.
    if(hand.y<elbow.y){
     const row=ctx.getImageData((d<0?31:62)*k,29*k,7*k,1).data
     for(let i=0;i<row.length;i+=4){
      if(row[i]<151||row[i+3]<230){errors.push(['shoulder',d,where]);break}
     }
    }
    // The sleeve bands stop at the armpit as Lang raises his arms.
    const chest=ctx.getImageData((50+d*14)*k,33*k,1,6*k).data
    for(let i=0;i<chest.length;i+=4){
     if(chest[i+1]>215&&chest[i+2]>180){errors.push(['stripe',d,where]);break}
    }
   }
  }
  for(const dir of [-1,1]){
   const reaction={kind:'call',progress:.5,dir}
   checkShirt({...a,dir,reaction},{season},[-dir],'waving')
  }
  for(const age of [.46,.52,.58]){
   const {sit}=sittingPose(a,{},{...swing,v:0},age,10,1/30,scaleFor(a))
   checkShirt(a,{season,sit},[-1,1],age)
  }
  for(const v of [-.126,0,.126]){
   const {sit}=sittingPose(a,{},{...swing,v},2,10,1/30,scaleFor(a))
   const {arms,view,style}=residentRig(a,2,0,{season,sit})
   checkShirt(a,{season,sit},[-1,1],v)
   for(const arm of arms){
    const {elbow:e,wrist:w}=arm
    ctx.resetTransform();ctx.clearRect(0,0,400,400)
    ctx.translate(200,200);ctx.scale(k,k)
    ctx.rotate(-Math.atan2(w.y-e.y,w.x-e.x))
    ctx.translate(-.4*e.x-.6*w.x,-.4*e.y-.6*w.y)
    runnerArm(ctx,arm,view,false,style)
    const cut=ctx.getImageData(200,160,1,80).data
    // The inside of the bend can overlap the rolled sleeve. Sample from
    // the bone towards the outside edge, where the outline is unobstructed.
    let width=0
    for(let i=arm.d>0?40:39;i>=0&&i<80&&cut[i*4+3]>127;i+=arm.d)width+=2/k
    const coat=season==='autumn'||season==='winter'
    if(width<(coat?10:8)||width>(coat?13:11))errors.push(['forearm',arm.d,v,width])
   }
  }
  for(const towel of [0,1]){
   ctx.setTransform(k,0,0,k,50*k,80*k)
   ctx.clearRect(-50,-80,100,100)
   hillProps(ctx,'pail',towel,512,season)
   const data=ctx.getImageData(0,0,400,400).data
   // Sample the handle inside the projected rim, not outside the pail.
   // The near bar is continuous down to its pin. The far one disappears.
   function woodAt(side,y){
    let wood=0
    for(let n=21*k;n<=27*k;n++){
     const i=4*((80+y)*k*400+50*k+side*n)
     if(data[i]===188&&data[i+1]===137&&data[i+2]===102&&data[i+3]===255)wood++
    }
    return wood
   }
   const pin=4*((80-22)*k*400+(50-23.5)*k)
   if(data[pin]!==186||data[pin+1]!==129||data[pin+2]!==83)errors.push(['bail pin',towel])
   for(let y=-46;y<=-27;y++){
    if(woodAt(-1,y)<k)errors.push(['near bail',y,towel])
    if((y<=-44&&woodAt(1,y)<k)||(y>=-39&&woodAt(1,y)))errors.push(['far bail',y,towel])
   }
  }
  return errors
 }
 // A hand may track the cord perfectly but disappear under loose hair.
 // Probe the rendered palms during the lift and at both ends of the arc.
 window.checkGrips=season=>{
  const swing=maps.isle.scenery.find(p=>p.type==='swing')
  const canvas=document.createElement('canvas'),k=3,errors=[]
  canvas.width=120*k;canvas.height=100*k
  const c=canvas.getContext('2d',{willReadFrequently:true})
  c.setTransform(k,0,0,k,60*k,100*k)
  for(const site of Object.values(maps))for(const resident of site.people){
   if(resident.species!=='human')continue
   const a={...resident,state:'idle',dir:1,moving:false,activity:'swing-seat',seat:{place:'swing',slot:0},x:swing.x,y:swing.y+28}
   const scale=scaleFor(a),r=Math.floor(4*k*scale)
   for(const v of [-.126,.126])for(const age of [.93,2]){
    const {sit}=sittingPose(a,{},{...swing,v},age,10,1/30,scale)
    const {arms}=residentRig(a,age,0,{season,sit})
    c.clearRect(-60,-100,120,100)
    animal(c,a,age,{season,sit,noShadow:true})
    for(const {d,hand} of arms){
     const x=Math.round(k*(60+hand.x*scale)),y=Math.round(k*(100+hand.y*scale))
     const rgba=c.getImageData(x-r,y-r,2*r,2*r).data
     let skin=0
     for(let i=0;i<rgba.length;i+=4){
      if(rgba[i]>233&&rgba[i+1]>207&&rgba[i+2]>165&&rgba[i+3]>240)skin++
     }
     if(skin<.40*(2*r)**2)errors.push([a.id,d,v,age])
    }
   }
  }
  return errors
 }
 window.checkSwing=()=>{
  const o=maps.isle.scenery.find(p=>p.type==='swing'),depth=createDepth(),images=new Set()
  for(let i=0;i<180;i++){
   const v=swingFrame(i/60,{kind:'clear'},1),f={...o,v,occupied:true},q=seat(v)
   const {im,behind}=sprite(f,'spring')
   images.add(im)
   for(const layer of behind)images.add(layer.im)
   depth.prepare([f],i/60,{season:'spring'})
   const hit=(x,y)=>depth.objectAt(f.x+x*f.k,f.y+y*f.k)===f
   if(!hit(q.x-49,q.y)||!hit(q.x+49,q.y)||hit(q.x,q.y-17))return [i,'plank']
   for(const d of [-1,1])for(const t of [.19,.5,.88]){
    const x=d*q.half+t*q.x,y=q.top+t*(q.y-q.top)
    if(!hit(x,y)||hit(x+6,y))return [i,d,t,'cord']
   }
  }
  // Lang bends the two cords slightly at the fingers. Test the actual
  // painted and pickable centre of both taut sections throughout the arc.
  for(const v of [-.126,0,.126])for(const age of [.82,1.02,1.8]){
   const a={id:'lang',species:'human',seat:{place:'swing',slot:0},x:o.x,y:o.y+28}
   const k=scaleFor(a)
   const frame={...o,v,occupied:true},pos=sittingPose(a,{},frame,age,10,1/30,k)
   const {board,grip}=pos.sit
   frame.grip=grip
   const pose=residentRig(a,age,0,{sit:pos.sit})
   depth.prepare([frame],0,{season:'spring'})
   for(const {d,hand} of pose.arms){
    const x=pos.x+k*hand.x,y=pos.y+k*hand.y
    for(const [sx,sy] of [[0,board.top],[board.x,board.y]]){
     const ax=o.x+o.k*(sx+d*board.half),ay=o.y+o.k*sy
     for(const u of [.1,.4,.85]){
      const px=x+(ax-x)*u,py=y+(ay-y)*u
      if(depth.objectAt(px,py)!==frame)return ['hand to cord',v,age,d,u]
     }
    }
   }
  }
  return images.size===3?[]:['unbounded drawings',images.size]
 }
 window.checkFire=()=>{
  const failures=[]
  for(const region of ['town','valley']){
   const fire=maps[region].scenery.find(p=>p.type==='fire')
   for(let i=0;i<=52;i++){
    const v=i?fireFrame(i/22,fire.seed):0
    const {im,w,h}=sprite({...fire,v},'spring')
    const ctx=im.getContext('2d')
    const pixel=(x,y)=>ctx.getImageData((w/2+x)*1.65,(h+y)*1.65,1,1).data
    const hot=([r,g,b,a])=>a>200&&r>221&&g>119&&r>b+60
    if(hot(pixel(0,-24))!==!!v||hot(pixel(0,-8)))failures.push([region,v,'wood order'])
    const depth=createDepth()
    depth.prepare([{...fire,v}],0,{season:'spring'})
    if(depth.covered(fire.x,fire.y-38*fire.k,fire.y-1)!==!!v||
       depth.covered(fire.x,fire.y-38*fire.k,fire.y+1))failures.push([region,v,'occlusion'])
   }
  }
  return failures
 }
 window.checkViews=season=>{
  const failures=[]
  for(const site of Object.values(maps)){
   const depth=createDepth()
   depth.prepare(site.scenery,0,{season,kind:'clear',daylight:1})
   for(const o of [...site.people,...site.places,...site.people.map(a=>a.home).filter(Boolean)]){
    const pair=o.kind?o.spots||[[-43,7],[43,7]]:[]
    for(const [dx,dy] of [[0,0],...pair]){
    const x=o.x+dx,y=o.y+dy
    const heights=o.species?[o.species==='human'?101:54]:[52,101]
    for(const face of heights){
     const blocked=[]
     for(const i of [-23,-11,0,11,23])for(const j of [-15,0,15]){
      const q=depth.objectAt(x+i,y-face+j,y)
      if(q)blocked.push(q.type+'@'+q.x+','+q.y)
     }
     if(blocked.length>=(dx||dy?6:5))failures.push([season,o.id||'home',x,y,face,blocked.length,...new Set(blocked)].join(' '))
    }
    }
   }
  }
  return failures
 }
`
;(async()=>{
 const script=buildSync({stdin:{contents:source,resolveDir:path.resolve(__dirname,'../..')},bundle:true,write:false})
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await browser.newPage()
  await p.addScriptTag({content:script.outputFiles[0].text})
  assert.deepEqual(await p.evaluate(()=>checkHarbours()),null,'map ferry touched the land or pier at [t,x,y]')
  assert.deepEqual(await p.evaluate(()=>checkFawn()),[],'fawn ear projections')
  assert.ok(await p.evaluate(()=>checkBoarding()),'rear post covered boarding passenger')
  assert.deepEqual(await p.evaluate(()=>checkCabin()),[],'passenger brightness or click target jumped')
  assert.ok(await p.evaluate(()=>checkFur())<32,'the overlay exposed hidden fur outlines')
  assert.deepEqual(await p.evaluate(()=>checkSwing()),[],'swing masks')
  assert.deepEqual(await p.evaluate(()=>startledTurns()),[],'wing and foot continuity')
  assert.deepEqual(await p.evaluate(()=>checkFire()),[],'campfire layers')
  for(const season of ['spring','summer','autumn','winter']){
   assert.equal(await p.evaluate(s=>checkFootbridge(s),season),null,season+' bridge deck')
   assert.deepEqual(await p.evaluate(s=>checkPierDepth(s),season),[],season+' pier occlusion and gangway')
   assert.deepEqual(await p.evaluate(s=>checkGrips(s),season),[],season+' obscured swing grip')
   assert.deepEqual(await p.evaluate(s=>checkDetails(s),season),[],season+' shoulder, forearm and bucket contours')
   assert.deepEqual(await p.evaluate(s=>checkAnglers(s),season),[],season+' fishing poses and pier')
   assert.deepEqual(await p.evaluate(s=>checkLandings(s),season),[],season+' bird feet and supports')
   assert.equal(await p.evaluate(s=>checkPerch(s),season),true,season+' owl is not perched on a connected branch')
   assert.deepEqual(await p.evaluate(s=>checkSeats(s),season),[],season+' occupied seat sight lines')
   assert.deepEqual(await p.evaluate(s=>checkWatering(s),season),[],season+' rack, walking route and watering positions')
   const failures=await p.evaluate(s=>checkViews(s),season)
   if(failures.length)console.log(failures.join('\n'))
   assert.equal(failures.length,0,season+' destinations hidden by a foreground prop')
  }
  console.log('All town, island and valley interaction points have clear sight lines in all four seasons.')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
