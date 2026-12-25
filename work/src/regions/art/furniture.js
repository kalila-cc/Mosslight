import {breeze,sway} from '../../scenery/breeze.js'
import {clamp,pen} from '../../render/pen.js'
import {ink,shade,milk} from './brush.js'

// Keep the angle continuous, including the slow arc near a turnaround.
// The ropes, rider, plank, pointer and depth tests share this projection.
export function swingFrame(t,sky,weight,motion={},o){
 const air=breeze(t,sky,o?.x,o?.y)
 const idle=.013+.056*air.speed
 const target=idle*(1-weight)+.126*weight
 // Keep its momentum after a jump off, even when a new command cancels
 // the visit or the weather changes at the outermost point of the arc.
 const dt=t-motion.time
 const decay=dt>=0?Math.exp(-dt/.82):0
 motion.amplitude=target+((motion.amplitude??target)-target)*decay
 motion.time=t
 return motion.amplitude*Math.sin(t*2.23+.05*Math.cos(t*.6))
}
export function seat(phi=0){
 // Physical attachment points on the crossbar and plank.
 return {x:119*Math.sin(phi),y:-42+26*Math.sin(phi)-143*(1-Math.cos(phi)),top:-185,half:35,phi}
}
export function ladleFrame(t){
 const phase=t%5.6
 // Water fills the hollow arm, tips it, and empties in a short pour.
 return Math.round(phase<4.1?-3+phase*.73:phase<4.59?16*((phase-4.1)/.49)**2:
  phase<5.03?16-19*((phase-4.59)/.44)**2:-3+3.7*Math.sin((phase-5.03)*21)*Math.exp(-(phase-5.03)*6))
}
export function spout(frame){
 const angle=.18+frame*.032
 return {angle,x:-46+72*Math.cos(angle),y:-106+72*Math.sin(angle)}
}
export function pouring(c,t,v){
 const {oval,line}=pen(c)
 for(let i=0;i<5;i++){
  const tick=t-.075*i,u=tick%5.6
  if(i&&!(u>4.41&&u<5.06))continue
  const f=(tick*1.12)%1
  const q=spout(ladleFrame(tick-f/1.12))
  const fast=v>=9
  const a=clamp(f/.56),x=q.x+10*a
  if(f<.56)oval(x,q.y+(4+(a*a)*(-q.y-26)),fast?3.39:2.46,fast?5.65:3.59,'#d9fff6','#73a19b',1)
  else{
   c.save();c.globalAlpha*=1-(f-.56)/.44
   oval(x,-24,2+(f-.55)*53,1+(f-.55)*18,null,milk,1.64)
   c.restore()
  }
 }
 const tip=spout(v)
 if(v>=10){
  line('M'+tip.x+' '+tip.y+'q12 11 6 '+(-tip.y-25),'#e5fff2',3.21)
 }
}
// The centre of the sling is 74 units below the line between its two
// knots. A load adds sag and damps the rocking. Ease a sudden dismount
// as well as a normal one, without tying motion to a particular frame rate.
export function hammockFrame(o,t,sky,load,frame){
 const air=breeze(t,sky,o.x,o.y)
 const dt=t-frame.time,k=dt>=0?Math.exp(-dt/.21):0
 const weight=load+((frame.weight??load)-load)*k
 frame.weight=weight
 frame.time=t
 frame.dx=4.76*sway(air,1.94)*(1-.62*weight)
 frame.dy=weight*5.2+(1-.7*weight)*air.speed*(2.9*Math.sin(air.time*2.27)-1.5)
 return frame
}
export function sling(c,{dx=0,dy=0}={}){
 // In cloth space a point's displacement is proportional to its distance
 // below the tie line. Both knots (-124,-106) and (125,-110) stay fixed.
 const slope=4/249,zero=106+124*slope
 const u=dx/(zero-34),v=dy/(zero-34)
 c.transform(1+slope*u,slope*v,u,1+v,zero*u,zero*v)
}
export function hammockRim(c,pos){
 const {at,path,line}=pen(c)
 // Only bring the opaque near fold over the paws as they clear it.
 // Fading the entire cloth showed both the feet and a second set of stripes.
 if(pos.bed<.48)return
 c.save()
 at(pos.frame.x-pos.x,pos.frame.y-pos.y,()=>{
  sling(c,pos.frame)
  const rim='M-86 -70 Q2 -4 84 -73Q54 -17 4 -19 Q-58 -15 -86 -70Z'
  const u=clamp((pos.bed-.48)/.21)
  c.beginPath();c.rect(-91,-17-59*u,182,76*u+5);c.clip()
  path(rim,'#e3916d',ink,2.23)
  c.clip(new Path2D(rim))
  line('M-73 -58Q-6 -5 72 -57',milk,5.74)
  line('M-70 -48Q-4 -1 65 -47',shade,1.67)
 },pos.frame.k)
 c.restore()
}
