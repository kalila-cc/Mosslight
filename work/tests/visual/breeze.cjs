const {root}=require('../paths.cjs')
const {chromium}=require('playwright-core')
const {buildSync}=require('esbuild')
const assert=require('node:assert/strict')

const js=buildSync({stdin:{contents:`
 import {createDepth} from './src/render/depth.js'
 import {canvas} from './src/render/pen.js'
 import {sprite} from './src/scenery/scenery.js'
 import {breeze} from './src/scenery/breeze.js'
 import {maps} from './src/regions/network.js'
 import {hammockFrame} from './src/regions/art/furniture.js'
 import {bellPose} from './src/regions/bells.js'
 import {netPose} from './src/regions/art/dryingNet.js'

 window.inspect=()=>{
  const failures=[],seen=new Set()
  const c=canvas(480,270).getContext('2d',{willReadFrequently:true})
  let samples=0
  // Sample past each local bound as well as inside it. A pixel outside
  // that box is visible but cannot occlude, or receive a pointer.
  for(const map of Object.values(maps))for(const item of map.scenery){
   if(!['tent','mill','stall','flags','lamp','shop','station','seahouse','loghouse','bell','vane',
    'nets','herbs','fishing','bowl','hammock'].includes(item.type))continue
   const key=item.type+':'+item.v+(item.type==='flags'?':'+item.seed:'')
   if(seen.has(key))continue
   const o={...item}
   const parts=sprite(o,'summer',true).parts
   if(!parts)continue
   seen.add(key)
   const frame={...o}
   for(const [index,p] of parts.entries()){
    const [l,t,r,b]=p.box.map((q,i)=>i<2?Math.floor(q):Math.ceil(q))
    const w=r-l+16,h=b-t+16,hashes=new Set()
    if(w>480||h>270)throw Error(key+' surface too large')
    for(let i=0;i<56;i++){
     const stamp=i*.267
     const sky={kind:i%3===0?'clear':i%3===1?'storm':'rain',season:'summer',daylight:1}
     if(o.type==='hammock')hammockFrame(o,stamp,sky,i>21?1:0,frame)
     if(o.type==='bell')frame.ring=bellPose(stamp,sky,o)
     if(o.type==='nets'){
      const place=map.places.find(p=>p.id===o.point)
      const [dx,dy]=place.spots[i%2]
      const actor={id:'netter',state:'idle',activity:'net',x:place.x+dx,y:place.y+dy}
      const life={actors:[actor],activityAge:()=>1.46,remaining:()=>4}
      frame.mending=netPose(stamp,sky,o,life)
      if((frame.mending?.hand.reach===1)!==(sky.kind==='clear'))throw Error('check net access '+dx)
     }
     c.clearRect(0,0,w,h);c.save()
     c.translate(8-l,8-t)
     p.draw(c,breeze(stamp,sky,o.x+o.k*p.x,o.y+o.k*p.y),sky,frame)
     c.restore()
     const data=c.getImageData(0,0,w,h).data
     let hash=0,bad=0
     for(let j=3;j<data.length;j+=4){
      if(data[j]<12)continue
      const x=(j>>2)%w,y=Math.floor((j>>2)/w)
      if(x<8||x>=w-8||y<8||y>=h-8)bad++
      hash=(Math.imul(hash,31)+j*data[j])|0
     }
     if(bad){failures.push([key,index,'outside',i,bad]);break}
     hashes.add(hash)
     samples++
    }
    if(hashes.size<6)failures.push([key,index,'static'])
   }
  }
  return {samples,seen:Array.from(seen),failures}
 }
 window.silhouettes=()=>{
  const depth=createDepth(),sky={season:'summer',kind:'clear',daylight:1}
  const w=480,h=380,c=canvas(w,h).getContext('2d',{willReadFrequently:true})
  const checks=[]
  for(const [type,v] of [['tent',0],['flags',0],['bell',2],['vane',0],['nets',0]]){
   const o={type,v,x:238,y:320,k:1,seed:328}
   function frame(t){
    c.clearRect(0,0,w,h);depth.prepare([o],t,sky)
    depth.draw(c,o)
    return c.getImageData(0,0,w,h).data
   }
   const first=frame(0),counts=[0,0]
   for(let j=1;j<=12;j++){
    const now=frame(j*.4)
    c.clearRect(0,0,w,h)
    depth.paint(c,o.y-1,w/2,h/2,w/2,h/2,g=>g.fillRect(0,0,w,h))
    const behind=c.getImageData(0,0,w,h).data
    for(let p=3;p<first.length;p+=4){
     const enter=now[p]>250&&first[p]<4,leave=now[p]<4&&first[p]>250
     if(!enter&&!leave)continue
     const x=(p>>2)%w+.5,y=Math.floor((p>>2)/w)+.5
     if(depth.covered(x,y,o.y))throw Error(type+' covered foreground')
     // The main and masking contexts can rasterise an edge differently
     // (CPU coverage vs GPU multisampling). Check the same majority bit.
     if((behind[p]<128)!==enter||(depth.objectAt(x,y)===o)!==enter)
      throw Error([type,j,x,y,enter,now[p],behind[p],'paint/pick mismatch'])
     counts[enter?0:1]++
    }
   }
   checks.push([type,...counts])
  }
  const o={type:'tent',x:238,y:320,k:1,seed:617}
  const summer=sprite(o,'summer',true)
  const image=summer.im.toDataURL()
  for(let i=0;i<3;i++)depth.prepare([o],i,sky)
  for(const season of ['spring','summer','winter','summer','autumn']){
   const parts=sprite(o,season,true).parts
   if(parts.length!==(season==='summer'?2:1))throw Error('bell left in '+season)
   depth.prepare([o],2,{season});depth.draw(c,o)
  }
  if(summer.im.toDataURL()!==image)throw Error('static sprite modified')
  return checks
 }`,resolveDir:root},bundle:true,write:false}).outputFiles[0].text
;(async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true})
 try{
  const page=await browser.newPage()
  await page.addScriptTag({content:js})
  const {samples,seen,failures}=await page.evaluate(()=>inspect())
  console.log(samples,'wind frames across',seen.length,'drawings',failures.slice(0,12))
  assert.deepEqual(failures,[])
  for(const type of ['tent','lamp','mill','flags','bell','vane','hammock','herbs','nets','fishing','bowl'])
   assert.ok(seen.some(k=>k.startsWith(type+':')),type+' has no moving parts')
  const checks=await page.evaluate(()=>silhouettes())
  for(const [name,a,b] of checks)assert.ok(a>0&&b>0,name+' did not move both ways')
  console.log('Changed pixels checked for masking and picking',checks)
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
