import {animal,heightOf,scaleFor} from './cast.js'
import {pawProjection} from './animalRig.js'
import {humanPeriod} from './stride.js'
import {clamp,pen,tau} from '../render/pen.js'
import {smooth} from '../regions/fairway.js'

// Preserve the soles' phase through a bend. Integrate the projected stride
// along the actual route, including the change of scale towards the cabin.
// A clock seek or a reload must give the same feet as uninterrupted playback.
const strides=new WeakMap()
function cabinScale(a){
 return Math.min(.92,(a.species==='human'?101:77)/heightOf(a))
}
function scaleAt(k,depth){
 return 1+(k-1)*smooth(1-depth/87)
}
function gait(a,step,landing,k){
 const {route,walked}=step,{length,path,y}=route
 const n=route.ground.length-1
 let marks=strides.get(route)
 if(!marks){
  marks=[0]
  let last=path.getPointAtLength(0)
  for(let i=1;i<=n;i++){
   const p=path.getPointAtLength(length*i/n)
   const ds=Math.hypot(p.x-last.x,p.y-last.y),ny=(p.y-last.y)/(ds||1)
   const projection=a.species==='human'?humanPeriod(ny)*scaleFor(a):
    a.species==='duck'?1-.33*ny*ny:pawProjection(ny,0)
   marks.push(marks[i-1]+ds/(scaleAt(k,(last.y+p.y)/2-y)*projection))
   last=p
  }
  strides.set(route,marks)
 }
 const u=n*clamp(landing?1-walked/length:walked/length),j=Math.min(n-1,Math.floor(u))
 const at=marks[j]+(marks[j+1]-marks[j])*(u-j)
 return landing?marks[n]-at:at
}

// Face up the ramp on departure. Keep the bearing continuous across ±π.
// Pivot over the standing foot in the cabin; coming out needs no about-face.
export function riderPose(p,t,step,landing=false){
 const {a,seat,face,pivot,sit,stand,approach}=p,human=a.species==='human'
 const from=a.dir||1,to=seat>0?-1:1
 const rest=human?to*(.32+.10*Math.sin(.8*t+a.id.length)):0
 const k=cabinScale(a)
 const depth=step?step.y-step.route.y:0
 let angle=rest,travel=0
 if(step){
  const bearing=Math.atan2(-step.dx,-step.dy)+(landing?0:Math.PI)
  let shore=approach?.yaw||0
  if(human)shore=approach?.facing===from?Math.atan2(approach.dx,approach.dy):from*Math.asin(.79)
  const turns=landing?0:Math.round((step.route.entry-shore)/tau)
  const start=shore+tau*turns
  const final=rest+(!landing&&seat<0?tau:0)
  const along=start+(bearing-start)*face
  angle=along+(final-along)*(landing?sit:pivot)
  travel=gait(a,step,landing,k)
 }
 const yaw=Math.atan2(Math.sin(angle),Math.cos(angle))
 const heel=Math.sin(Math.PI*face),turn=Math.sin(Math.PI*pivot)
 const w=clamp(p.weight+.21*heel+.28*turn)
 const dir=Math.abs(Math.sin(yaw))>.015?Math.sign(Math.sin(yaw)):sit>.5?to:from
 const turning=landing?.33*(1-face):.66*face+.78*pivot
 const stride={yaw,dx:Math.sin(yaw),dy:Math.cos(yaw),facing:dir,restFacing:depth>44?from:to,
  speed:32,look:dir,distance:step?.walked||0,humanCycles:travel+turning,stepDistance:travel+22*turning,
  tuck:p.paired?smooth((-to*Math.sin(yaw)-.1)/.81):0,
  weight:Math.max(w,(approach?.weight||0)*p.settle),
  standing:Math.max(stand,(approach?.standing||0)*(1-sit)),spin:0,run:0,curl:0}
 if(approach){
  stride.humanCycles+=approach.humanCycles||0
  stride.stepDistance+=approach.stepDistance||0
 }
 const sitting=human&&sit>0?{frame:{type:'ferry'},q:sit,slot:0,heading:yaw,
  steps:[{x:0,y:0,lift:0},{x:0,y:0,lift:0}]}:null
 return {yaw,stride,sitting,dir,k:scaleAt(k,depth),drop:(human?7:3)*smooth(1-depth/48)+(human?7:2)*sit}
}
export function rider(c,p,t,season,step,landing){
 const {stride,sitting,dir,k,drop}=riderPose(p,t,step,landing)
 const moving=stride.weight>.01,{a}=p
 const posed={...a,dir,state:moving?'walk':'idle',moving,action:'',activity:null,
  harvest:null,watering:null,ball:null,reaction:null,running:false}
 const {oval}=pen(c)
 c.save()
 c.translate(0,drop)
 c.scale(k,k)
 if(p.sit<1){
  c.save();c.globalAlpha*=1-p.sit
  oval(0,0,30*scaleFor(a),6.5*scaleFor(a),'#60412b30')
  c.restore()
 }
 animal(c,posed,t,{season,stride,sit:sitting,noShadow:true,
  umbrellaSide:p.umbrellaSide,umbrellaOpen:p.umbrella,look:{x:.33*Math.sin(.9*t+a.id.length),y:0}})
 c.restore()
}
