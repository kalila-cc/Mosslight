import {clamp,tau} from '../render/pen.js'

// Map artwork fixes the position of the centre line. Lift that line back
// onto a ground plane before measuring lengths or building parallel rails.
// Height remains upright, as on the station facade. The same weak perspective
// applies to a sleeper, a bogie, the parapet and the top of a carriage.
const pitch=.52,convergence=1/5700
export const halfGauge=36
const origin=town=>town?2250:1316
const horizon=town=>town?-465:2126
export function groundPoint(x,y,town=false){
 const k=1+convergence*(y-horizon(town))
 return {x:(x-origin(town))/k,z:(y-horizon(town))/(pitch*k)}
}
// Past the town platform the line curves into the northern woods
// before it reaches the dunes. Share the bend with forest clearance.
const turn=town=>town?2880:1316
export function trackY(x,town=false){
 const bend=Math.max(0,x-turn(town))
 return horizon(town)+.008*(x-(town?2250:690))+(town?-.00053:.00054)*bend*bend
}
export function trackMargin(x,town=false){
 return 70+Math.max(0,x-turn(town))*.088
}
function centre(x,town){
 return groundPoint(x,trackY(x,town),town)
}
function screen(x,z,h,town){
 const k=1/(1-pitch*convergence*z)
 return {x:origin(town)+x*k,y:horizon(town)+(z*pitch-h)*k,k}
}
const start=-4100,step=1,end=4600
function survey(town){
 // Uniform sampling in image x, cumulative distances in ground space.
 const arc=new Float64Array((end-start)/step+1)
 let a=centre(start,town)
 for(let i=1;i<arc.length;i++){
  const b=centre(start+i*step,town)
  arc[i]=arc[i-1]+Math.hypot(b.x-a.x,b.z-a.z)
  a=b
 }
 const zero=arc[-start/step]
 for(let i=0;i<arc.length;i++)arc[i]-=zero
 return arc
}
const valleyLine=survey(false),townLine=survey(true)
export function distanceAt(x,town=false){
 const arc=town?townLine:valleyLine
 const f=(clamp(x,start,end)-start)/step,i=Math.min(arc.length-2,Math.floor(f))
 return arc[i]+(arc[i+1]-arc[i])*(f-i)
}
export function trackFrame(s,town=false){
 const arc=town?townLine:valleyLine
 let i=0,j=arc.length-1
 while(i+1<j){
  const m=(i+j)>>1
  if(arc[m]<s)i=m
  else j=m
 }
 const x=start+step*(i+(s-arc[i])/(arc[j]-arc[i]))
 const p=centre(x,town),a=centre(x-.15,town),b=centre(x+.15,town)
 const len=Math.hypot(b.x-a.x,b.z-a.z)
 return {...p,s,town,tx:(b.x-a.x)/len,tz:(b.z-a.z)/len}
}
export function projectRail(p,along=0,across=0,up=0){
 return screen(p.x+along*p.tx-across*p.tz,p.z+along*p.tz+across*p.tx,up,p.town)
}
// The two platforms are through stops on the same circuit. The front
// always faces increasing track distance. A negative distance locates a
// train *before* the platform, rather than reversing its wheels or consist.
// Both stations use the same integrated acceleration curve; at the halfway
// point even the last coach is outside both painted landscapes.
export const halfRun=4000
export function railMotion(u){
 const theta=2*Math.PI*u
 return {progress:u-Math.sin(theta)/(2*Math.PI),speed:(1-Math.cos(theta))*.5}
}
export function stationRun(pulse){
 if(pulse.away||pulse.travel>.5)return null
 const {progress,speed}=railMotion((pulse.back?-1:1)*pulse.travel)
 return {distance:2*halfRun*progress,speed}
}
// The rigid body rests on the chord between the two bogies. Move the
// wheels independently along the rails, including the engine's small axle.
export function trainFrames(distance,town=false){
 const front=distanceAt(town?2250:695,town)+235+distance
 return consist(front,distance,s=>trackFrame(s,town),projectRail)
}
export function consist(front,distance,frame,project,lap=0){
 // On a closed miniature line, use whole wheel revolutions per circuit.
 // The crank pin then stays put as the trip clock wraps at the station.
 const phase=lap?r=>tau*Math.round(lap/(tau*r))*(distance/lap):r=>distance/r
 return [0,224,438].map((d,j)=>{
  const s=front-d,axles=(j?[-62,62]:[-64,0,77]).map(offset=>frame(s+offset))
  const a=axles[0],b=axles.at(-1),len=Math.hypot(b.x-a.x,b.z-a.z)
  const tx=(b.x-a.x)/len,tz=(b.z-a.z)/len
  const x=(a.x+b.x)*.5-(j?0:6.5*tx),z=(a.z+b.z)*.5-(j?0:6.5*tz)
  const pose={x,z,tx,tz,s,town:a.town}
  // The side nearest the viewer changes on the map's return curves.
  const dir=tx<0?-1:1
  return {s,j,phase,pose,axles,dir,
   point:(forward,up=0,side=0)=>project(pose,forward,side*dir,up),
   wheel:(axle,forward,side)=>project(axle,forward,side*dir,0)}
 })
}
