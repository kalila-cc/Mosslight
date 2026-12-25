const {root} = require('../paths.cjs')
const {chromium}=require('playwright-core'),{buildSync}=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const js=buildSync({stdin:{contents:`
 import {createWorld} from './src/render/world.js'
 import {createDepth} from './src/render/depth.js'
 import {trainFrames} from './src/regions/track.js'
 import {rollingStock} from './src/regions/art/railway.js'
 import {pen} from './src/render/pen.js'
 import {sprite} from './src/scenery/scenery.js'
 import {scenery,people,lights} from './src/simulation/data.js'
 import {scaleFor} from './src/actors/cast.js'
 import {pawCycle} from './src/actors/paws.js'
 let hero={...people[0],x:1800,y:1230,state:'idle',dir:1,action:'',moving:false}
 const el=document.querySelector('canvas'),ctx=el.getContext('2d',{alpha:false,willReadFrequently:true})
 const model={life:{actors:[hero]},hero:()=>hero,settings:{speech:false,marker:false,zoom:2},effects:[],sky:{kind:'fog',daylight:.05,dusk:0}}
 const scene=createWorld(el,model)
 function sample(withProps){
  scenery.length=lights.length=0
  if(withProps){
   const {x,y}=hero
   for(const [type,v,dy] of [['tree',0,-8],['shop',2,-3],['lamp',1,-5],['fence',4,-2]])scenery.push({type,x,y:y+dy,k:1,v,seed:100})
   lights.push([x,y-45,104,'lamp',1],[x,y-22,74,'fire',1],[x,y-19,64,'bulb',1])
  }
  scene.draw(.033,3180)
  const k=scaleFor(hero)*2
  const data=ctx.getImageData(605-Math.floor(10*k),Math.round(374.5+76-63*k),Math.floor(20*k),Math.floor(47*k)).data
  return data
 }
 window.test=()=>{
  let samples=0,errors=[],steps=0
  // Compare packed picking bits against the original opacity at pixel
  // centres, including word boundaries and the last partial word.
  const depth=createDepth()
  let picks=0
  for(const type of ['tree','flowers','lamp','bowl']){
   const o={type,v:0,x:0,y:0,k:1,seed:78}
   depth.prepare([o],0,{season:'spring'})
   const {im,w,h,b}=sprite(o,'spring')
   const alpha=im.getContext('2d').getImageData(0,0,im.width,im.height).data
   for(let y=0;y<im.height;y++)for(let x=0;x<im.width;x++){
    const a=(x+.5)*w/im.width-w/2,f=(y+.5)*(h+b)/im.height-h
    const opaque=alpha[(y*im.width+x)*4+3]>=134
    if((depth.objectAt(a,f)===o)!==opaque)throw Error('pick mask '+type+' at '+x+','+y)
    picks++
   }
  }
  // Compare visible pixels and picking at the chimney, carriage and open
  // air beside the stack. The near platform must never be cut out.
  const rail=document.createElement('canvas').getContext('2d',{willReadFrequently:true})
  rail.canvas.width=rail.canvas.height=64
  for(const town of [false,true])for(const distance of [0,712,-445])for(const daylight of [1,0]){
   const cars=trainFrames(distance,town),head=cars[0],sky={daylight,season:'winter'}
   rail.resetTransform()
   const layers=rollingStock(pen(rail),cars,sky,.1,()=>{})
   depth.prepare([],0,sky,null,layers)
   for(const [point,solid] of [[head.point(60,135),true],[head.point(60,177),false],
    [head.point(104,153),false],[cars[1].point(2,75),true]]){
    const {x,y}=point
    for(const feet of [y-1,y+360]){
     rail.resetTransform();rail.clearRect(0,0,64,64)
     rail.translate(32-x,32-y);rail.fillStyle='#000'
     depth.paint(rail,feet,x,y,15,15,g=>g.fillRect(x-12,y-12,24,24))
     const clipped=rail.getImageData(32,32,1,1).data[3]<128
     const hidden=solid&&feet<y
     if(clipped!==hidden||depth.covered(x,y,feet)!==hidden)errors.push(['train',town,distance,daylight,x,y,feet])
    }
   }
  }
  // A stationary engine keeps its solid contour while steam changes.
  // Depart, then return to the same stop to exercise buffer invalidation.
  const chimney=trainFrames(0)[0].point(60,157)
  let paints=0
  for(const distance of [0,0,46,0]){
   const layers=rollingStock(pen(rail),trainFrames(distance),{daylight:1},distance?.15:0,()=>{})
   for(const {occluder} of layers){
    const draw=occluder.drawMask
    occluder.drawMask=ctx=>{paints++;draw(ctx)}
   }
   depth.prepare([],0,null,null,layers)
   if(depth.covered(chimney.x,chimney.y,chimney.y-1)!==(distance===0))errors.push(['stale chimney',distance])
  }
  if(paints!==3)errors.push(['stopped engine repainted',paints])
  depth.prepare([])
  const lastHead=trainFrames(-445,true)[0].point(60,135)
  if(depth.objectAt(lastHead.x,lastHead.y))errors.push(['stale train'])
  let blocked=0
  // Hold the camera still. A resident behind an opaque canopy must not
  // affect the colour of its leaves, even with the night halo or fog.
  const hasHit=(dx=0,dy=-42)=>!!scene.hit(605+2*dx,374.5+2*(38+dy))
  const patch=(actor,dx=0,dy=-42)=>{
   model.life.actors=actor?[hero]:[]
   scene.draw(.033,3180)
   return ctx.getImageData(590+2*dx,Math.round(374.5+2*(38+dy))-15,30,30).data
  }
  function diff(a,b){
   let count=0
   for(let i=0;i<a.length;i+=4)if(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2])>5)count++
   return count
  }
  lights.length=0
  for(const [kind,daylight] of [['clear',1],['clear',0],['fog',.05],['rain',.28]]){
   model.sky={kind,daylight,dusk:0}
   for(const type of ['tree','shop','tent']){
    const offset=type==='tree'?102:type==='shop'?105:36
    scenery.splice(0,scenery.length,{type,v:type==='tree'?1:0,x:hero.x,y:hero.y+offset,k:1,seed:100})
    const base=patch(false),hidden=patch(true)
    if(diff(base,hidden)||hasHit())errors.push([type,kind,daylight,'hidden pixels or hit',diff(base,hidden)])
    blocked+=base.length/4
    scenery[0].y=hero.y-1
    const behind=patch(false),front=patch(true)
    if(diff(behind,front)<700||!hasHit())errors.push([type,kind,daylight,'front'])
   }
  }
  // A roof click should lead to a visible doorstep. Empty space in the
  // image bounds, including sky alongside the tent, stays free terrain.
  for(const type of ['tent','shop']){
   const o={type,v:0,x:hero.x,y:hero.y,k:1.1,seed:42}
   scenery.splice(0,scenery.length,o)
   patch(false)
   const door=scene.entranceAt({x:o.x,y:o.y-64})
   if(!door||door.x!==o.x-(type==='tent'?35*o.k:0)||door.y!==o.y+(type==='tent'?40:42))
    errors.push([type,'entrance',door])
   if(type==='tent'&&scene.entranceAt({x:o.x+100,y:o.y-130}))errors.push([type,'sky'])
  }
  // A narrow trunk obscures only the middle. The same actor is selectable
  // through the gap beside the trunk. The pond stays on the ground layer.
  scenery.splice(0,scenery.length,{type:'tree',v:0,x:hero.x,y:hero.y+12,k:1,seed:100})
  patch(true)
  if(hasHit(0,-19)||!hasHit(22,-19))errors.push(['trunk or gap'])
  scenery[0].type='pond';scenery[0].y=hero.y+100
  patch(true)
  if(!hasHit())errors.push(['pond'])
  model.sky={kind:'fog',daylight:.05,dusk:0}
  for(const a of people.slice(0,12)){
   Object.assign(hero,{id:a.id,species:a.species})
   for(const kind of ['clear','fog']){
    model.sky.kind=kind
    const bg=sample(false),masked=sample(true)
    let changed=0
    for(let i=0;i<bg.length;i+=4){
     if(Math.abs(bg[i]-masked[i])+Math.abs(bg[i+1]-masked[i+1])+Math.abs(bg[i+2]-masked[i+2])>5)changed++
     samples++
    }
    if(changed)errors.push([a.id,kind,changed])
   }
   if(a.species==='duck')continue
   const k=scaleFor(a)
   for(let n=0;n<8;n++){
    const dx=Math.cos(n*Math.PI/4),dy=Math.sin(n*Math.PI/4)
    let last=null
    for(let i=0;i<800;i++){
     const paws=pawCycle(a.species,k,i*.125,529,dx,dy,1).paws
     if(a.species!=='bun'&&!paws.some(f=>f.lift<.00001))errors.push(['support',a.species])
     if(last)for(let j=0;j<4;j++){
      if(paws[j].lift>1e-10||last[j].lift>1e-10)continue
      const slip=Math.hypot(.125*dx+(paws[j].x-last[j].x)*k,.125*dy+(paws[j].y-last[j].y)*k)
      if(slip>.0001)errors.push(['slip',a.species,slip])
      steps++
     }
     last=paws
    }
   }
  }
  return {samples,picks,blocked,steps,errors:errors.slice(0,40)}
 }`,resolveDir:root},bundle:true,write:false}).outputFiles[0].text
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1210,height:749}})
  await p.setContent('<style>body{margin:0}canvas{width:100%;height:100%}</style><canvas></canvas>')
  await p.addScriptTag({content:js})
  const result=await p.evaluate(()=>test())
  console.log(result)
  assert.deepEqual(result.errors,[])
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exit(1)})
