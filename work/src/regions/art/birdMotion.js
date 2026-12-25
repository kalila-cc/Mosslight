import {clamp} from '../../render/pen.js'
import {islePier,isleRails} from '../../simulation/piers.js'

const {sin,cos,PI}=Math
const ease=u=>{u=clamp(u);return u*u*(3-2*u)}
const piling=islePier.point(isleRails[1].columns[2],-42)

// Project onto the actual supports, including the front of the piling.
// Sorting at the height of the bird's toes would hide them behind the wood.
export function perches(site,winter){
 if(site.id==='isle')return [{kind:'pelican',k:1.31,period:79,distance:1690,gain:255,offset:0,
  x:piling.x,y:piling.y-(winter?6:0),base:isleRails[1].y+1}]
 const fence=site.summitFence,stool=site.fishingStool
 return [
  {kind:'tit',k:.83,period:42.61,distance:1326,gain:134,offset:4,
   x:fence.x-51.8*fence.k,y:fence.y-(winter?42.5:39)*fence.k,base:fence.y+1},
  {kind:'tit',k:.69,period:49.5,distance:1032,gain:179,offset:18,
   x:stool.baseX-26*stool.k,y:stool.baseY-40*stool.k,base:stool.baseY+1}
 ]
}

// Fold on the post, turn through a front pose, crouch, then push away.
// The wing stroke and landing gear have independent clocks. The feet
// must arrive first and stay planted until the next push-off.
export function flightPose(home,time,disturbance=0){
 const {kind,x,y,base,k,period,distance,gain,offset}=home
 const t=(time+offset)%period
 if(t>period-4)return null
 const big=kind==='pelican',duration=big?6.5:3.8,leave=period-4-duration
 const dt=Math.max(duration-t,t-leave),out=t>(leave+duration)/2
 const p=clamp(dt/duration),pushing=big?.38:.22
 const spread=Math.max(ease((dt+pushing)/(pushing+.31)),disturbance)
 const air=Math.max(ease(dt/(big?.47:.28)),disturbance)
 const crouch=(1-ease(Math.abs(dt)/(big?.42:.28)))*(1-disturbance)
 const side=cos(PI*ease((t-leave+(big?1.96:1.37))/(big?1.05:.72)))
 const glide=ease((p-.13)/.23)*ease((.93-p)/.29)
 const power=1-glide*(big?.81:.44)*(.85+.15*cos(t*2.71))
 const beat=t*(big?9.1:18.3)+.36*sin(t*1.8)
 const progress=p*ease(p*(big?9:8))
 const dx=distance*(.47*progress+.53*progress*progress)
 const lift=gain*(1-(1-progress)**2.35)+air*(3.5*sin(t*2.76)+1.67*power*cos(beat-.69))
 const fy=y-Math.max(0,lift)-disturbance*106
 // Feet must be on the camera side of the perch for the entire flare,
 // including a snowy post. Height is not a ground-plane depth.
 const depth=base+(fy-base)*ease((p-.08)/.13)
 return {kind,k,x:x-dx,fy,y:depth,perched:true,flight:air,spread,
  crouch,beat,power,dir:side<0?-1:1,profile:Math.abs(side),out,sky:p>.23,
  alpha:ease((1-p)*4)*ease((1-disturbance)*2)}
}

// The birch leans three units between heights 27 and 133. Beak and
// upper claws use the same slope as the section that carries the bird.
export const barkX=y=>-15+(-y-27)*3/106
export function peckPose(time){
 const t=time%7.4
 let tap=0,brace=0
 for(const start of [.63,.84,1.06,1.31,3.62,3.91]){
  const u=t-start
  tap+=1-ease(Math.abs(u)/(u<0?.062:.117))
  brace+=1-ease(Math.abs(u+.055)/.09)
 }
 const reach=6.8+1.8*sin(time*2.04)+1.25*brace
 const angle=(-.105+.13*sin(time*1.53)-.075*brace)*(1-tap)+.064*tap
 const hy=-31.5-1.6*brace+1.46*tap+.64*sin(time*2.4)
 const ty=hy+20*sin(angle)
 const tx=-ty*3/106-reach*(1-tap)
 return {tap,angle,hx:tx-20*cos(angle),hy,tx,ty,lean:-.114+.033*sin(time*2.04)+.12*tap-.024*brace}
}
