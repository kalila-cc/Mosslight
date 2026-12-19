const {root} = require('../paths.cjs')
const {chromium}=require('playwright-core'),{buildSync}=require('esbuild'),assert=require('node:assert/strict')
;(async()=>{
 const js=buildSync({stdin:{contents:`
 import {createWorld} from './src/render/world.js'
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
  return {samples,blocked,steps,errors:errors.slice(0,40)}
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
