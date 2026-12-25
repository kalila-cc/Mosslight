// Fog should have a moving outline, not a grey tint across the entire scene.
// Use real Canvas pixels, the same camera and the same instant for each pair.
const {root,artifact}=require('../paths.cjs')
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')
const bundle=buildSync({bundle:true,write:false,stdin:{resolveDir:root,contents:`
 import {createWorld} from './src/render/world.js'
 import {groundMist,airMist,mistBanks} from './src/render/mist.js'
 import {people} from './src/simulation/data.js'
 import {drawFerry} from './src/scenery/jetty.js'
 import {aboard} from './src/regions/fairway.js'
 Object.assign(window,{createWorld,people,drawFerry,groundMist,airMist,mistBanks,aboard})
`}}).outputFiles[0].text

function proof(){
 const layer=document.createElement('canvas'),g=layer.getContext('2d',{willReadFrequently:true})
 layer.width=640;layer.height=200
 let edge=0
 for(let id=0;id<6;id++){
  g.clearRect(0,0,640,200)
  groundMist(g,{x:320,y:100,w:640,h:200,id,opacity:1})
  const d=g.getImageData(0,0,640,200).data
  for(let i=3;i<d.length;i+=4){
   const x=(i>>2)%640,y=Math.floor(i/2560)
   if(!x||!y||x===639||y===199)edge=Math.max(edge,d[i])
  }
 }
 const samples=[]
 function stamp(t,w,region){
  const k=640/w,view={left:420,top:100,right:420+w,bottom:100+360/k}
  const banks=mistBanks(t,view,region)
  g.resetTransform();g.clearRect(0,0,640,360)
  g.setTransform(k,0,0,k,-view.left*k,-view.top*k)
  for(const b of banks)groundMist(g,b)
  airMist(g,banks,{daylight:1})
  return g.getImageData(0,0,640,360).data
 }
 layer.height=360
 for(const region of ['town','isle','valley'])for(const w of [480,1560,3120,6400]){
  const a=stamp(4,w,region),b=stamp(8,w,region),n=a.length/4
  let strength=0,moved=0,gaps=0
  for(let i=3;i<a.length;i+=4){
   strength+=a[i]/255
   if(Math.abs(a[i]-b[i])>40)moved++
   if(a[i]<10)gaps++
  }
  samples.push({region,w,strength:strength/n,moved:moved/n,gaps:gaps/n})
 }
 const el=document.querySelector('canvas')
 const actor={...people.find(a=>a.id==='mochi'),x:1860,y:1321,state:'idle',moving:false,action:'',dir:1}
 const model={hero:()=>actor,view:{x:2016,y:1129},life:{actors:[actor]},effects:[],settings:{zoom:.8,marker:false,speech:false},displayTime:()=>new Date(2026,3,12,12,45).getTime()}
 const scene=createWorld(el,model)
 function frame(kind,daylight){
  model.sky={season:'spring',dusk:0,kind,daylight}
  scene.draw(0,7300,model.displayTime())
  return el.getContext('2d').getImageData(0,0,el.width,el.height).data
 }
 const pairs=[1,0].map(daylight=>{
  model.life.actors=[]
  const bare=frame('clear',daylight),under=frame('fog',daylight)
  model.life.actors=[actor]
  const a=frame('clear',daylight),b=frame('fog',daylight),back=frame('clear',daylight)
  const corner=scene.point(0,0),scale=100/(scene.point(100,0).x-corner.x)
  const cx=(actor.x-corner.x)*scale,cy=(actor.y-corner.y)*scale-25
  let visible=0,changed=0,fur=0,background=0
  for(let i=0;i<a.length;i+=4){
   const x=(i>>2)%el.width,y=Math.floor(i/4/el.width)
   if(Math.abs(a[i]-b[i])>12)visible++
   if(Math.abs(a[i]-back[i])>6)changed++
   if(Math.abs(x-cx)<10&&Math.abs(y-cy)<9){
    background=Math.max(background,Math.abs(bare[i]-under[i]))
    for(let j=i;j<i+3;j++)fur=Math.max(fur,Math.abs(a[j]-b[j]))
   }
  }
  return {daylight,visible:visible*4/a.length,residue:changed*4/a.length,background,fur}
 })
 // Pass the same bank across both seats. The surrounding sea should
 // lighten, but the passengers' faces must remain opaque.
 const passengers=aboard(['ginger','toast'],id=>people.find(a=>a.id===id))
 function boat(mist){
  g.resetTransform();g.fillStyle='#70bbc0';g.fillRect(0,0,640,360)
  drawFerry(g,1,{season:'spring',kind:'fog',daylight:1,ferry:{x:320,y:220,dir:1,speed:0,passengers,mist}})
  return g.getImageData(0,0,640,360).data
 }
 const plain=boat(null),fog=boat([{x:320,y:176,w:940,h:242,id:1,opacity:1,phase:1}])
 function difference(x){
  let d=0
  for(let row=166;row<=183;row++)for(let col=x-8;col<x+8;col++){
   const i=(row*640+col)*4
   d=Math.max(d,Math.abs(plain[i]-fog[i]))
  }
  return d
 }
 const boatDelta=[difference(164),...passengers.map(p=>difference(320+p.seat))]
 frame('fog',1)
 return {edge,samples,pairs,boatDelta}
}
;(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true})
 try{
  const p=await b.newPage({viewport:{width:1160,height:660}})
  await p.setContent('<body style="margin:0"><canvas width="1160" height="660"></canvas></body>')
  await p.addScriptTag({content:bundle})
  const {edge,samples,pairs,boatDelta}=await p.evaluate(proof)
  console.log('Fog, clear and return',pairs,'Alpha at texture edges',edge)
  await p.screenshot({path:artifact('town-mist.png')})
  console.log('Mist across the sea and both seats',boatDelta)
  assert(boatDelta[0]>15&&boatDelta[1]===0&&boatDelta[2]===0)
  assert.equal(edge,0,'mist must taper off before the edge of its canvas')
  for(const s of samples){
   assert(s.strength>.04&&s.strength<.3&&s.gaps>.28&&s.moved>.04,JSON.stringify(s))
  }
  for(const v of pairs){
   assert(v.visible>.02&&v.visible<.55&&v.residue<.01&&v.background>10&&v.fur<3,JSON.stringify(v))
  }
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
