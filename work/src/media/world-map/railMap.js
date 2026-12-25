// The two balloon loops share one bridge. Coordinates are sheet landmarks;
// lengths, axles and wheel rotation are measured on the ground beneath it.
import {measure} from '../../render/measure.js'
import {consist,railMotion} from '../../regions/track.js'

export const modelScale=.164,tilt=.57
const k=modelScale
function arc(...points){
 return points.map(([x,y],i)=>(i===0?'M':i%3===1?'C':'')+x+' '+y/tilt).join(' ')
}
const valley=[100,310],west=[176,338],east=[298,438],town=[386,452]
export const railPaths=[
 arc(valley,[132,314],[146,334],west),
 arc(west,[226,345],[243,404],east),
 arc(east,[328,457],[350,455],town),
 arc(town,[458,446],[482,425],[526,425],
 [553,425],[575,437],[575,453],[575,469],[553,481],[526,481],
 [441,481],[368,483],east),
 arc(west,[152.5,334.7],[128.1,341.2],[117.3,353.6],[108.6,363.6],[90.7,370],[71,370],
 [43,370],[20,356],[20,340],[20,321],[42,308],[75,308],
 [84,308],[92,309],valley)
]
const [rise,span,approach,orchard,grove]=railPaths.map(d=>{
 const path=measure(d)
 return {n:path.getTotalLength()/k,path}
})
export const townStop=rise.n+span.n+approach.n
export const lap=townStop+orchard.n+span.n+grove.n
const sections=[rise,span,approach,orchard,{...span,reverse:true},grove]
export const railStart=-grove.n,railEnd=townStop+orchard.n
// Supports straddle the river. Use equal arches along the same path as
// the bogies, including the steeper section in the middle of the span.
export const bridgePiers=Array.from({length:4},(_,i)=>sheetPoint(rise.n+span.n*i/3))
function base(s){
 s=(s%lap+lap)%lap
 for(let i=0;i<sections.length;i++){
  const a=sections[i]
  if(s<=a.n||i===sections.length-1){
   const p=a.path.getPointAtLength((a.reverse?a.n-s:s)*k)
   return {x:p.x/k,z:p.y/k}
  }
  s-=a.n
 }
}
export function mapFrame(s){
 const {x,z}=base(s),a=base(s-24),b=base(s+24)
 const len=Math.hypot(b.x-a.x,b.z-a.z)
 return {x,z,s,tx:(b.x-a.x)/len,tz:(b.z-a.z)/len}
}
export function mapProject(p,along=0,side=0,up=0){
 return {x:p.x+p.tx*along-p.tz*side,y:(p.z+p.tz*along+p.tx*side)*tilt-up,k:1}
}
export function sheetPoint(s,side=0){
 const p=mapProject(mapFrame(s),0,side)
 return {x:p.x*k,y:p.y*k}
}
export function mapTrain(s,speed){
 return {...sheetPoint(s),s,speed}
}
export function railSpot(pulse){
 const {progress,speed}=railMotion(pulse.out?pulse.travel:1-pulse.travel)
 return mapTrain(pulse.out?townStop+(lap-townStop)*progress:townStop*progress,speed)
}
export function mapCars(s){
 return consist(s+224,s,mapFrame,mapProject,lap)
}
