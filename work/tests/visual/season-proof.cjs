// Fixed compositions rendered by the game, including actual depth, light and rain.
const {root,artifact}=require('../paths.cjs')
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict'),fs=require('node:fs')
const bundle=buildSync({bundle:true,write:false,stdin:{resolveDir:root,contents:`
 import {createWorld} from './src/render/world.js'
 import {people} from './src/simulation/data.js'
 Object.assign(window,{createWorld,people})
`}}).outputFiles[0].text

function proof(){
 const canvas=(w,h)=>{
  const el=document.createElement('canvas')
  el.width=w;el.height=h
  el.style.cssText='width:'+w+'px;height:'+h+'px'
  document.body.appendChild(el)
  return el
 }
 const actor=(id,x,y,dir=1)=>({...people.find(a=>a.id===id),x,y,dir,state:'idle',moving:false,action:''})
 function camera(x,y,w,h,zoom,actors=[]){
  const el=canvas(w,h),hero=actor('mochi',x,y)
  const model={hero:()=>hero,view:{x,y},settings:{zoom,marker:false,speech:false},life:{actors},effects:[],
   displayTime:()=>new Date(2026,7,1,14,0,0)}
  const world=createWorld(el,model)
  function frame(season,kind='clear',daylight=1){
   model.sky={kind,daylight,season,dusk:0}
   world.draw(0,677)
   return el
  }
  function point(u,v){
   const p=world.point(0,0),scale=100/(world.point(100,0).x-p.x)
   return [(u-p.x)*scale,(v-p.y)*scale]
  }
  return {frame,point,world}
 }
 const data=el=>el.toDataURL().split(',')[1]
 const farm=camera(3033,657,774,439,.99,[actor('post',2956,852,1),actor('mochi',3055,856,-1),actor('toast',3342,842),actor('pea',3477,795,-1)])
 const sheet=canvas(1560,890),g=sheet.getContext('2d')
 g.fillStyle='#fff3dd';g.fillRect(0,0,sheet.width,sheet.height)
 for(const [i,s] of ['spring','summer','autumn','winter'].entries())g.drawImage(farm.frame(s),786*(i%2),451*(i>>1))
 const camp=camera(1828,1936,540,360,1.7)
 function fire(kind){
  const el=camp.frame('summer',kind,0),[x,y]=camp.point(1895,1973)
  const d=el.getContext('2d').getImageData(x-14,y-14,28,28).data
  let bright=0,red=0
  for(let i=0;i<d.length;i+=4){
   if(d[i]>210&&d[i]>d[i+2]+58)bright++
   red+=d[i]
  }
  return {bright,red:red/784}
 }
 const flame=['clear','rain','storm','clear'].map(fire)
 const indoors=[],homes=canvas(1440,466),rooms=homes.getContext('2d')
 rooms.fillStyle='#fff3dd';rooms.fillRect(0,0,1440,466)
 for(const [i,id] of ['book','gardener','farmer','artist','fisher','baker','post'].entries()){
  const a=actor(id,0,0),{x,y,base}=a.home
  Object.assign(a,{x,y,state:'sleep'})
  const view=camera(x,base-114,472,466,id==='farmer'?1.61:id==='gardener'?1.74:2.14,[a])
  const el=view.frame('winter','rain',0)
  if(i<3)rooms.drawImage(el,i*484,0)
  const inside=view.world.hit(...view.point(x,base-59))
  const door=view.world.hit(...view.point(x,y-54))
  indoors.push([id,inside?.id===id,door!==a])
 }
 return {flame,indoors,shots:{'town-seasons':data(sheet),'at-home':data(homes)}}
}
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:bundle})
  const {flame,indoors,shots}=await page.evaluate(proof)
  for(const [name,png] of Object.entries(shots))fs.writeFileSync(artifact(name+'.png'),Buffer.from(png,'base64'))
  console.log({flame,indoors})
  for(const f of [flame[0],flame[3]])assert(f.bright>100)
  for(const f of [flame[1],flame[2]])assert(f.bright===0&&f.red<flame[0].red*.7)
  for(const [name,inside,clear] of indoors)assert(inside&&clear,name+' must only be selectable in the occupied room')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
